import { describe, expect, it } from "vitest";
import { earnedBadges } from "./achievements";
import { DEFAULT_SETTINGS } from "./engine";
import { companion, COMPANION_NAMES, MODE_GLYPH } from "./companions";
import { MODE_INFO } from "./engine";
import type { Ctx, ItemResult } from "./types";

const res = (firstTry: boolean, revealed = false, team = 0): ItemResult => ({ itemId: "x", objectiveId: "o", team, points: firstTry ? 10 : revealed ? 0 : 5, firstTry, revealed });
const ctx = (results: ItemResult[], over: Partial<typeof DEFAULT_SETTINGS> = {}, teamScores = [0]) =>
  ({ settings: { ...DEFAULT_SETTINGS, ...over }, round: { results, teamScores } }) as unknown as Ctx;
const ids = (c: Ctx) => earnedBadges(c).map((b) => b.id);

describe("achievements", () => {
  it("always awards Finisher and never shames a weak round", () => {
    expect(ids(ctx([res(false, true), res(false, true)]))).toEqual(["finisher"]);
  });
  it("Bullseye needs 3 first-try; On a roll needs 3 in a row", () => {
    expect(ids(ctx([res(true), res(false), res(true), res(true)]))).toContain("bullseye");
    expect(ids(ctx([res(true), res(false), res(true), res(true)]))).not.toContain("onaroll");
    expect(ids(ctx([res(true), res(true), res(true)]))).toContain("onaroll");
  });
  it("Brave try rewards a second-try success but not a revealed answer", () => {
    expect(ids(ctx([res(false, false)]))).toContain("bravetry");
    expect(ids(ctx([res(false, true)]))).not.toContain("bravetry");
  });
  it("Teamwork needs 2+ teams and every team to have scored", () => {
    expect(ids(ctx([res(true)], { teams: 2 }, [10, 5]))).toContain("teamwork");
    expect(ids(ctx([res(true)], { teams: 2 }, [10, 0]))).not.toContain("teamwork");
    expect(ids(ctx([res(true)], { teams: 1 }, [10]))).not.toContain("teamwork");
  });
});

describe("companions and glyphs", () => {
  it("every team (and wrap-around) has a distinct valid SVG for every mood", () => {
    const seen = new Set<string>();
    for (let t = 0; t < 4; t++) for (const m of ["happy", "cheer", "think", "oops"] as const) { const s = companion(t, m); expect(s).toMatch(/^<svg[\s\S]*<\/svg>$/); expect(s).toContain('aria-hidden="true"'); seen.add(s); }
    expect(seen.size).toBe(16);
    expect(companion(4, "happy")).toBe(companion(0, "happy"));
    expect(COMPANION_NAMES).toHaveLength(4);
  });
  it("every game mode has its own glyph", () => {
    for (const m of Object.keys(MODE_INFO)) expect(MODE_GLYPH[m], m).toBeTruthy();
    expect(new Set(Object.values(MODE_GLYPH)).size).toBe(Object.keys(MODE_GLYPH).length);
  });
});
