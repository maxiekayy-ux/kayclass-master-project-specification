"use client";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";

interface Data {
  title: string; stamp: string; review: string; minutes: number;
  art: Record<string, string>;
  slides: { kind: string; title: string; notes: string; html: string }[];
  plan: { phase: string; minutes: number; instruction: string; uses: string[] }[];
}

const W = 1280, H = 720;
const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

export function Presenter({ lessonId, title, back }: { lessonId: string; title: string; back: string }) {
  const [data, setData] = useState<Data | null>(null);
  const [failed, setFailed] = useState(false);
  const [i, setI] = useState(0);
  const [notes, setNotes] = useState(false);
  const [plan, setPlan] = useState(false);
  const [scale, setScale] = useState(0.5);
  const [secs, setSecs] = useState(0);
  const [running, setRunning] = useState(false);
  const [full, setFull] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const touch = useRef<number | null>(null);

  useEffect(() => {
    let alive = true;
    fetch(`/present/${lessonId}.json`).then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json(); }).then((d: Data) => { if (alive) setData(d); }).catch(() => { if (alive) setFailed(true); });
    return () => { alive = false; };
  }, [lessonId]);

  const n = data?.slides.length ?? 0;
  const go = useCallback((to: number) => setI((cur) => Math.max(0, Math.min(n - 1, typeof to === "number" ? to : cur))), [n]);
  const step = useCallback((d: number) => setI((cur) => Math.max(0, Math.min(n - 1, cur + d))), [n]);

  // Fit the 16:9 slide into whatever space the stage has, on any screen.
  useEffect(() => {
    const el = stage.current; if (!el) return;
    const fit = () => setScale(Math.max(0.2, Math.min(el.clientWidth / W, el.clientHeight / H)));
    fit();
    const ro = new ResizeObserver(fit); ro.observe(el);
    return () => ro.disconnect();
  }, [data, notes, plan]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const t = e.target as HTMLElement | null;
      if (t && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) return;
      if (["ArrowRight", "PageDown", " "].includes(e.key) && !(e.key === " " && t?.tagName === "BUTTON")) { e.preventDefault(); step(1); }
      else if (["ArrowLeft", "PageUp"].includes(e.key)) { e.preventDefault(); step(-1); }
      else if (e.key === "Home") { e.preventDefault(); go(0); }
      else if (e.key === "End") { e.preventDefault(); go(n - 1); }
      else if (e.key === "n" || e.key === "N") setNotes((v) => !v);
      else if (e.key === "f" || e.key === "F") toggleFull();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });
  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => setSecs((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [running]);
  useEffect(() => {
    const on = () => setFull(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", on);
    return () => document.removeEventListener("fullscreenchange", on);
  }, []);

  function toggleFull() {
    if (document.fullscreenElement) void document.exitFullscreen();
    else void root.current?.requestFullscreen?.().catch(() => undefined);
  }

  const slide = data?.slides[i];
  const html = slide && data ? slide.html.replace(/@@([^@]+)@@/g, (_m, k: string) => data.art[k] ?? "") : "";
  const planTotal = data?.plan.reduce((a, p) => a + p.minutes, 0) ?? 0;

  return (
    <div className="present" ref={root} data-testid="presenter">
      <div className="pbar">
        <Link className="pbtn" href={back} aria-label="Leave presenting and go back to the lesson">Exit</Link>
        <strong className="ptitle">{title}</strong>
        <span className="pcount" aria-live="polite">{data ? `Slide ${i + 1} of ${n}` : ""}</span>
        <div className="pgroup">
          <button type="button" className="pbtn" onClick={() => setRunning((r) => !r)} aria-pressed={running} title="Lesson timer">{running ? "Pause" : "Start"} {clock(secs)}</button>
          {secs > 0 ? <button type="button" className="pbtn" onClick={() => { setRunning(false); setSecs(0); }}>Reset</button> : null}
          <button type="button" className="pbtn" onClick={() => setPlan((v) => !v)} aria-expanded={plan}>Plan</button>
          <button type="button" className="pbtn" onClick={() => setNotes((v) => !v)} aria-expanded={notes}>Notes</button>
          <button type="button" className="pbtn" onClick={toggleFull}>{full ? "Leave full screen" : "Full screen"}</button>
        </div>
      </div>
      <div className="pmain">
        <div
          className="pstage" ref={stage}
          onTouchStart={(e) => { touch.current = e.touches[0].clientX; }}
          onTouchEnd={(e) => { if (touch.current === null) return; const dx = e.changedTouches[0].clientX - touch.current; touch.current = null; if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1); }}
        >
          {failed ? <p className="pmsg" role="alert">The slides could not be loaded. Go back and try again, or download the PowerPoint from the lesson page.</p> : !data ? <p className="pmsg">Loading the slides…</p> : (
            <div className="pslide" style={{ width: W * scale, height: H * scale }} role="group" aria-roledescription="slide" aria-label={`${slide!.title}, slide ${i + 1} of ${n}`}>
              <div style={{ width: W, height: H, transform: `scale(${scale})`, transformOrigin: "0 0" }} dangerouslySetInnerHTML={{ __html: html }} />
            </div>
          )}
        </div>
        {plan && data ? (
          <aside className="pside" aria-label="Lesson plan">
            <h2>Lesson plan, {planTotal} min</h2>
            <ol>{data.plan.map((p, k) => <li key={k}><strong>{p.phase}</strong> <span>{p.minutes} min</span><br />{p.instruction}</li>)}</ol>
          </aside>
        ) : null}
      </div>
      {notes && slide ? <div className="pnotes" role="region" aria-label="Speaker notes"><strong>Notes for this slide</strong><p>{slide.notes}</p></div> : null}
      <div className="pnav">
        <button type="button" className="pbtn big" onClick={() => step(-1)} disabled={i === 0}>Previous</button>
        <div className="pdots" aria-hidden="true">{data?.slides.map((_s, k) => <button key={k} type="button" tabIndex={-1} className={k === i ? "on" : ""} onClick={() => go(k)} />)}</div>
        <button type="button" className="pbtn big go" onClick={() => step(1)} disabled={!data || i >= n - 1}>Next</button>
      </div>
      {data ? <p className="pfoot">{data.review}. Content {data.stamp}. Keys: arrows or space to move, N notes, F full screen.</p> : null}
    </div>
  );
}
