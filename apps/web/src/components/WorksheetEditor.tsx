/* eslint-disable @next/next/no-img-element -- small static thumbnails */
"use client";
import { useEffect, useRef, useState } from "react";
import { activeItems, addTextQuestion, move, pictureQuestion, type Doc, type EItem } from "../lib/worksheet";

type Art = Record<string, { svg: string; alt: string }>;
interface Props { library: { key: string; alt: string }[]; storageKey: string; doc: Doc; art: Art; footer: string; review: string }

export function WorksheetEditor({ library, storageKey, doc: seed, art, footer, review }: Props) {
  const [doc, setDoc] = useState<Doc>(seed);
  const [own, setOwn] = useState("");
  const [picked, setPicked] = useState<string[]>([]);
  const alts = Object.fromEntries(library.map((x) => [x.key, x.alt]));
  const loaded = useRef(false);

  useEffect(() => {
    Promise.resolve().then(() => {
      try { const raw = localStorage.getItem(storageKey); if (raw) setDoc({ ...seed, ...JSON.parse(raw) }); } catch { /* ignore */ }
      loaded.current = true;
    });
  }, [storageKey, seed]);
  useEffect(() => { if (loaded.current) { try { localStorage.setItem(storageKey, JSON.stringify(doc)); } catch { /* ignore */ } } }, [doc, storageKey]);

  const set = <K extends keyof Doc>(k: K, v: Doc[K]) => setDoc((d) => ({ ...d, [k]: v }));
  const upd = (uid: string, p: Partial<EItem>) => setDoc((d) => ({ ...d, items: d.items.map((i) => (i.uid === uid ? { ...i, ...p } : i)) }));
  const shown = activeItems(doc);
  const header = [doc.teacher.trim(), doc.cls.trim()].filter(Boolean).join(" · ");
  const pic = (k?: string, cls = "wsart") => (k && !art[k] && alts[k] ? <img className={cls} src={`/art/lib/${k}.webp`} alt={alts[k]} /> : k && art[k] ? <span className={cls} role="img" aria-label={art[k].alt} dangerouslySetInnerHTML={{ __html: art[k].svg }} /> : null);

  return (
    <div className="ws">
      <style>{`@page{size:${doc.paper === "a4" ? "A4" : "letter"};margin:10mm}`}</style>
      <aside className="wspanel noprint" aria-label="Worksheet settings">
        <h1 style={{ fontSize: "1.5rem" }}>Edit this worksheet</h1>
        <p className="meta">Changes save on this device only. Nothing is uploaded.</p>
        <label className="field">Title<input type="text" value={doc.title} maxLength={80} onChange={(e) => set("title", e.target.value)} data-testid="ws-title" /></label>
        <label className="field">Line under the title<input type="text" value={doc.subtitle} maxLength={90} onChange={(e) => set("subtitle", e.target.value)} /></label>
        <div className="row">
          <label className="field">Teacher<input type="text" value={doc.teacher} maxLength={40} onChange={(e) => set("teacher", e.target.value)} placeholder="Ms Kok" data-testid="ws-teacher" /></label>
          <label className="field">Class<input type="text" value={doc.cls} maxLength={30} onChange={(e) => set("cls", e.target.value)} placeholder="Class 1B" /></label>
        </div>
        <div className="row">
          <label><input type="radio" name="ws-paper" checked={doc.paper === "a4"} onChange={() => set("paper", "a4")} /> A4</label>
          <label><input type="radio" name="ws-paper" checked={doc.paper === "letter"} onChange={() => set("paper", "letter")} /> US Letter</label>
          <label><input type="checkbox" checked={doc.lowInk} onChange={(e) => set("lowInk", e.target.checked)} /> Low-ink</label>
          <label><input type="checkbox" checked={doc.answers} onChange={(e) => set("answers", e.target.checked)} data-testid="ws-answers" /> Teacher copy (show answers)</label>
        </div>
        <h2 style={{ fontSize: "1.15rem" }}>Questions ({shown.length} of {doc.items.length} shown)</h2>
        <ol className="wslist">
          {doc.items.map((it, i) => (
            <li key={it.uid} className={it.on ? "" : "off"}>
              <label className="wson"><input type="checkbox" checked={it.on} onChange={(e) => upd(it.uid, { on: e.target.checked })} aria-label={`Show question ${i + 1}`} /></label>
              <input type="text" className="wsprompt" value={it.prompt} maxLength={200} onChange={(e) => upd(it.uid, { prompt: e.target.value })} aria-label={`Question ${i + 1} wording`} />
              <button type="button" className="btn ghost sm" onClick={() => setDoc((d) => ({ ...d, items: move(d.items, i, -1) }))} disabled={i === 0} aria-label="Move up">↑</button>
              <button type="button" className="btn ghost sm" onClick={() => setDoc((d) => ({ ...d, items: move(d.items, i, 1) }))} disabled={i === doc.items.length - 1} aria-label="Move down">↓</button>
              {it.uid.startsWith("own-") ? <button type="button" className="btn ghost sm" onClick={() => setDoc((d) => ({ ...d, items: d.items.filter((x) => x.uid !== it.uid) }))} aria-label="Delete your question">✕</button> : null}
            </li>
          ))}
        </ol>
        <div className="row">
          <input type="text" className="wsprompt" value={own} maxLength={200} onChange={(e) => setOwn(e.target.value)} placeholder="Add your own question, for example: Draw your pet." aria-label="Your own question" data-testid="ws-own" />
          <button type="button" className="btn" onClick={() => { set("items", addTextQuestion(doc.items, own)); setOwn(""); }} data-testid="ws-add">Add</button>
        </div>
        <details className="wspick">
          <summary>Add a picture question</summary>
          <p className="meta">Tap the right answer first, then up to three wrong answers.</p>
          <ul className="wslib" aria-label="Pictures">{library.map((x) => {
            const at = picked.indexOf(x.key);
            return <li key={x.key}><button type="button" className={`wslibbtn${at >= 0 ? " on" : ""}${at === 0 ? " right" : ""}`} aria-pressed={at >= 0} onClick={() => setPicked((p) => (at >= 0 ? p.filter((k) => k !== x.key) : p.length < 4 ? [...p, x.key] : p))}>
              <img src={`/art/lib/${x.key}.webp`} alt="" width={56} height={56} /><span>{x.alt.replace(/^(a|an) /, "")}</span>{at === 0 ? <b>right answer</b> : at > 0 ? <b>wrong</b> : null}</button></li>;
          })}</ul>
          <button type="button" className="btn" disabled={picked.length < 2} data-testid="ws-addpic" onClick={() => { set("items", pictureQuestion(doc.items, picked, alts)); setPicked([]); }}>Add the question</button>
        </details>
        <div className="row">
          <button type="button" className="btn sun" onClick={() => window.print()} data-testid="ws-print">Print or save as PDF</button>
          <button type="button" className="btn ghost" onClick={() => { setDoc(seed); try { localStorage.removeItem(storageKey); } catch { /* ignore */ } }}>Start again</button>
        </div>
        <p className="meta">In the print window choose “Save as PDF” as the printer. Print at 100% / Actual size.</p>
      </aside>

      <div className="wspaper">
        <article className={`wssheet ${doc.paper}${doc.lowInk ? " lowink" : ""}`} data-testid="ws-sheet" aria-label="Worksheet preview">
          <header className="wshead">
            <div><b className="brand">KayClass</b><h2>{doc.title}</h2><p>{doc.subtitle}</p></div>
            {header ? <p className="wsowner" data-testid="ws-owner">{header}</p> : null}
          </header>
          <ol className="wsitems">
            {shown.map((it) => (
              <li key={it.uid} className="wsq">
                <p className="wsp">{it.prompt}</p>
                {pic(it.image, "wsart big")}
                {it.kind === "choice" ? (
                  <div className="wsch">{it.choices!.map((c) => (
                    <span key={c.id} className={`wsc${doc.answers && c.correct ? " ok" : ""}`}>{c.image ? pic(c.image) : <><i className="wsbox" aria-hidden="true" />{c.text}</>}{doc.answers && c.correct ? <b aria-label="correct answer"> ✓</b> : null}</span>
                  ))}</div>
                ) : null}
                {it.kind === "build" ? (<><div className="wstiles">{it.tiles!.map((t, n) => <span key={n} className="wstile">{t}</span>)}</div>{doc.answers ? <p className="wsans">{it.answer}</p> : <div className="wsline" />}</>) : null}
                {it.kind === "sequence" ? (<><div className="wssteps">{it.steps!.map((s, n) => <span key={n} className="wsstep"><i className="wsbox" aria-hidden="true" />{s.text}</span>)}</div>{doc.answers ? <p className="wsans">{it.answer}</p> : null}</>) : null}
                {it.kind === "text" ? <><div className="wsline" /><div className="wsline" /></> : null}
              </li>
            ))}
          </ol>
          <footer className="wsfoot"><span>{footer}</span><span>{review}</span></footer>
        </article>
      </div>
    </div>
  );
}
