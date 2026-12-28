"use client";
import { useMemo, useState } from "react";

import { drawable, stampPdf } from "../lib/stamp";
import { pickPackFiles, type Ink, type PackFile } from "../lib/pack";

interface Props { title: string; stamp: string; review: string; files: PackFile[] }

export const FOLDER: Record<string, string> = { slides: "1 Teach", worksheet: "2 Print", flashcards: "2 Print", reading: "2 Print", assessment: "2 Print", "answer-key": "3 Answers", game: "4 Play" };
export const NAME: Record<string, string> = { slides: "Slides", worksheet: "Worksheets", flashcards: "Flashcards", reading: "Reading page", assessment: "Quick check", "answer-key": "Answer key", game: "Class game" };

export function LessonPack({ title, stamp, review, files }: Props) {
  const hasUS = files.some((f) => f.spelling === "en-US");
  const [paper, setPaper] = useState<"a4" | "letter">("a4");
  const [spelling, setSpelling] = useState<"en-GB" | "en-US">("en-GB");
  const [ink, setInk] = useState<Ink>("colour");
  const [teacher, setTeacher] = useState("");
  const [cls, setCls] = useState("");
  const line = [teacher, cls].map((x) => x.trim()).filter(Boolean).join(" · ");
  const lost = drawable(line).dropped;
  const [state, setState] = useState<{ phase: "idle" | "busy" | "done" | "error"; msg: string }>({ phase: "idle", msg: "" });
  const picked = useMemo(() => pickPackFiles(files, paper, spelling, ink), [files, paper, spelling, ink]);
  const mb = (picked.reduce((n, f) => n + f.sizeKb, 0) / 1024).toFixed(1);

  async function build() {
    setState({ phase: "busy", msg: `Collecting ${picked.length} files…` });
    try {
      const { default: JSZip } = await import("jszip");
      const zip = new JSZip();
      const root = `${title} (KayClass)`;
      let n = 0;
      for (const f of picked) {
        const r = await fetch(f.path);
        if (!r.ok) throw new Error(`${f.path} (${r.status})`);
        const base = f.path.split("/").pop()!;
        const inkTag = f.ink === "lowink" ? "low-ink " : f.ink === "colour" && picked.some((o) => o.type === f.type && o.ink === "lowink") ? "colour " : "";
        const ext = base.slice(base.lastIndexOf("."));
        let data: ArrayBuffer | Uint8Array = await r.arrayBuffer();
        if (line && ext === ".pdf") data = await stampPdf(data, line);
        zip.file(`${root}/${FOLDER[f.type] ?? "Other"}/${inkTag}${NAME[f.type] ?? f.type}${ext}`, data);
        setState({ phase: "busy", msg: `Collected ${++n} of ${picked.length}…` });
      }
      const readme = [
        `${title}`, "KayClass lesson pack", "",
        `Content version: ${stamp}`, `Review status: ${review}`,
        `Paper: ${paper === "a4" ? "A4" : "US Letter"}. Spelling: ${spelling === "en-US" ? "American" : "British"}. Printing: ${ink === "both" ? "full colour and low-ink" : ink === "lowink" ? "low-ink" : "full colour"}.`, "",
        "1 Teach    editable PowerPoint slides", "2 Print    worksheets (three levels), flashcards, reading page, quick check", "3 Answers  answer key for the teacher", "4 Play     the class game: double-click to open in any browser, no internet needed", "",
        "Print at 100% / Actual size so pages are not shrunk.", "Licence and known limits: see the Help page on the KayClass site.", "",
      ].join("\r\n");
      zip.file(`${root}/READ ME.txt`, readme);
      const blob = await zip.generateAsync({ type: "blob", compression: "DEFLATE", compressionOptions: { level: 3 } });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url; a.download = `${title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}-kayclass-pack-${paper}.zip`;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
      setState({ phase: "done", msg: `Done. ${picked.length} files in one zip.` });
    } catch (e) {
      setState({ phase: "error", msg: `Could not build the pack: ${(e as Error).message}. Check your connection and try again, or download the files one by one below.` });
    }
  }

  return (
    <div className="pack" data-testid="lesson-pack">
      <h3>Get everything in one zip</h3>
      <p className="meta">Slides, worksheets, flashcards, reading page, quick check, answer key and the class game, sorted into folders.</p>
      <div className="packopts">
        <fieldset><legend>Paper</legend>
          <label><input type="radio" name="pk-paper" checked={paper === "a4"} onChange={() => setPaper("a4")} /> A4</label>
          <label><input type="radio" name="pk-paper" checked={paper === "letter"} onChange={() => setPaper("letter")} /> US Letter</label></fieldset>
        {hasUS ? <fieldset><legend>Spelling</legend>
          <label><input type="radio" name="pk-sp" checked={spelling === "en-GB"} onChange={() => setSpelling("en-GB")} /> British</label>
          <label><input type="radio" name="pk-sp" checked={spelling === "en-US"} onChange={() => setSpelling("en-US")} /> American</label></fieldset> : null}
        <fieldset><legend>Printing</legend>
          <label><input type="radio" name="pk-ink" checked={ink === "colour"} onChange={() => setInk("colour")} /> Full colour</label>
          <label><input type="radio" name="pk-ink" checked={ink === "lowink"} onChange={() => setInk("lowink")} /> Low-ink</label>
          <label><input type="radio" name="pk-ink" checked={ink === "both"} onChange={() => setInk("both")} /> Both</label></fieldset>
      </div>
      <div className="packopts">
        <label className="field">Teacher name (optional)<input data-testid="pack-teacher" type="text" maxLength={40} value={teacher} onChange={(e) => setTeacher(e.target.value)} placeholder="Ms Kok" /></label>
        <label className="field">Class (optional)<input data-testid="pack-class" type="text" maxLength={30} value={cls} onChange={(e) => setCls(e.target.value)} placeholder="Class 1B" /></label>
      </div>
      <p className="meta">{line ? (lost ? "Names in other scripts (for example Chinese) are drawn with the fonts on this device. Check the top of the first PDF to make sure they show." : "This line is printed at the top of every PDF. Slides stay editable: type it on the title slide.") : "Add a name and class to print it at the top of every PDF."}</p>
      <button type="button" className="btn" onClick={build} disabled={state.phase === "busy" || picked.length === 0}>Download the lesson pack</button>
      <p className="meta" role="status" aria-live="polite">{state.msg || `${picked.length} files, about ${mb} MB. The zip is built on your device.`}</p>
    </div>
  );
}
