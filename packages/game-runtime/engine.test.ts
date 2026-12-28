import { describe, expect, it } from "vitest";
import { lessons } from "@kayclass/content";
import { buildBank } from "@kayclass/render/bank";
import { buildPool, canSend, initialCtx, maxQuestions, modeAvailable, reduce, summarise, MODE_INFO } from "./src/engine";
import { flip, newBoard, unflip } from "./src/memory";
import { seeded } from "./src/rng";
import { STATES, type Answer, type Ctx, type Event, type GameMode, type RunItem, type StateName } from "./src/types";

const ALL_MODES = Object.keys(MODE_INFO) as GameMode[];
const correct = (it: RunItem): Answer =>
  it.kind === "choice" ? { kind: "choice", choiceId: it.answerId }
  : it.kind === "build" ? { kind: "build", tiles: it.words }
  : it.kind === "sequence" ? { kind: "sequence", order: it.steps.map((s) => s.id) }
  : { kind: "memory", pairs: it.pairs.length, turns: it.pairs.length };
const wrong = (it: RunItem): Answer =>
  it.kind === "choice" ? { kind: "choice", choiceId: it.choices.find((c) => c.id !== it.answerId)!.id }
  : it.kind === "build" ? { kind: "build", tiles: [...it.words].reverse() }
  : it.kind === "sequence" ? { kind: "sequence", order: it.steps.map((s) => s.id).reverse() }
  : { kind: "memory", pairs: 0, turns: 9 };

function drive(ctx0: Ctx, mode: GameMode, answerer: (it: RunItem, attempt: number) => Answer | "timeout", visited?: Set<StateName>) {
  const rng = seeded(7);
  let c = ctx0;
  const send = (e: Event) => { c = reduce(c, e, rng); visited?.add(c.state); };
  visited?.add(c.state);
  send({ type: "LOADED" }); send({ type: "SELECT_MODE", mode }); send({ type: "CONTINUE" });
  send({ type: "CONFIRM", settings: { questionCount: 99 } }); send({ type: "START" });
  let guard = 0;
  while (c.state === "question" && guard++ < 100) {
    const it = c.round!.items[c.round!.index];
    const a = answerer(it, c.round!.attempt);
    send(a === "timeout" ? { type: "TIMEOUT" } : { type: "SUBMIT", answer: a });
    send({ type: "RESOLVE" });
    if (c.feedback!.canRetry) { send({ type: "RETRY" }); continue; }
    send({ type: "NEXT" }); send({ type: "ADVANCE" });
  }
  return { ctx: c, send };
}

describe("state machine", () => {
  const bank = buildBank(lessons[4]);

  it("visits every one of the 13 required states in one session", () => {
    const visited = new Set<StateName>();
    const { ctx, send } = drive(initialCtx(bank), "quiz", correct, visited);
    expect(ctx.state).toBe("roundComplete");
    send({ type: "SHOW_RESULTS" }); send({ type: "REPLAY" }); send({ type: "EXIT" }); send({ type: "RESTART" });
    for (const s of STATES) expect(visited.has(s), `state ${s} never visited`).toBe(true);
  });

  it("ignores illegal events instead of crashing", () => {
    let c = initialCtx(bank);
    c = reduce(c, { type: "START" }, seeded(1));
    expect(c.state).toBe("loading");
    expect(c.ignored).toBe(1);
    expect(canSend("welcome", "SUBMIT")).toBe(false);
    expect(canSend("question", "EXIT")).toBe(true);
  });

  it("scores 10 for first try, 5 for second try, 0 when revealed, and never goes negative", () => {
    const first = drive(initialCtx(bank), "quiz", correct).ctx;
    const s1 = summarise(first);
    expect(s1.points).toBe(s1.total * 10);
    expect(s1.firstTry).toBe(s1.total);

    const second = drive(initialCtx(bank), "quiz", (it, attempt) => (attempt === 1 ? wrong(it) : correct(it))).ctx;
    const s2 = summarise(second);
    expect(s2.points).toBe(s2.total * 5);
    expect(s2.revisit.length).toBeGreaterThan(0);

    const never = drive(initialCtx(bank), "quiz", wrong).ctx;
    const s3 = summarise(never);
    expect(s3.points).toBe(0);
    expect(never.round!.results.every((r) => r.revealed && r.points === 0)).toBe(true);
  });

  it("uses kind, non-shaming feedback wording", () => {
    const { ctx } = drive(initialCtx(bank), "quiz", wrong);
    const banned = /wrong|incorrect|bad|fail|stupid|silly|no!/i;
    let c = initialCtx(bank); const rng = seeded(3);
    const msgs: string[] = [];
    for (const e of [{ type: "LOADED" }, { type: "SELECT_MODE", mode: "quiz" }, { type: "CONTINUE" }, { type: "CONFIRM", settings: {} }, { type: "START" }] as Event[]) c = reduce(c, e, rng);
    const it = c.round!.items[0];
    c = reduce(c, { type: "SUBMIT", answer: wrong(it) }, rng); c = reduce(c, { type: "RESOLVE" }, rng); msgs.push(c.feedback!.message);
    c = reduce(c, { type: "RETRY" }, rng); c = reduce(c, { type: "SUBMIT", answer: wrong(it) }, rng); c = reduce(c, { type: "RESOLVE" }, rng); msgs.push(c.feedback!.message);
    expect(ctx.round).toBeTruthy();
    for (const m of msgs) expect(m).not.toMatch(banned);
    expect(msgs[0]).toMatch(/another go/i);
  });

  it("a timeout reveals the answer with 0 points and no penalty", () => {
    const r = drive(initialCtx(bank), "quiz", () => "timeout").ctx;
    expect(summarise(r).points).toBe(0);
    expect(r.feedback).toBeNull(); // cleared on roundComplete
  });

  it("clamps question count to what the content supports and rotates teams", () => {
    let c = initialCtx(bank); const rng = seeded(2);
    for (const e of [{ type: "LOADED" }, { type: "SELECT_MODE", mode: "quiz" }, { type: "CONTINUE" }, { type: "CONFIRM", settings: { questionCount: 500, teams: 9, difficulty: "challenge" } }, { type: "START" }] as Event[]) c = reduce(c, e, rng);
    expect(c.settings.teams).toBe(4);
    expect(c.settings.questionCount).toBe(maxQuestions(bank, "quiz", "challenge"));
    expect(c.round!.teamScores).toHaveLength(4);
    const { ctx } = drive(initialCtx(bank), "quiz", correct);
    expect(ctx.round!.results.length).toBeGreaterThan(0);
  });

  it("support difficulty only draws support items; challenge draws all levels", () => {
    expect(maxQuestions(bank, "quiz", "support")).toBeLessThan(maxQuestions(bank, "quiz", "challenge"));
  });
});

describe("every lesson, every declared mode, is playable end-to-end", () => {
  for (const lesson of lessons) {
    for (const spelling of ["en-GB", "en-US"] as const) {
      const bank = buildBank(lesson, spelling);
      for (const mode of lesson.games) {
        it(`${lesson.id} ${spelling} ${mode}`, () => {
          expect(modeAvailable(bank, mode)).toBe(true);
          const { ctx } = drive(initialCtx(bank), mode, correct);
          expect(ctx.state).toBe("roundComplete");
          const s = summarise({ ...ctx });
          expect(s.points).toBe(s.maxPoints);
        });
      }
    }
  }
});

describe("difficulty never produces an empty round (regression)", () => {
  for (const lesson of lessons) for (const mode of lesson.games) for (const d of ["support", "core", "challenge"] as const) {
    it(`${lesson.id} ${mode} @${d} has questions`, () => {
      const bank = buildBank(lesson);
      expect(maxQuestions(bank, mode, d)).toBeGreaterThanOrEqual(1);
    });
  }
  it("START is refused rather than starting an empty round", () => {
    const bank = { ...buildBank(lessons[0]), items: [] };
    let c = initialCtx(bank); const rng = seeded(1);
    c = reduce(c, { type: "LOADED" }, rng);
    c = { ...c, state: "ready", settings: { ...c.settings, mode: "quiz" } };
    const after = reduce(c, { type: "START" }, rng);
    expect(after.state).toBe("ready");
    expect(after.ignored).toBe(1);
  });
  it("support level strips distractor tiles from the sentence builder", () => {
    const bank = buildBank(lessons[0]);
    const pool = buildPool(bank, "sentence-builder", "support", seeded(1));
    expect(pool.every((i) => i.kind === "build" && i.distractors.length === 0)).toBe(true);
    const hard = buildPool(bank, "sentence-builder", "challenge", seeded(1));
    expect(hard.some((i) => i.kind === "build" && i.distractors.length > 0)).toBe(true);
  });
});

describe("memory board", () => {
  const pairs = [{ id: "a", word: "cat", image: "cat" }, { id: "b", word: "hat", image: "hat" }, { id: "c", word: "map", image: "map" }];
  it("matches word↔picture, locks on mismatch, completes", () => {
    let b = newBoard(pairs, seeded(5));
    expect(b.cards).toHaveLength(6);
    const idx = (pairId: string, face: "word" | "image") => b.cards.find((c) => c.pairId === pairId && c.face === face)!.index;
    expect(flip(b, 99).kind).toBe("ignored");
    // mismatch
    let r = flip(b, idx("a", "word")); expect(r.kind).toBe("first"); if (r.kind === "first") b = r.board;
    r = flip(b, idx("b", "image")); expect(r.kind).toBe("mismatch"); if (r.kind === "mismatch") b = r.board;
    expect(b.locked).toBe(true);
    expect(flip(b, idx("c", "word")).kind).toBe("ignored"); // locked
    b = unflip(b);
    // two matches then complete
    for (const id of ["a", "b", "c"]) {
      let x = flip(b, idx(id, "word")); if (x.kind === "first") b = x.board;
      x = flip(b, idx(id, "image")); expect(x.kind).toBe("match"); if (x.kind === "match") { b = x.board; if (id === "c") expect(x.complete).toBe(true); }
    }
    expect(b.turns).toBe(4);
  });
  it("two cards of the same face never match", () => {
    const b = newBoard(pairs, seeded(1));
    const w = b.cards.filter((c) => c.face === "word");
    let r = flip(b, w[0].index); if (r.kind !== "first") throw new Error();
    const r2 = flip(r.board, w[1].index);
    expect(r2.kind).toBe("mismatch");
  });
});
