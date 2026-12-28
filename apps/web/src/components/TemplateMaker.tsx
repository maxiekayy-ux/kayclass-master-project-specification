"use client";
/* eslint-disable @next/next/no-img-element */
import { useEffect, useMemo, useRef, useState } from "react";
import { ACCENTS, CERT_DESIGNS, QUICK_TITLES, type Accent, type Template } from "../lib/templates";

interface Pic { key: string; alt: string }
const lines = (s: string) => s.split("\n").map((x) => x.trim()).filter(Boolean);

export function TemplateMaker({ t, library }: { t: Template; library: Pic[] }) {
  const storage = `kayclass.tpl.${t.id}`;
  const [v, setV] = useState<Record<string, string>>(t.defaults);
  const [accent, setAccent] = useState<Accent>("green");
  const [paper, setPaper] = useState<"a4" | "letter">("a4");
  const loaded = useRef(false);
  useEffect(() => {
    Promise.resolve().then(() => {
      try { const s = JSON.parse(localStorage.getItem(storage) ?? "null"); if (s?.v) { setV({ ...t.defaults, ...s.v }); if (s.accent in ACCENTS) setAccent(s.accent); if (s.paper === "letter") setPaper("letter"); } } catch { /* ignore */ }
      loaded.current = true;
    });
  }, [storage, t.defaults]);
  useEffect(() => { if (loaded.current) { try { localStorage.setItem(storage, JSON.stringify({ v, accent, paper })); } catch { /* ignore */ } } }, [storage, v, accent, paper]);
  const set = (k: string, val: string) => setV((o) => ({ ...o, [k]: val }));
  const keys = useMemo(() => new Set(library.map((p) => p.key)), [library]);
  const alt = (k: string) => library.find((p) => p.key === k)?.alt ?? k;
  const c = ACCENTS[accent];
  const pic = (k: string, size: number) => (k && keys.has(k) ? <img src={`/art/lib/${k}.webp`} alt={alt(k)} width={size} height={size} style={{ objectFit: "contain" }} /> : null);
  const size = `${paper === "a4" ? "A4" : "letter"} ${t.landscape ? "landscape" : "portrait"}`;
  const style = { "--tp": c.main, "--tps": c.soft } as React.CSSProperties;

  let sheets: React.ReactNode[] = [];
  const design = CERT_DESIGNS.find((d) => d.id === v.design) ?? CERT_DESIGNS[0];
  if (t.id === "certificate") {
    sheets = [<div key="c" className={`tpcert d-${design.id}`} style={{ backgroundImage: `url(/templates/cert-${design.id}.webp)` }}>
      <div className="tpcert-in">
        <h2>{v.heading || "\u00A0"}</h2>
        <p className="tpsmall">is proudly given to</p>
        <p className="tpname">{v.name || "\u00A0"}</p>
        <p className="tpreason">{v.reason}</p>
        {pic(v.pic, 90)}
        <div className="tpsign"><span>{v.by || "\u00A0"}<i>Teacher</i></span><span>{v.date || "\u00A0"}<i>Date</i></span></div>
      </div></div>];
  } else if (t.id === "name-tags") {
    const names = lines(v.names);
    for (let i = 0; i < Math.max(names.length, 1); i += 8) {
      sheets.push(<div key={i} className="tpgrid tags">{names.slice(i, i + 8).map((n, j) => (
        <div key={j} className="tptag" style={{ backgroundImage: "url(/templates/frame-tag.webp)" }}><div className="tptag-in">{pic(v.pic, 64)}<b>{n}</b></div></div>))}</div>);
    }
  } else if (t.id === "reward-chart") {
    const goals = lines(v.goals);
    sheets = [<div key="r" className="tpchart">
      <div className="tpbanner" style={{ backgroundImage: "url(/templates/banner.webp)" }} />
      <div className="tptitle"><h2>{v.title}</h2><p className="tpowner">{v.name ? `Name: ${v.name}` : "Name: ________________"}</p></div>
      <table><thead><tr><th>My goals</th>{["Mon", "Tue", "Wed", "Thu", "Fri"].map((d) => <th key={d}>{d}</th>)}</tr></thead>
        <tbody>{goals.map((g, i) => <tr key={i}><td>{g}</td>{[0, 1, 2, 3, 4].map((d) => <td key={d}><span className="tpbox" /></td>)}</tr>)}</tbody></table>
      <div className="tpprize">{v.sticker ? <img src={`/templates/sticker-${v.sticker}.webp`} alt="" width={90} height="auto" /> : null}<p>When my chart is full:<br /><b>{v.prize}</b></p></div></div>];
  } else if (t.id === "labels") {
    const words = lines(v.words);
    for (let i = 0; i < Math.max(words.length, 1); i += 8) {
      sheets.push(<div key={i} className="tpgrid labels">{words.slice(i, i + 8).map((w, j) => (
        <div key={j} className="tplabel" style={{ backgroundImage: "url(/templates/frame-tag.webp)" }}><div className="tptag-in">{pic(w.toLowerCase(), 96)}<b>{w}</b></div></div>))}</div>);
    }
  } else if (t.id === "class-jobs") {
    const jobs = lines(v.jobs);
    sheets = [<div key="j" className="tpchart">
      <div className="tpbanner" style={{ backgroundImage: "url(/templates/banner.webp)" }} />
      <div className="tptitle"><h2>{v.title}</h2></div>
      <table><thead><tr><th>Job</th><th>Who is helping this week</th></tr></thead>
        <tbody>{jobs.slice(0, 10).map((g, i) => <tr key={i}><td>{g}</td><td /></tr>)}</tbody></table></div>];
  } else if (t.id === "class-rules") {
    const rules = lines(v.rules).slice(0, 6);
    sheets = [<div key="p" className="tprules">
      <div className="tpbanner short" style={{ backgroundImage: "url(/templates/banner.webp)" }} />
      <h2>{v.title}{v.sticker ? <img src={`/templates/sticker-${v.sticker}.webp`} alt="" width={70} height="auto" /> : null}</h2>
      <ol>{rules.map((r, i) => <li key={i}><span>{i + 1}</span>{r}</li>)}</ol></div>];
  } else if (t.id === "timetable") {
    const times = lines(v.times).slice(0, 8);
    sheets = [<div key="t" className="tpchart tptt">
      <div className="tptitle"><h2>{v.title}</h2><p className="tpowner">{v.name ? v.name : "Name: ________________"}</p></div>
      <table><thead><tr><th>Time</th>{["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"].map((d) => <th key={d}>{d}</th>)}</tr></thead>
        <tbody>{times.map((g, i) => <tr key={i}><td>{g}</td>{[0, 1, 2, 3, 4].map((d) => <td key={d} />)}</tr>)}</tbody></table></div>];
  } else if (t.id === "birthday-chart") {
    const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    const at = Math.max(0, MONTHS.findIndex((m) => m.toLowerCase() === v.start.trim().toLowerCase()));
    const ordered = [...MONTHS.slice(at), ...MONTHS.slice(0, at)];
    sheets = [<div key="b" className="tpchart">
      <div className="tpbanner" style={{ backgroundImage: "url(/templates/banner.webp)" }} />
      <div className="tptitle"><h2>{v.title}</h2></div>
      <div className="tpmonths">{ordered.map((m) => <div key={m} className="tpmonth"><b>{m}</b><i /><i /><i /></div>)}</div></div>];
  } else {
    sheets = [<div key="l" className="tpletter">
      <div className="tpbanner short" style={{ backgroundImage: "url(/templates/banner.webp)" }} />
      <div className="tphead"><b>{v.school || "School or class name"}</b><span>{v.date}</span></div>
      <p>{v.greeting}</p>
      {v.body.split("\n").map((p, i) => <p key={i}>{p || "\u00A0"}</p>)}
      <p className="tpsignoff">{v.sign}<br /><br />________________</p></div>];
  }

  return (
    <div className="ws" style={style}>
      <style>{`@media print{@page{size:${size};margin:${t.id === "certificate" ? "0" : "10mm"}}}`}</style>
      <div className="wspanel noprint">
        {t.fields.map((f) => f.kind === "design" ? (
          <fieldset key={f.key} className="field"><legend>{f.label}</legend>
            <div className="tpdesigns">{CERT_DESIGNS.map((d) => (
              <button key={d.id} type="button" className={`tpdesign${v.design === d.id ? " on" : ""}`} aria-pressed={v.design === d.id} aria-label={d.label}
                onClick={() => setV((o) => ({ ...o, design: d.id, heading: o.heading === design.title ? d.title : o.heading, reason: o.reason === design.reason ? d.reason : o.reason }))}>
                <img src={`/templates/cert-${d.id}.webp`} alt="" width={120} height={85} /><span>{d.label}</span></button>))}</div>
            <label className="field">Quick titles<select value="" onChange={(e) => e.target.value && set("heading", e.target.value)}><option value="">Choose a title…</option>{QUICK_TITLES.map((q) => <option key={q}>{q}</option>)}</select></label>
          </fieldset>
        ) : f.kind === "sticker" ? (
          <label key={f.key} className="field">{f.label}
            <select value={v[f.key] ?? ""} onChange={(e) => set(f.key, e.target.value)}><option value="">None</option><option value="star">Gold star</option><option value="trophy">Trophy</option><option value="medal">Medal</option><option value="rainbow">Rainbow</option></select></label>
        ) : f.kind === "text" ? (
          <label key={f.key} className="field">{f.label}<input type="text" maxLength={80} value={v[f.key] ?? ""} onChange={(e) => set(f.key, e.target.value)} /></label>
        ) : f.kind === "area" ? (
          <label key={f.key} className="field">{f.label}<textarea rows={f.key === "body" ? 8 : 5} maxLength={900} value={v[f.key] ?? ""} onChange={(e) => set(f.key, e.target.value)} />{f.hint ? <small>{f.hint}</small> : null}</label>
        ) : (
          <label key={f.key} className="field">{f.label}
            <select value={v[f.key] ?? ""} onChange={(e) => set(f.key, e.target.value)}><option value="">None</option>{library.map((p) => <option key={p.key} value={p.key}>{p.alt}</option>)}</select></label>
        ))}
        <div className="row">
          <label className="field">Colour<select value={accent} onChange={(e) => setAccent(e.target.value as Accent)}>{Object.entries(ACCENTS).map(([k, a]) => <option key={k} value={k}>{a.label}</option>)}</select></label>
          <label className="field">Paper<select value={paper} onChange={(e) => setPaper(e.target.value as "a4" | "letter")}><option value="a4">A4</option><option value="letter">US Letter</option></select></label>
        </div>
        <button type="button" className="btn" onClick={() => window.print()}>Print or save as PDF</button>
        <button type="button" className="btn ghost" onClick={() => setV(t.defaults)}>Start again</button>
        <p className="meta">Nothing is uploaded. Your changes are saved in this browser only. In the print window choose “Save as PDF”.</p>
      </div>
      <div className="wspaper">{sheets.map((s, i) => <div key={i} className={`tpsheet ${paper} ${t.landscape ? "land" : ""} ${t.id === "certificate" ? "cert" : ""}`}>{s}</div>)}</div>
    </div>
  );
}
