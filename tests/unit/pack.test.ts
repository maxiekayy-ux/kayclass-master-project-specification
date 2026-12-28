import { describe, expect, it } from "vitest";
import { pickPackFiles, type PackFile } from "../../apps/web/src/lib/pack";

const f = (type: string, format: PackFile["format"], paper?: PackFile["paper"], ink?: PackFile["ink"], spelling?: PackFile["spelling"]): PackFile => ({ type, path: `/d/${type}-${paper ?? "x"}-${ink ?? "x"}-${spelling ?? "gb"}`, format, paper, ink, spelling, sizeKb: 10 });
const files: PackFile[] = [];
for (const sp of ["en-GB", "en-US"] as const) {
  for (const paper of ["a4", "letter"] as const) {
    for (const t of ["worksheet", "flashcards"]) for (const ink of ["colour", "lowink"] as const) files.push(f(t, "pdf", paper, ink, sp));
    files.push(f("answer-key", "pdf", paper, undefined, sp));
  }
  files.push(f("slides", "pptx", undefined, undefined, sp), f("game", "html", undefined, undefined, sp));
}
// a colour-only resource (colour is the learning target)
for (const paper of ["a4", "letter"] as const) files.push(f("assessment", "pdf", paper, "colour", "en-GB"));

describe("lesson pack file choice", () => {
  it("picks one paper size, one spelling and full colour by default", () => {
    const p = pickPackFiles(files, "a4", "en-GB", "colour");
    expect(p.every((x) => x.paper === undefined || x.paper === "a4")).toBe(true);
    expect(p.every((x) => (x.spelling ?? "en-GB") === "en-GB")).toBe(true);
    expect(p.filter((x) => x.ink === "lowink")).toHaveLength(0);
    expect(p.map((x) => x.type).sort()).toEqual(["answer-key", "assessment", "flashcards", "game", "slides", "worksheet"]);
  });
  it("low-ink falls back to colour where no low-ink file exists", () => {
    const p = pickPackFiles(files, "letter", "en-GB", "lowink");
    expect(p.find((x) => x.type === "worksheet")!.ink).toBe("lowink");
    expect(p.find((x) => x.type === "assessment")!.ink).toBe("colour");
  });
  it("both inks include both versions, and American spelling swaps the files", () => {
    const p = pickPackFiles(files, "a4", "en-US", "both");
    expect(p.filter((x) => x.type === "worksheet")).toHaveLength(2);
    expect(p.find((x) => x.type === "game")!.spelling).toBe("en-US");
    expect(p.find((x) => x.type === "assessment")).toBeUndefined(); // only a British colour-only file exists in this fixture
  });
});
