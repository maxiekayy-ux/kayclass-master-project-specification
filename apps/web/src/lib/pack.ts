export interface PackFile { type: string; path: string; format: "pdf" | "pptx" | "html"; paper?: "a4" | "letter"; ink?: "colour" | "lowink"; spelling?: "en-GB" | "en-US"; sizeKb: number }

export type Ink = "colour" | "lowink" | "both";

/** Pick the files for one paper size, spelling and ink choice. A colour-only resource has no low-ink file, so it falls back to colour. */
export function pickPackFiles(files: PackFile[], paper: "a4" | "letter", spelling: "en-GB" | "en-US", ink: Ink): PackFile[] {
  const sp = (f: PackFile) => (f.spelling ?? "en-GB") === spelling;
  const out: PackFile[] = [];
  const types = [...new Set(files.map((f) => f.type))];
  for (const t of types) {
    const ofType = files.filter((f) => f.type === t && sp(f));
    if (t === "slides" || t === "game") { out.push(...ofType); continue; }
    const forPaper = ofType.filter((f) => f.paper === paper);
    const hasInk = (i: "colour" | "lowink") => forPaper.some((f) => f.ink === i);
    if (!forPaper.some((f) => f.ink)) { out.push(...forPaper); continue; } // answer key: no ink variants
    const want: ("colour" | "lowink")[] = ink === "both" ? ["colour", "lowink"] : [ink];
    const chosen = want.filter(hasInk);
    for (const i of chosen.length ? chosen : (["colour"] as const)) out.push(...forPaper.filter((f) => f.ink === i));
  }
  return out;
}

