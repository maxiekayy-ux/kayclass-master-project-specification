"use client";
import { useMemo, useState } from "react";
import { drawable, stampPdf } from "../lib/stamp";
import { pickPackFiles, type Ink, type PackFile } from "../lib/pack";
import { FOLDER, NAME } from "./LessonPack";

export interface UnitLesson { n: number; title: string; stamp: string; review: string; files: PackFile[] }
interface Props { unitTitle: string; lessons: UnitLesson[] }

/** One zip for a whole unit: a folder per lesson, each sorted like the single-lesson pack. Built on the teacher's device. */
export function UnitPack({ unitTitle, lessons }: Props) {
  const [paper, setPaper] = useState<"a4" | "letter">("a4");
  const [ink, setInk] = useState<Ink>("colour");
  const [teacher, setTeacher] = useState("");
  const [cls, setCls] = useState("");
  const [state, setState] = useState<{ phase: "idle" | "busy" | "done" | "error"; msg: string }>({ phase: "idle", msg: "" });
  const line = [teacher, cls].map((x) => x.trim()).filter(Boolean).join(" · ");
  const picks = useMemo(() => lessons.map((l) => ({ l, files: pickPackFiles(l.files, paper, "en-GB", ink) })), [lessons, paper, ink]);
  const total = picks.reduce((n, p) => n + p.files.length, 0);
  const mb = (picks.reduce((n, p) => n + p.files.reduce((m, f) => m + f.sizeKb, 0), 0) / 1024).toFixed(0);

  async function build() {
    setState({ phase: "busy", msg: `Collecting ${total} files…` });
    try {
      const { default: JSZip } = await import("jszip");
      const zip = new JSZip();
      const root = `${unitTitle} (KayClass)`;
      let n = 0;
      for (const { l, files } of picks) {
        const dir = `${root}/Lesson ${l.n} ${l.title.replace(/[^A-Za-z0-9 ]+/g, "")}`;
        for (const f of files) {
          const r = await fetch(f.path);
          if (!r.ok) throw new Error(`${f.path} (${r.status})`);
          const ext = f.path.slice(f.path.lastIndexOf("."));
          const inkTag = f.ink === "lowink" ? "low-ink " : f.ink === "colour" && files.some((o) => o.type === f.type && o.ink === "lowink") ? "colour " : "";
          let data: ArrayBuffer | Uint8Array = await r.arrayBuffer();
          if (line && ext === ".pdf") data = await stampPdf(data, line);
          zip.file(`${dir}/${FOLDER[f.type] ?? "Other"}/${inkTag}${NAME[f.type] ?? f.type}${ext}`, data);
          setState({ phase: "busy", msg: `Collected ${++n} of ${total}…` });
        }
      }
      zip.file(`${root}/READ ME.txt`, [
        unitTitle, "KayClass unit pack", "",
        ...lessons.map((l) => `Lesson ${l.n}: ${l.title}  [${l.stamp}]  ${l.review}`), "",
        `Paper: ${paper === "a4" ? "A4" : "US Letter"}. Printing: ${ink === "both" ? "full colour and low-ink" : ink === "lowink" ? "low-ink" : "full colour"}.`,
        "Each lesson folder holds 1 Teach (slides), 2 Print, 3 Answers and 4 Play (class game).",
        "Print at 100% / Actual size. Licence and known limits: see the Help page on the KayClass site.", "",
      ].join("\r\n"));
      const blob = await zip.generateAsync({ type: "blob", compression: "DEFLATE", compressionOptions: { level: 3 } });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url; a.download = `${unitTitle.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}-kayclass-unit-${paper}.zip`;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
      setState({ phase: "done", msg: `Done. ${total} files from ${lessons.length} lessons in one zip.` });
    } catch (e) {
      setState({ phase: "error", msg: `Could not build the unit pack: ${(e as Error).message}. Check your connection and try again, or open each lesson to download it separately.` });
    }
  }

  return (
    <div className="pack" data-testid="unit-pack">
      <h3>Get the whole unit in one zip</h3>
      <p className="meta">{lessons.length} lessons, {total} files, about {mb} MB. Built on your device; nothing is uploaded.</p>
      <div className="packopts">
        <fieldset><legend>Paper</legend>
          <label><input type="radio" name="up-paper" checked={paper === "a4"} onChange={() => setPaper("a4")} /> A4</label>
          <label><input type="radio" name="up-paper" checked={paper === "letter"} onChange={() => setPaper("letter")} /> US Letter</label></fieldset>
        <fieldset><legend>Printing</legend>
          <label><input type="radio" name="up-ink" checked={ink === "colour"} onChange={() => setInk("colour")} /> Full colour</label>
          <label><input type="radio" name="up-ink" checked={ink === "lowink"} onChange={() => setInk("lowink")} /> Low-ink</label>
          <label><input type="radio" name="up-ink" checked={ink === "both"} onChange={() => setInk("both")} /> Both</label></fieldset>
        <label className="field">Teacher name (optional)<input type="text" maxLength={40} value={teacher} onChange={(e) => setTeacher(e.target.value)} placeholder="Ms Kok" /></label>
        <label className="field">Class (optional)<input type="text" maxLength={30} value={cls} onChange={(e) => setCls(e.target.value)} placeholder="Class 1B" /></label>
      </div>
      {line && drawable(line).dropped ? <p className="meta">Names in other scripts (for example Chinese) are drawn with the fonts on this device. Check the top of the first PDF to make sure they show.</p> : null}
      <button type="button" className="btn" onClick={build} disabled={state.phase === "busy" || total === 0}>Download the whole unit</button>
      <p className="meta" role="status" aria-live="polite">{state.msg}</p>
    </div>
  );
}
