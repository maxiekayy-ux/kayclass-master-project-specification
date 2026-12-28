import { afterEach, describe, expect, it } from "vitest";
import { contentHash, hasVariants, lessons, localize, localizeLesson, skills, units, validateAll, joinTiles } from "./src/index";

describe("canonical content", () => {
  it("all lessons pass automated validation", () => {
    expect(validateAll()).toEqual([]);
  });
  it("the units list exactly the twenty-seven authored lessons in order", () => {
    expect(units.flatMap((u) => u.lessonIds)).toEqual(lessons.map((l) => l.id));
    expect(lessons.map((l) => l.sequence)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27]);
    expect(units.map((u) => u.lessonIds.length)).toEqual([5, 5, 4, 4, 3, 2, 4]);
  });
  it("unit covers all six game modes", () => {
    const modes = new Set(lessons.flatMap((l) => l.games));
    expect([...modes].sort()).toEqual(["memory", "phonics", "quiz", "sentence-builder", "story-sequence", "vocab-match"]);
  });
  it("no lesson claims human review it does not have", () => {
    for (const l of lessons) expect(l.editorial.signoffs).toEqual([]);
  });
  it("skill graph is complete for every taught skill", () => {
    const ids = new Set(skills.map((s) => s.id));
    for (const l of lessons) for (const s of l.skillsTaught) expect(ids.has(s)).toBe(true);
  });
});

describe("validator catches bad content (negative tests)", () => {
  const snapshot = JSON.stringify(lessons[1]);
  afterEach(() => { Object.assign(lessons[1], JSON.parse(snapshot)); });
  const l = () => lessons[1] as any;

  it("answer not among choices", () => {
    l().practice[0].answerId = "zzz";
    expect(validateAll().some((p) => /answerId/.test(p.message))).toBe(true);
  });
  it("unknown art key", () => {
    l().vocabulary[0].image = "unicorn";
    expect(validateAll().some((p) => /no art for "unicorn"/.test(p.message))).toBe(true);
  });
  it("sentence builder without punctuation tile", () => {
    const b = l().practice.find((i: any) => i.kind === "build"); b.words = ["The", "cat", "is", "here"];
    expect(validateAll().some((p) => /punctuation/.test(p.message))).toBe(true);
  });
  it("ambiguous distractor that is also a correct word", () => {
    const b = l().practice.find((i: any) => i.kind === "build"); b.distractors = [b.words[1]];
    expect(validateAll().some((p) => /ambiguous/.test(p.message))).toBe(true);
  });
  it("claiming a review stage without a named human sign-off", () => {
    l().editorial.stage = "published";
    expect(validateAll().some((p) => /requires a named sign-off/.test(p.message))).toBe(true);
  });
  it("unknown objective reference", () => {
    l().practice[0].objectiveId = "nope";
    expect(validateAll().some((p) => /unknown objective/.test(p.message))).toBe(true);
  });
  it("dead spelling variant", () => {
    l().localization.spellingVariants = { flavour: "flavor" };
    expect(validateAll().some((p) => /never appears/.test(p.message))).toBe(true);
  });
  it("prerequisite not taught earlier", () => {
    l().prerequisiteSkillIds = ["reading.story-sequence"];
    expect(validateAll().some((p) => /not taught in an earlier lesson/.test(p.message))).toBe(true);
  });
});

describe("versioning and localisation", () => {
  it("hash changes when content changes and is stable otherwise", () => {
    const a = contentHash(lessons[0]);
    expect(contentHash(lessons[0])).toBe(a);
    const copy = JSON.parse(JSON.stringify(lessons[0])); copy.title = "Changed";
    expect(contentHash(copy)).not.toBe(a);
  });
  it("en-US converts colour words everywhere and leaves other lessons untouched", () => {
    const l4 = lessons[3];
    expect(hasVariants(l4)).toBe(true);
    const us = localizeLesson(l4, "en-US");
    const body = JSON.stringify({ ...us, localization: undefined }).replace(/vocab\.colours/g, "<skill-id>");
    expect(body).not.toMatch(/\b[Cc]olour/);
    expect(body).toMatch(/color/);
    // ids and skill ids must survive localisation untouched
    expect(us.skillsTaught).toEqual(l4.skillsTaught);
    expect(us.skillsTaught).toContain("vocab.colours");
    expect(localizeLesson(lessons[0], "en-GB")).toBe(lessons[0]);
    expect(JSON.stringify({ ...localizeLesson(lessons[0], "en-US"), localization: undefined })).not.toMatch(/Emphasise|full stop/);
    // the enum phase value "practise" must never be rewritten
    expect(us.teacher.steps.map((x) => x.phase)).toEqual(l4.teacher.steps.map((x) => x.phase));
    expect(localize("Colours", l4, "en-US")).toBe("Colors");
  });
  it("tiles join without a space before punctuation", () => {
    expect(joinTiles(["The", "cat", "sat", "."])).toBe("The cat sat.");
  });
});
