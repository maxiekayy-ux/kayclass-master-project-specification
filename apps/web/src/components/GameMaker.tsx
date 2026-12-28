"use client";
import { useEffect, useMemo, useState } from "react";
import { makeBank, MAKER_KINDS, MAKER_LIMITS, type MakerKind } from "@kayclass/game-runtime/maker";

const KINDS = Object.keys(MAKER_KINDS) as MakerKind[];
const KEY = "kayclass.maker.v1";
const BANK_SLOT = "__KAYCLASS_BANK__";
type Draft = { title: string; kind: MakerKind; text: Record<MakerKind, string> };
const EMPTY: Draft = { title: "", kind: "questions", text: { questions: "", clues: "", sentences: "", story: "" } };

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
/** Same escaping the offline exports use, so teacher text can never close the script tag. */
const safeJson = (o: unknown) => JSON.stringify(o).replace(/</g, "\\u003c").replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");

export function GameMaker() {
  const [draft, setDraft] = useState<Draft>(EMPTY);
  const [ready, setReady] = useState(false);
  const [template, setTemplate] = useState<string | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [playedHtml, setPlayedHtml] = useState<string | null>(null);

  // Load the saved draft (this browser only) and the game template once. State is set in callbacks, not in the effect body.
  useEffect(() => {
    let alive = true;
    Promise.resolve().then(() => {
      if (!alive) return;
      try { const raw = localStorage.getItem(KEY); if (raw) { const d = JSON.parse(raw) as Draft; if (d && d.text && KINDS.includes(d.kind)) setDraft({ ...EMPTY, ...d, text: { ...EMPTY.text, ...d.text } }); } } catch { /* ignore a damaged draft */ }
      setReady(true);
    });
    fetch("/game-runtime/template.html").then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.text(); }).then((t) => { if (alive) setTemplate(t); }).catch(() => { if (alive) setLoadError(true); });
    return () => { alive = false; };
  }, []);
  useEffect(() => { if (ready) { try { localStorage.setItem(KEY, JSON.stringify(draft)); } catch { /* storage may be off */ } } }, [draft, ready]);

  const text = draft.text[draft.kind];
  const result = useMemo(() => (text.trim() ? makeBank({ title: draft.title, kind: draft.kind, text }) : null), [draft.title, draft.kind, text]);
  const html = useMemo(() => {
    if (!result?.bank || !template) return null;
    return template.replace("<title>KayClass game</title>", () => `<title>${esc(result.bank!.lessonTitle)} | KayClass game</title>`).replace(BANK_SLOT, () => safeJson(result.bank));
  }, [result, template]);
  // Playing only while the game on screen still matches what is typed; editing the text stops it.
  const playing = html !== null && playedHtml === html;

  const info = MAKER_KINDS[draft.kind];
  const set = (patch: Partial<Draft>) => setDraft((d) => ({ ...d, ...patch }));
  const setText = (v: string) => setDraft((d) => ({ ...d, text: { ...d.text, [d.kind]: v } }));
  const download = () => {
    if (!html || !result?.bank) return;
    const name = (result.bank.lessonTitle.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "my-game") + "-kayclass-game.html";
    const url = URL.createObjectURL(new Blob([html], { type: "text/html" }));
    const a = document.createElement("a"); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  };
  const errors = result?.errors ?? [];
  const status = !text.trim() ? "Type or paste your items to begin." : errors.length ? `${errors.length} thing${errors.length === 1 ? "" : "s"} to fix before you can play.` : `Ready: ${result?.count} item${result?.count === 1 ? "" : "s"}.`;

  return (
    <div className="maker">
      <div className="maker-edit">
        <div className="field">
          <label htmlFor="mk-title">Game title</label>
          <input id="mk-title" type="text" maxLength={MAKER_LIMITS.titleChars} value={draft.title} onChange={(e) => set({ title: e.target.value })} placeholder="For example: Food words" />
        </div>
        <div className="tabs wrapt" role="tablist" aria-label="Kind of game">
          {KINDS.map((k) => (
            <button key={k} type="button" role="tab" id={`mk-tab-${k}`} aria-selected={draft.kind === k} aria-controls="mk-panel" onClick={() => set({ kind: k })}>{MAKER_KINDS[k].label}</button>
          ))}
        </div>
        <div id="mk-panel" role="tabpanel" aria-labelledby={`mk-tab-${draft.kind}`} className="field">
          <label htmlFor="mk-text">{info.label}</label>
          <p className="hint" id="mk-hint">{info.hint}</p>
          <textarea id="mk-text" rows={10} value={text} onChange={(e) => setText(e.target.value)} aria-describedby="mk-hint mk-status" spellCheck={draft.kind !== "clues"} placeholder={info.example} />
          <div className="btnrow" style={{ marginTop: 12 }}>
            <button type="button" className="btn ghost small" onClick={() => setText(info.example)}>Fill in an example</button>
            {text ? <button type="button" className="btn ghost small" onClick={() => setText("")}>Clear</button> : null}
          </div>
        </div>
        <p id="mk-status" className="status" role="status" aria-live="polite">{status}</p>
        {errors.length ? <ul className="errors" aria-label="Things to fix">{errors.slice(0, 6).map((e) => <li key={e}>{e}</li>)}{errors.length > 6 ? <li>…and {errors.length - 6} more.</li> : null}</ul> : null}
        <div className="btnrow">
          <button type="button" className="btn" disabled={!html} onClick={() => setPlayedHtml(html)}>Play it here</button>
          <button type="button" className="btn ghost" disabled={!html} onClick={download}>Download game file</button>
        </div>
        {loadError ? <p className="status" role="alert">The game could not be loaded. Refresh the page and try again.</p> : null}
        <p className="hint">Saved on this device only. Nothing is uploaded, and children never need an account. KayClass has not checked what you write, and the game says so.</p>
      </div>
      <div className="maker-play">
        {playing && html ? (
          <iframe title={`Game preview: ${result?.bank?.lessonTitle ?? "My game"}`} sandbox="allow-scripts" srcDoc={html} className="maker-frame" />
        ) : (
          <div className="maker-empty"><strong>Your game appears here.</strong><span>Fill in the box, then press &ldquo;Play it here&rdquo;. Use full screen on the classroom screen.</span></div>
        )}
      </div>
    </div>
  );
}
