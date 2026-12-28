import type { Bank } from "./types";

/**
 * Game maker: turns a teacher's own text into a playable bank, in the browser, with no accounts and no server.
 * Pure and DOM-free so it is unit-tested. Four simple formats (one line = one item):
 *   questions   Question | right answer | wrong answer | (wrong answer) | (wrong answer)
 *   clues       word = clue          (the game asks for the word that fits each clue)
 *   sentences   one sentence per line (children tap the words into order)
 *   story       a title line, then 3-6 steps in the right order; blank line between stories
 */
export type MakerKind = "questions" | "clues" | "sentences" | "story";

export interface MakerInput { title: string; kind: MakerKind; text: string; locale?: "en-GB" | "en-US" }
export interface MakerResult { bank: Bank | null; errors: string[]; count: number }

export const MAKER_LIMITS = { items: 40, tiles: 10, titleChars: 60 } as const;

export const MAKER_KINDS: Record<MakerKind, { label: string; hint: string; example: string }> = {
  questions: {
    label: "Questions",
    hint: "One question per line. Write the right answer first, then one to three wrong answers, separated by |. The game shuffles them.",
    example: "What colour is a banana? | yellow | blue | red\nWhich is an animal? | cat | hat | mat",
  },
  clues: {
    label: "Words and clues",
    hint: "One word per line, then = and a clue. The game shows the clue and children pick the word. You need at least three lines.",
    example: "cat = an animal that says meow\nhat = you wear it on your head\nmat = you put it on the floor",
  },
  sentences: {
    label: "Sentences",
    hint: "One sentence per line, four to nine words. Children tap the word tiles into the right order.",
    example: "The cat is on the mat.\nI like red hats.\nWe can see a big bat.",
  },
  story: {
    label: "Story order",
    hint: "A title line, then three to six steps in the right order. Leave a blank line between stories. The game shuffles the steps.",
    example: "Making toast\nPut bread in the toaster.\nWait for it to pop up.\nAdd butter.\nEat it!",
  },
};

const clean = (s: string) => s.replace(/\s+/g, " ").trim();
const lines = (text: string) => text.split(/\r?\n/);

function base(title: string, kind: MakerKind, locale: "en-GB" | "en-US"): Omit<Bank, "items"> {
  const t = clean(title).slice(0, MAKER_LIMITS.titleChars) || "My game";
  return {
    lessonId: "teacher-made",
    lessonTitle: t,
    stamp: "teacher-made",
    reviewLabel: "Made by a teacher with the KayClass game maker. KayClass has not reviewed this content.",
    locale,
    modes: [kind === "sentences" ? "sentence-builder" : kind === "story" ? "story-sequence" : "quiz"],
    vocab: [],
    objectives: [{ id: "mine", studentText: "practise the words in this game" }],
    art: {},
    alt: {},
  };
}

const L = "core" as const;

export function makeBank(input: MakerInput): MakerResult {
  const locale = input.locale ?? "en-GB";
  const errors: string[] = [];
  const b = base(input.title, input.kind, locale);
  const items: Bank["items"] = [];
  const full = () => items.length >= MAKER_LIMITS.items;

  if (input.kind === "questions" || input.kind === "clues") {
    const clues: { word: string; clue: string; n: number }[] = [];
    lines(input.text).forEach((raw, i) => {
      const line = clean(raw); const n = i + 1;
      if (!line) return;
      if (input.kind === "questions") {
        const parts = line.split("|").map(clean);
        if (parts.length < 3 || parts.length > 5 || parts.some((p) => !p)) { errors.push(`Line ${n}: write a question, the right answer and one to three wrong answers, separated by |.`); return; }
        if (new Set(parts.slice(1).map((p) => p.toLowerCase())).size !== parts.length - 1) { errors.push(`Line ${n}: two answers are the same.`); return; }
        if (full()) { errors.push(`Line ${n}: a game can have at most ${MAKER_LIMITS.items} items.`); return; }
        const id = `q${items.length + 1}`;
        items.push({
          kind: "choice", id, level: L, objectiveId: "mine", prompt: parts[0], tags: [],
          choices: parts.slice(1).map((text, k) => ({ id: `${id}-${"abcd"[k]}`, text })),
          answerId: `${id}-a`, acceptedIds: [], explanation: `The answer is ${parts[1]}.`,
        });
      } else {
        const m = line.match(/^(.+?)\s*[=:]\s*(.+)$/);
        if (!m) { errors.push(`Line ${n}: write the word, then = and a clue.`); return; }
        if (clues.some((c) => c.word.toLowerCase() === clean(m[1]).toLowerCase())) { errors.push(`Line ${n}: the word "${clean(m[1])}" is already used.`); return; }
        clues.push({ word: clean(m[1]), clue: clean(m[2]), n });
      }
    });
    if (input.kind === "clues") {
      if (clues.length > MAKER_LIMITS.items) errors.push(`A game can have at most ${MAKER_LIMITS.items} items.`);
      if (clues.length < 3 && !errors.length) errors.push("Add at least three words with clues, so every question has other words to choose from.");
      clues.slice(0, MAKER_LIMITS.items).forEach((c, i) => {
        const id = `c${i + 1}`;
        const others = clues.filter((o) => o !== c);
        const picks = Array.from({ length: Math.min(3, others.length) }, (_, k) => others[(i + k) % others.length]);
        const opts = [c, ...picks];
        items.push({
          kind: "choice", id, level: L, objectiveId: "mine", prompt: c.clue, speak: c.word, tags: ["vocabulary"],
          choices: opts.map((o, k) => ({ id: `${id}-${"abcd"[k]}`, text: o.word })),
          answerId: `${id}-a`, acceptedIds: [], explanation: `The word is ${c.word}.`,
        });
      });
    }
  } else if (input.kind === "sentences") {
    lines(input.text).forEach((raw, i) => {
      const line = clean(raw); const n = i + 1;
      if (!line) return;
      const m = line.match(/^(.*?)([.!?]*)$/)!;
      const words = m[1].split(" ").filter(Boolean);
      const end = m[2] ? m[2][m[2].length - 1] : ".";
      const tiles = [...words, end];
      if (tiles.length < 4) { errors.push(`Line ${n}: a sentence needs at least three words.`); return; }
      if (tiles.length > MAKER_LIMITS.tiles) { errors.push(`Line ${n}: too long. Keep it to ${MAKER_LIMITS.tiles - 1} words so it fits on screen.`); return; }
      if (full()) { errors.push(`Line ${n}: a game can have at most ${MAKER_LIMITS.items} items.`); return; }
      tiles[0] = tiles[0].charAt(0).toUpperCase() + tiles[0].slice(1);
      items.push({ kind: "build", id: `s${items.length + 1}`, level: L, objectiveId: "mine", prompt: "Put the words in order to make a sentence.", words: tiles, distractors: [], acceptedAlternatives: [], explanation: `${tiles.slice(0, -1).join(" ")}${end}` });
    });
  } else {
    const blocks = input.text.split(/\r?\n\s*\r?\n/).map((blk) => lines(blk).map(clean).filter(Boolean)).filter((blk) => blk.length);
    blocks.forEach((blk, i) => {
      const steps = blk.slice(1);
      if (steps.length < 3 || steps.length > 6) { errors.push(`Story ${i + 1} ("${blk[0]}"): write a title and then 3 to 6 steps (it has ${steps.length}).`); return; }
      if (full()) { errors.push(`A game can have at most ${MAKER_LIMITS.items} items.`); return; }
      const id = `st${items.length + 1}`;
      items.push({ kind: "sequence", id, level: L, objectiveId: "mine", prompt: `Put the story in order: ${blk[0]}`, steps: steps.map((text, k) => ({ id: `${id}-${k + 1}`, text })), explanation: `The story goes: ${steps.join(" ")}` });
    });
  }

  if (!items.length && !errors.length) errors.push("Add at least one line to make a game.");
  if (errors.length) return { bank: null, errors, count: items.length };
  return { bank: { ...b, items }, errors: [], count: items.length };
}
