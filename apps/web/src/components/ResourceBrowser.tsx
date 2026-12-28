"use client";
/* eslint-disable @next/next/no-img-element -- small static thumbnails */
import { useEffect, useMemo, useRef, useState } from "react";
import { RESOURCE_TYPES, TYPE_LABEL, facetCounts, filtersFromParams, filtersToParams, searchResources, type Filters, type Resource, type ResourceType } from "@kayclass/content/catalog";
import Image from "next/image";
import Link from "next/link";
import { ResourceCard } from "./ResourceCard";
import { SaveButton } from "./SaveButton";

export function ResourceBrowser({ all, emptyArt, covers = {} }: { all: Resource[]; emptyArt?: React.ReactNode; covers?: Record<string, { key: string; word: string }[]> }) {
  const [f, setF] = useState<Filters>({});
  const [ready, setReady] = useState(false);
  const [view, setView] = useState<"lesson" | "files">("lesson");
  const [sort, setSort] = useState<"order" | "quick" | "az">("order");
  const [look, setLook] = useState<Resource | null>(null);
  const dlg = useRef<HTMLDialogElement>(null);
  useEffect(() => { const d = dlg.current; if (!d) return; if (look && !d.open) d.showModal(); if (!look && d.open) d.close(); }, [look]);
  useEffect(() => {
    const sync = () => setF(filtersFromParams(new URLSearchParams(window.location.search)));
    queueMicrotask(() => { sync(); setReady(true); });
    const onPop = sync;
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);
  const update = (patch: Partial<Filters>) => {
    const next = { ...f, ...patch };
    for (const k of Object.keys(next) as (keyof Filters)[]) if (next[k] === undefined || next[k] === "" || next[k] === false) delete next[k];
    setF(next);
    const qs = filtersToParams(next).toString();
    window.history.replaceState(null, "", qs ? `?${qs}` : window.location.pathname);
  };
  const results = useMemo(() => searchResources(all, f), [all, f]);
  const types = useMemo(() => facetCounts(all, f, "type"), [all, f]);
  const domains = useMemo(() => facetCounts(all, f, "skillDomain"), [all, f]);
  const active = Object.keys(f).length > 0;
  const base = ready ? results : all;
  const shown = useMemo(() => {
    if (sort === "quick") return [...base].sort((a, b) => a.durationMinutes - b.durationMinutes);
    if (sort === "az") return [...base].sort((a, b) => a.title.localeCompare(b.title));
    return base;
  }, [base, sort]);
  const groups = useMemo(() => {
    const m = new Map<string, Resource[]>();
    for (const r of shown) m.set(r.lessonId, [...(m.get(r.lessonId) ?? []), r]);
    return [...m.entries()];
  }, [shown]);
  const allDomains = useMemo(() => [...new Set(all.flatMap((r) => r.skills.map((s) => s.domain)))].sort(), [all]);

  return (
    <div className="browser">
      <form role="search" className="filters" onSubmit={(e) => e.preventDefault()} aria-label="Search and filter resources">
        <div className="f wide"><label htmlFor="q">Search</label>
        <input id="q" type="search" value={f.query ?? ""} placeholder="e.g. cat, phonics, colours" onChange={(e) => update({ query: e.target.value })} /></div>
        <div className="f"><label htmlFor="type">Type</label>
        <select id="type" value={f.type ?? ""} onChange={(e) => update({ type: (e.target.value || undefined) as ResourceType | undefined })}>
          <option value="">All types</option>
          {RESOURCE_TYPES.map((t) => <option key={t} value={t}>{TYPE_LABEL[t]} ({types[t] ?? 0})</option>)}
        </select></div>
        <div className="f"><label htmlFor="skill">Skill area</label>
        <select id="skill" value={f.skillDomain ?? ""} onChange={(e) => update({ skillDomain: e.target.value || undefined })}>
          <option value="">All skills</option>
          {allDomains.map((d) => <option key={d} value={d}>{d} ({domains[d] ?? 0})</option>)}
        </select></div>
        <fieldset><legend>Must be</legend>
          {([["printable", "Printable"], ["editable", "Editable"], ["offline", "Works offline"]] as const).map(([k, label]) => (
            <label key={k} className="check"><input type="checkbox" checked={!!f[k]} onChange={(e) => update({ [k]: e.target.checked || undefined })} /> {label}</label>
          ))}
        </fieldset>
        <div className="f"><label htmlFor="mins">Lesson length</label>
        <select id="mins" value={f.maxMinutes ?? ""} onChange={(e) => update({ maxMinutes: e.target.value ? Number(e.target.value) : undefined })}>
          <option value="">Any</option><option value="30">30 minutes or less</option><option value="45">45 minutes or less</option>
        </select></div>
        <button type="button" className="btn ghost small" disabled={!active} onClick={() => { setF({}); window.history.replaceState(null, "", window.location.pathname); }}>Clear all filters</button>
      </form>
      <div>
        <div className="typechips" role="group" aria-label="Filter by type">
          <button type="button" aria-pressed={!f.type} onClick={() => update({ type: undefined })}>All</button>
          {RESOURCE_TYPES.filter((t) => (types[t] ?? 0) > 0 || f.type === t).map((t) => (
            <button key={t} type="button" aria-pressed={f.type === t} onClick={() => update({ type: f.type === t ? undefined : t })}>{TYPE_LABEL[t]} <span>{types[t] ?? 0}</span></button>
          ))}
        </div>
        <div className="sortrow"><label htmlFor="sort">Sort by</label>
          <select id="sort" value={sort} onChange={(e) => setSort(e.target.value as typeof sort)}><option value="order">Lesson order</option><option value="quick">Quickest first</option><option value="az">A to Z</option></select></div>
        <div className="viewtoggle" role="group" aria-label="Group resources"><button type="button" aria-pressed={view === "lesson"} onClick={() => setView("lesson")}>By lesson</button><button type="button" aria-pressed={view === "files"} onClick={() => setView("files")}>All files</button></div>
        <p role="status" aria-live="polite" data-testid="result-count"><strong>{ready ? results.length : all.length}</strong> of {all.length} resources{active ? " match" : ""}</p>
        {ready && results.length === 0 ? (
          <div className="empty" data-testid="empty">{emptyArt}<h2>Nothing matches that yet</h2><p>Try fewer filters, or a simpler word like “cat” or “phonics”. We only list what we have actually built.</p><button className="btn" onClick={() => { setF({}); window.history.replaceState(null, "", window.location.pathname); }}>Clear all filters</button></div>
        ) : (
          view === "files" ? <div className="grid">{shown.map((r) => <ResourceCard key={r.id} r={r} />)}</div> : (
            <div className="sets" data-testid="sets">{groups.map(([lid, rs]) => (
              <section key={lid} className="set" aria-label={rs[0].title.split(": ")[0]}>
                <header className="sethead">
                  <div className="setpics" aria-hidden="true">{(covers[lid] ?? []).map((c) => <img key={c.key} src={`/art/lib/${c.key}.webp`} alt="" width={64} height={64} />)}</div>
                  <div className="settext"><p className="eyebrow">Lesson set, Grade {rs[0].grade}</p><h2><Link href={`/learning/${rs[0].unitId.replace(/\./g, "-")}/${lid.replace(/\./g, "-")}`}>{rs[0].title.split(": ")[0]}</Link></h2>
                    <p className="setmeta">{rs.length} files{rs.some((r) => r.free) ? " · Free" : ""} · About {rs[0].durationMinutes} min</p></div>
                  <Link className="btn small" href={`/learning/${rs[0].unitId.replace(/\./g, "-")}/${lid.replace(/\./g, "-")}`}>Open the whole lesson</Link>
                </header>
                <ul>{rs.map((r) => (
                  <li key={r.id} className="withsave" data-type={r.type}><SaveButton id={r.id} title={r.title} /><button type="button" className="lookbtn" onClick={() => setLook(r)} aria-label={`Quick look: ${r.title}`}>Quick look</button><Link href={`/resources/${r.id}`}><span className="mini"><Image src={r.preview} alt="" width={794} height={r.type === "game" || r.type === "slides" ? 447 : 1123} unoptimized /></span><span className="t">{TYPE_LABEL[r.type]}</span><span className="m">{r.editable ? "Editable" : r.offline ? "Offline" : "Print"}</span></Link></li>
                ))}</ul>
              </section>
            ))}</div>
          )
        )}
      </div>
      <dialog ref={dlg} className="lookdlg" onClose={() => setLook(null)} onClick={(e) => { if (e.target === dlg.current) setLook(null); }} aria-label="Quick look">
        {look && (
          <div className="lookbody">
            <img src={look.preview} alt={look.previewAlt} width={794} height={look.type === "game" || look.type === "slides" ? 447 : 1123} />
            <div className="lookinfo">
              <p className="eyebrow">{TYPE_LABEL[look.type]}</p>
              <h2>{look.title}</h2>
              <p>{look.description}</p>
              <p className="meta"><span>About {look.durationMinutes} min</span>{look.printing ? <span>{look.printing.pages} page{look.printing.pages === 1 ? "" : "s"}</span> : null}{look.free ? <span>Free</span> : null}</p>
              <div className="actions"><Link className="btn" href={`/resources/${look.id}`}>Open and download</Link>{look.type === "worksheet" && <Link className="btn ghost" href={`/edit/${look.lessonId.replace(/\./g, "-")}`}>Edit before printing</Link>}<SaveButton id={look.id} title={look.title} /><button type="button" className="btn ghost" onClick={() => setLook(null)}>Close</button></div>
            </div>
          </div>
        )}
      </dialog>
    </div>
  );
}
