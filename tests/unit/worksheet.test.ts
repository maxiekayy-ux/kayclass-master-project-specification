import { describe, expect, it } from "vitest";
import { lessons } from "@kayclass/content";
import { activeItems, addTextQuestion, pictureQuestion, wordOf, artKeys, docFromItems, move, seeded } from "../../apps/web/src/lib/worksheet";

const l = lessons[1];
describe("worksheet editor data", () => {
  it("starts from the lesson's practice items with exactly one correct choice each", () => {
    const d = docFromItems(l.title, l.practice);
    expect(d.items).toHaveLength(l.practice.length);
    for (const i of d.items.filter((x) => x.kind === "choice")) expect(i.choices!.filter((c) => c.correct)).toHaveLength(1);
    expect(d.items.filter((x) => x.kind === "build").every((x) => /[.?!]$/.test(x.answer!))).toBe(true);
  });
  it("shuffles the same way every time and keeps every tile", () => {
    expect(seeded([1, 2, 3, 4, 5], "a")).toEqual(seeded([1, 2, 3, 4, 5], "a"));
    expect([...seeded([1, 2, 3, 4, 5], "b")].sort()).toEqual([1, 2, 3, 4, 5]);
  });
  it("moves, hides and adds questions without losing any", () => {
    const d = docFromItems(l.title, l.practice);
    expect(move(d.items, 0, -1)).toBe(d.items);
    expect(move(d.items, 0, 1)[1].uid).toBe(d.items[0].uid);
    d.items[0].on = false;
    expect(activeItems(d)).toHaveLength(d.items.length - 1);
    expect(addTextQuestion(d.items, "   ")).toBe(d.items);
    expect(addTextQuestion(d.items, "Draw your pet.").at(-1)!.kind).toBe("text");
  });
  it("lists only art that exists", () => { expect(artKeys(l.practice).length).toBeGreaterThan(0); });
  it("builds a picture question with exactly one correct picture and ignores too few pictures", () => {
    const alts = { pig: "a pig", wig: "a curly orange wig", cat: "a cat" };
    const out = pictureQuestion([], ["pig", "wig", "cat", "pig"], alts);
    expect(out).toHaveLength(1);
    expect(out[0].prompt).toBe("Point to the pig.");
    expect(out[0].choices).toHaveLength(3);
    expect(out[0].choices!.filter((c) => c.correct).map((c) => c.id)).toEqual(["pig"]);
    expect(pictureQuestion([], ["pig"], alts)).toEqual([]);
    expect(wordOf("a bat (the flying animal)")).toBe("bat");
  });
});
