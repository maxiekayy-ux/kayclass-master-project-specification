import { describe, expect, it } from "vitest";
import { makeBank, MAKER_LIMITS } from "./maker";
import { buildPool, initialCtx, maxQuestions, modeAvailable } from "./engine";
import { seeded } from "./rng";

describe("game maker", () => {
  it("builds a playable quiz from question lines", () => {
    const r = makeBank({ title: "Colours", kind: "questions", text: "What colour is a banana? | yellow | blue | red\nWhich is an animal? | cat | hat" });
    expect(r.errors).toEqual([]);
    expect(r.bank!.items).toHaveLength(2);
    expect(modeAvailable(r.bank!, "quiz")).toBe(true);
    expect(buildPool(r.bank!, "quiz", "core", seeded(1))).toHaveLength(2);
    const first = r.bank!.items[0];
    expect(first.kind === "choice" && first.choices.find((c) => c.id === first.answerId)!.text).toBe("yellow");
  });
  it("reports clear line errors and never builds a partial game", () => {
    const r = makeBank({ title: "x", kind: "questions", text: "Only a question\nQ | a | a" });
    expect(r.bank).toBeNull();
    expect(r.errors).toHaveLength(2);
    expect(r.errors[0]).toMatch(/^Line 1:/);
    expect(r.errors[1]).toMatch(/same/);
  });
  it("needs three clues so each question has choices", () => {
    expect(makeBank({ title: "t", kind: "clues", text: "cat = animal\nhat = on head" }).errors[0]).toMatch(/at least three/);
    const r = makeBank({ title: "t", kind: "clues", text: "cat = animal\nhat = on head\nmat = on floor" });
    expect(r.bank!.items).toHaveLength(3);
    const it0 = r.bank!.items[0];
    expect(it0.kind === "choice" && it0.choices.map((c) => c.text)).toEqual(["cat", "hat", "mat"]);
  });
  it("splits sentences into tiles with capital and final punctuation", () => {
    const r = makeBank({ title: "s", kind: "sentences", text: "the cat is on the mat\nI like red hats!" });
    const a = r.bank!.items[0], b = r.bank!.items[1];
    expect(a.kind === "build" && a.words).toEqual(["The", "cat", "is", "on", "the", "mat", "."]);
    expect(b.kind === "build" && b.words).toEqual(["I", "like", "red", "hats", "!"]);
    expect(maxQuestions(r.bank!, "sentence-builder", "core")).toBe(2);
  });
  it("rejects sentences that are too short or too long", () => {
    const r = makeBank({ title: "s", kind: "sentences", text: "Hi there.\n" + Array(12).fill("go").join(" ") + "." });
    expect(r.errors).toHaveLength(2);
  });
  it("builds story order with 3-6 steps per story", () => {
    const ok = makeBank({ title: "st", kind: "story", text: "Toast\nBread in.\nWait.\nButter.\n\nBad\nOne.\nTwo." });
    expect(ok.bank).toBeNull();
    expect(ok.errors[0]).toMatch(/Story 2/);
    const r = makeBank({ title: "st", kind: "story", text: "Toast\nBread in.\nWait.\nButter." });
    expect(r.bank!.items[0].kind).toBe("sequence");
  });
  it("is honest about origin and cannot exceed the item limit", () => {
    const text = Array.from({ length: MAKER_LIMITS.items + 3 }, (_, i) => `Q${i}? | a | b`).join("\n");
    const r = makeBank({ title: "big", kind: "questions", text });
    expect(r.bank).toBeNull();
    const ok = makeBank({ title: "<b>x</b>", kind: "questions", text: "Q? | a | b" });
    expect(ok.bank!.reviewLabel).toMatch(/not reviewed|has not reviewed/i);
    expect(ok.bank!.stamp).toBe("teacher-made");
    expect(initialCtx(ok.bank!).state).toBe("loading");
  });
});
