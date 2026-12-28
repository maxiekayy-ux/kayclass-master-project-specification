import { levelsForDifficulty } from "@kayclass/content/levels";
import { shuffle, type Rng } from "./rng";
import type { Answer, Bank, BuildItemT, ChoiceItemT, Ctx, Event, Feedback, GameMode, ItemResult, Level, MemoryItem, Outcome, RunItem, Settings, StateName } from "./types";

/**
 * KayClass game engine: a pure, DOM-free state machine shared by every game mode.
 * Learners are never penalised: a wrong answer earns a retry, then the answer is revealed kindly. No negative points.
 */

export const MODE_INFO: Record<GameMode, { name: string; blurb: string; how: string[] }> = {
  quiz: { name: "Quiz Adventure", blurb: "Look, listen and choose the right answer.", how: ["Read or listen to the question.", "Tap the answer you think is right.", "If it is not right, you can try once more."] },
  "vocab-match": { name: "Word Match", blurb: "Match each word to its picture.", how: ["Look at the word or picture.", "Tap the one that goes with it.", "You get a second try if you need it."] },
  phonics: { name: "Sound Hunt", blurb: "Find the word or picture with the sound.", how: ["Listen to the sound or word.", "Tap the picture or word that matches.", "Say the sound out loud as you play."] },
  "sentence-builder": { name: "Sentence Builder", blurb: "Tap the words to build the sentence.", how: ["Tap the word tiles in the right order.", "Tap a word in your sentence to take it back.", "Press Check when you are ready."] },
  memory: { name: "Memory Cards", blurb: "Flip two cards to find a word and its picture.", how: ["Tap a card to flip it.", "Tap a second card to look for the match.", "Find every word and picture pair."] },
  "story-sequence": { name: "Story Order", blurb: "Put the story in the right order.", how: ["Tap the story cards in the order they happen.", "Tap a card in your list to take it back.", "Press Check when you are ready."] },
};

export const DEFAULT_SETTINGS: Settings = {
  mode: "quiz", difficulty: "core", questionCount: 6, timerSeconds: 0, sound: false, speech: false, teams: 1, showScores: true, scene: "garden", coop: false,
};

const POINTS_FIRST = 10, POINTS_SECOND = 5;
export const MAX_TEAMS = 4;

/**
 * Items available for a mode at a difficulty. Vocabulary modes are generated from the lesson vocabulary.
 * Difficulty never leaves a mode empty: choice modes fall back to all levels, and the builder/sequence modes
 * (authored as "challenge" for worksheets) always use every item, with distractor tiles removed at "support".
 */
export function buildPool(bank: Bank, mode: GameMode, difficulty: Level, rng: Rng): RunItem[] {
  const allowed = new Set<Level>(levelsForDifficulty(difficulty));
  const withFallback = <T extends { level: Level }>(items: T[]): T[] => {
    const f = items.filter((i) => allowed.has(i.level));
    return f.length ? f : items;
  };
  switch (mode) {
    case "quiz": return withFallback(bank.items.filter((i): i is ChoiceItemT => i.kind === "choice"));
    case "phonics": return withFallback(bank.items.filter((i): i is ChoiceItemT => i.kind === "choice" && i.tags.includes("phonics")));
    case "sentence-builder": {
      const builds = bank.items.filter((i): i is BuildItemT => i.kind === "build");
      return difficulty === "support" ? builds.map((b) => ({ ...b, distractors: [] })) : builds;
    }
    case "story-sequence": return bank.items.filter((i) => i.kind === "sequence");
    case "vocab-match": return vocabMatchItems(bank, difficulty, rng);
    case "memory": return [memoryItem(bank, difficulty, rng)];
  }
}

function vocabMatchItems(bank: Bank, difficulty: Level, rng: Rng): ChoiceItemT[] {
  const n = Math.min(bank.vocab.length, difficulty === "support" ? 2 : difficulty === "core" ? 3 : 4);
  const out: ChoiceItemT[] = [];
  for (const dir of ["word", "picture"] as const) {
    for (const v of bank.vocab) {
      const others = shuffle(bank.vocab.filter((o) => o.id !== v.id), rng).slice(0, n - 1);
      const opts = shuffle([v, ...others], rng);
      out.push({
        kind: "choice", id: `vm-${dir}-${v.id}`, level: "core", objectiveId: bank.objectives[0]?.id ?? "none",
        prompt: dir === "word" ? v.word : "Which word is this?", promptImage: dir === "word" ? undefined : v.image,
        speak: v.word,
        choices: opts.map((o) => (dir === "word" ? { id: o.id, image: o.image } : { id: o.id, text: o.word })),
        answerId: v.id, acceptedIds: [], tags: ["vocabulary"], explanation: `${v.word}.`,
      });
    }
  }
  return out;
}

function memoryItem(bank: Bank, difficulty: Level, rng: Rng): MemoryItem {
  const n = Math.min(bank.vocab.length, difficulty === "support" ? 3 : difficulty === "core" ? 4 : 6);
  return {
    kind: "memory", id: "memory-board", level: difficulty, objectiveId: bank.objectives[0]?.id ?? "none",
    prompt: "Find each word and its picture.", pairs: shuffle(bank.vocab, rng).slice(0, n),
  };
}

export function maxQuestions(bank: Bank, mode: GameMode, difficulty: Level): number {
  if (mode === "memory") return 1;
  return buildPool(bank, mode, difficulty, () => 0.5).length;
}
export function modeAvailable(bank: Bank, mode: GameMode): boolean {
  return bank.modes.includes(mode) && maxQuestions(bank, mode, "challenge") >= 1;
}

export function initialCtx(bank: Bank): Ctx {
  return { state: "loading", bank, settings: { ...DEFAULT_SETTINGS }, round: null, feedback: null, ignored: 0 };
}

const TRANSITIONS: Record<StateName, Partial<Record<Event["type"], StateName>>> = {
  loading: { LOADED: "welcome" },
  welcome: { SELECT_MODE: "instructions" },
  instructions: { CONTINUE: "settings", BACK: "welcome" },
  settings: { CONFIRM: "ready", BACK: "instructions" },
  ready: { START: "question", BACK: "settings" },
  question: { SUBMIT: "submitted", TIMEOUT: "submitted" },
  submitted: { RESOLVE: "feedback" },
  feedback: { RETRY: "question", NEXT: "progress" },
  progress: { ADVANCE: "question" /* or roundComplete: decided in reduce */ },
  roundComplete: { SHOW_RESULTS: "results" },
  results: { REPLAY: "replay" },
  replay: { REPLAY_SAME: "ready", REPLAY_SETTINGS: "settings", REPLAY_MODE: "welcome" },
  exit: { RESTART: "welcome" },
};

export function canSend(state: StateName, type: Event["type"]): boolean {
  if (type === "EXIT") return state !== "exit" && state !== "loading";
  return TRANSITIONS[state][type] !== undefined;
}

function clampSettings(bank: Bank, s: Settings): Settings {
  const max = maxQuestions(bank, s.mode, s.difficulty);
  return {
    ...s,
    teams: Math.min(MAX_TEAMS, Math.max(1, Math.round(s.teams))),
    scene: ((["garden", "library", "seaside"] as const).includes(s.scene) ? s.scene : "garden"),
    coop: !!s.coop,
    timerSeconds: Math.max(0, Math.round(s.timerSeconds)),
    questionCount: s.mode === "memory" ? 1 : Math.max(1, Math.min(max, Math.round(s.questionCount))),
  };
}

export function reduce(ctx: Ctx, ev: Event, rng: Rng): Ctx {
  if (!canSend(ctx.state, ev.type)) return { ...ctx, ignored: ctx.ignored + 1 };
  if (ev.type === "EXIT") return { ...ctx, state: "exit", feedback: null };
  const next: StateName = TRANSITIONS[ctx.state][ev.type]!;

  switch (ev.type) {
    case "SELECT_MODE": {
      if (!modeAvailable(ctx.bank, ev.mode)) return { ...ctx, ignored: ctx.ignored + 1 };
      const settings = clampSettings(ctx.bank, { ...ctx.settings, mode: ev.mode });
      return { ...ctx, state: next, settings };
    }
    case "CONFIRM":
      return { ...ctx, state: next, settings: clampSettings(ctx.bank, { ...ctx.settings, ...ev.settings }) };
    case "START": {
      const s = clampSettings(ctx.bank, ctx.settings);
      const pool = shuffle(buildPool(ctx.bank, s.mode, s.difficulty, rng), rng).slice(0, s.questionCount);
      if (pool.length === 0) return { ...ctx, ignored: ctx.ignored + 1 }; // never start a round with no questions
      const round = { items: pool, index: 0, attempt: 1, results: [] as ItemResult[], teamScores: Array(s.teams).fill(0), wrongChoiceIds: [] as string[], pending: null };
      return { ...ctx, state: next, settings: s, round, feedback: null };
    }
    case "SUBMIT":
    case "TIMEOUT": {
      const r = ctx.round!;
      const item = r.items[r.index];
      const outcome: Outcome = ev.type === "TIMEOUT" ? "timeout" : evaluate(item, ev.answer) ? "correct" : r.attempt === 1 && item.kind !== "memory" ? "retry" : "revealed";
      return { ...ctx, state: next, round: { ...r, pending: { outcome, answer: ev.type === "SUBMIT" ? ev.answer : null } } };
    }
    case "RESOLVE": {
      const r = ctx.round!;
      const item = r.items[r.index];
      const p = r.pending!;
      const points = p.outcome === "correct" ? (r.attempt === 1 ? POINTS_FIRST : POINTS_SECOND) : 0;
      const fb = makeFeedback(item, p.outcome, r.attempt, points);
      const wrong = p.outcome === "retry" && p.answer?.kind === "choice" ? [...r.wrongChoiceIds, p.answer.choiceId] : r.wrongChoiceIds;
      let round = { ...r, wrongChoiceIds: wrong };
      if (p.outcome !== "retry") {
        const team = r.index % r.teamScores.length;
        const results = [...r.results, { itemId: item.id, objectiveId: item.objectiveId, team, points, firstTry: p.outcome === "correct" && r.attempt === 1, revealed: p.outcome !== "correct" }];
        const teamScores = r.teamScores.map((v, i) => (i === team ? v + points : v));
        round = { ...round, results, teamScores };
      }
      return { ...ctx, state: next, round, feedback: fb };
    }
    case "RETRY": {
      const r = ctx.round!;
      return { ...ctx, state: next, round: { ...r, attempt: r.attempt + 1, pending: null }, feedback: null };
    }
    case "NEXT":
      return { ...ctx, state: next };
    case "ADVANCE": {
      const r = ctx.round!;
      if (r.index + 1 >= r.items.length) return { ...ctx, state: "roundComplete", feedback: null };
      return { ...ctx, state: "question", round: { ...r, index: r.index + 1, attempt: 1, wrongChoiceIds: [], pending: null }, feedback: null };
    }
    case "REPLAY_SAME":
    case "REPLAY_SETTINGS":
    case "REPLAY_MODE":
      return { ...ctx, state: next, round: null, feedback: null };
    default:
      return { ...ctx, state: next };
  }
}

export function evaluate(item: RunItem, a: Answer): boolean {
  if (item.kind === "choice" && a.kind === "choice") return a.choiceId === item.answerId || item.acceptedIds.includes(a.choiceId);
  if (item.kind === "build" && a.kind === "build") {
    const eq = (x: string[], y: string[]) => x.length === y.length && x.every((t, i) => t === y[i]);
    return eq(a.tiles, item.words) || item.acceptedAlternatives.some((alt) => eq(a.tiles, alt));
  }
  if (item.kind === "sequence" && a.kind === "sequence") return a.order.length === item.steps.length && a.order.every((id, i) => id === item.steps[i].id);
  if (item.kind === "memory" && a.kind === "memory") return a.pairs === item.pairs.length;
  return false;
}

export function correctText(item: RunItem): string {
  if (item.kind === "choice") { const c = item.choices.find((x) => x.id === item.answerId)!; return c.text ?? item.speak ?? ""; }
  if (item.kind === "build") return item.words.join(" ").replace(/ ([.?!])/g, "$1");
  if (item.kind === "sequence") return item.steps.map((s) => s.text).join(" ");
  return "";
}

const PRAISE = ["Yes! That is right.", "Great thinking!", "Well done!", "Super!"];
function makeFeedback(item: RunItem, outcome: Outcome, attempt: number, points: number): Feedback {
  const explanation = item.kind === "memory" ? "You found every pair." : item.explanation;
  const base = { outcome, attempt, points, explanation, correctText: correctText(item), canRetry: outcome === "retry" };
  switch (outcome) {
    case "correct": return { ...base, message: attempt === 1 ? PRAISE[Math.abs(hash(item.id)) % PRAISE.length] : "You got it on the second try. Well done!" };
    case "retry": return { ...base, message: "Not quite. Have another go!", explanation: "" };
    case "timeout": return { ...base, message: "Time is up. Here is the answer." };
    default: return { ...base, message: "Good try! Here is the answer." };
  }
}
function hash(s: string): number { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return h; }

export interface Summary {
  points: number; maxPoints: number; firstTry: number; total: number;
  teamScores: number[]; revisit: string[];
}
export function summarise(ctx: Ctx): Summary {
  const r = ctx.round!;
  const total = r.items.length;
  const missed = new Set(r.results.filter((x) => x.revealed || !x.firstTry).map((x) => x.objectiveId));
  const revisit = ctx.bank.objectives.filter((o) => missed.has(o.id)).map((o) => o.studentText);
  return {
    points: r.teamScores.reduce((a, b) => a + b, 0), maxPoints: total * POINTS_FIRST,
    firstTry: r.results.filter((x) => x.firstTry).length, total, teamScores: r.teamScores, revisit,
  };
}
