"use client";
/* eslint-disable @next/next/no-img-element -- static previews, many at once */
import Link from "next/link";
import { useMemo, useState } from "react";
import type { LessonIdx } from "../lib/lessonIndex";
import { searchLessons } from "../lib/lessonSearch";

const CHIPS = ["short a words", "in and on", "colours", "sight words", "rhymes", "pets"];

export function HeroBuilder({ index, startId }: { index: LessonIdx[]; startId: string }) {
  const start = index.find((l) => l.id === startId) ?? index[0];
  const [q, setQ] = useState("");
  const [lesson, setLesson] = useState<LessonIdx>(start);
  const [run, setRun] = useState(0);
  const [msg, setMsg] = useState("Showing a sample lesson. Ask for your own below.");
  const [busy, setBusy] = useState(false);
  const options = useMemo(() => (q ? searchLessons(index, q, 3) : []), [index, q]);

  function go(text: string) {
    const hit = searchLessons(index, text, 1)[0];
    setBusy(true);
    setTimeout(() => {
      if (hit) { setLesson(hit); setRun((n) => n + 1); setMsg(`Best match for “${text}”. Everything below belongs to one lesson.`); }
      else setMsg(`No lesson matches “${text}” yet. Try a word from the lessons, like cat, pig or sock.`);
      setBusy(false);
    }, 450);
  }
  return (
    <div className="glass builder" aria-live="polite">
      <form className="ask" role="search" onSubmit={(e) => { e.preventDefault(); if (q.trim()) go(q); }}>
        <label htmlFor="hb-q" className="sr">What do you want to teach?</label>
        <span className="spark" aria-hidden>✦</span>
        <input id="hb-q" value={q} onChange={(e) => setQ(e.target.value)} placeholder="What are you teaching on Monday?" autoComplete="off" />
        <button className="btn sun" type="submit" disabled={busy}>{busy ? "Finding…" : "Build it"}</button>
      </form>
      <ul className="chips" aria-label="Ideas">{CHIPS.map((c) => <li key={c}><button type="button" onClick={() => { setQ(c); go(c); }}>{c}</button></li>)}</ul>
      <p className="bmsg">{msg}</p>
      <div className={`assemble${busy ? " busy" : ""}`} key={run}>
        <div className="ahead"><div><strong>{lesson.title}</strong><span>{lesson.unit} · about {lesson.minutes} min</span></div><Link className="btn sun small" href={lesson.href}>Open lesson</Link></div>
        <ul className="afiles">
          {lesson.files.map((f, i) => (
            <li key={f.id} style={{ ["--i" as string]: i }}><Link href={`/resources/${f.id}`}><img src={f.preview} alt="" loading={run === 0 && i < 3 ? "eager" : "lazy"} /><span>{f.label}</span></Link></li>
          ))}
        </ul>
        {options.length > 1 && <p className="alts">Also: {options.filter((o) => o.id !== lesson.id).slice(0, 2).map((o, i) => <button key={o.id} type="button" onClick={() => { setLesson(o); setRun((n) => n + 1); }}>{i ? "" : ""}{o.title}</button>)}</p>}
      </div>
    </div>
  );
}
