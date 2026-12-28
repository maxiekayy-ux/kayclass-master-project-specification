import { describe, expect, it } from "vitest";
import { facetCounts, filtersFromParams, filtersToParams, searchResources, type Resource } from "./src/catalog";

const base = (o: Partial<Resource>): Resource => ({
  id: "x", lessonId: "l1", unitId: "u1", curriculumId: "c", type: "worksheet", title: "T", description: "", grade: 1, subject: "english", ageRange: [6, 7], proficiency: ["pre-A1"],
  skills: [{ id: "s1", name: "Short a", domain: "phonics" }], keywords: [], objectives: [], durationMinutes: 40, free: true, editable: false, printable: true, offline: false, materials: [], printing: null,
  preview: "", previewAlt: "", files: [], stamp: "", version: "1.0.0", changelog: [], licence: "", reviewStatus: "", reviewed: false, limitations: [], ...o,
});
const set = [
  base({ id: "a", lessonId: "l1", title: "This Is My Bag", type: "worksheet", keywords: ["bag", "book"] }),
  base({ id: "b", lessonId: "l2", title: "The Cat Is on the Mat", type: "game", offline: true, keywords: ["cat", "mat"], durationMinutes: 10, editable: false, skills: [{ id: "s2", name: "Rhyme", domain: "phonics" }] }),
  base({ id: "c", lessonId: "l3", title: "A Red Hat", type: "slides", editable: true, free: false, ageRange: [7, 8], proficiency: ["A1"], skills: [{ id: "s3", name: "Colours", domain: "vocabulary" }], keywords: ["red"] }),
];

describe("resource search", () => {
  it("returns everything with no filters", () => expect(searchResources(set, {})).toHaveLength(3));
  it("keyword hits outrank title/description hits and find vocabulary words", () => {
    expect(searchResources(set, { query: "cat" }).map((r) => r.id)).toEqual(["b"]);
    expect(searchResources(set, { query: "bag" })[0].id).toBe("a");
  });
  it("all query tokens must match; case/punctuation insensitive", () => {
    expect(searchResources(set, { query: "CAT, mat!" }).map((r) => r.id)).toEqual(["b"]);
    expect(searchResources(set, { query: "cat bag" })).toEqual([]);
  });
  it("filters: type, offline, editable, free/premium, duration, age, proficiency, skill", () => {
    expect(searchResources(set, { type: "game" }).map((r) => r.id)).toEqual(["b"]);
    expect(searchResources(set, { offline: true }).map((r) => r.id)).toEqual(["b"]);
    expect(searchResources(set, { editable: true }).map((r) => r.id)).toEqual(["c"]);
    expect(searchResources(set, { access: "premium" }).map((r) => r.id)).toEqual(["c"]);
    expect(searchResources(set, { access: "free" })).toHaveLength(2);
    expect(searchResources(set, { maxMinutes: 15 }).map((r) => r.id)).toEqual(["b"]);
    expect(searchResources(set, { age: 8 }).map((r) => r.id)).toEqual(["c"]);
    expect(searchResources(set, { proficiency: "A1" }).map((r) => r.id)).toEqual(["c"]);
    expect(searchResources(set, { skillDomain: "vocabulary" }).map((r) => r.id)).toEqual(["c"]);
  });
  it("filters combine with AND and can legitimately yield nothing", () => {
    expect(searchResources(set, { type: "game", editable: true })).toEqual([]);
  });
  it("facet counts ignore their own filter so options never show a false zero", () => {
    expect(facetCounts(set, { type: "game" }, "type")).toEqual({ worksheet: 1, game: 1, slides: 1 });
    expect(facetCounts(set, { type: "game" }, "skillDomain")).toEqual({ phonics: 1 });
  });
  it("round-trips through URL params; ignores junk values", () => {
    const f = { query: "cat", type: "game" as const, offline: true, maxMinutes: 20, age: 7 };
    expect(filtersFromParams(filtersToParams(f))).toEqual(f);
    expect(filtersFromParams(new URLSearchParams("type=evil&grade=abc&access=x&offline=1"))).toEqual({ offline: true });
  });
});
