"use client";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import type { LessonIdx } from "../lib/lessonIndex";
import { searchLessons } from "../lib/lessonSearch";

const PAGES = [
  { label: "Curriculum", href: "/learning", hint: "All units and lessons" },
  { label: "Resources", href: "/resources", hint: "Worksheets, slides, flashcards, games" },
  { label: "Bundles", href: "/bundles", hint: "Whole units in one zip" },
  { label: "Templates", href: "/templates", hint: "Certificates, name tags, charts" },
  { label: "Play", href: "/play", hint: "Whole-class games" },
  { label: "Make a game", href: "/make", hint: "Type your own questions" },
  { label: "My collection", href: "/saved", hint: "Things you saved" },
  { label: "Help and printing", href: "/help", hint: "Printing, editing, licence" },
];
type Item = { key: string; label: string; hint: string; href: string; group: string };

export function CommandBar({ index }: { index: LessonIdx[] }) {
  const router = useRouter();
  const dlg = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [at, setAt] = useState(0);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      const typing = !!el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.tagName === "SELECT" || el.isContentEditable);
      if ((e.key === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !typing)) { e.preventDefault(); setOpen(true); }
    };
    const onOpen = () => setOpen(true);
    window.addEventListener("keydown", onKey); window.addEventListener("kc-open-command", onOpen);
    return () => { window.removeEventListener("keydown", onKey); window.removeEventListener("kc-open-command", onOpen); };
  }, []);
  useEffect(() => {
    const d = dlg.current; if (!d) return;
    if (open && !d.open) { d.showModal(); setQ(""); setAt(0); }
    if (!open && d.open) d.close();
  }, [open]);

  const items: Item[] = useMemo(() => {
    const out: Item[] = [];
    const ls = q ? searchLessons(index, q, 5) : index.slice(0, 4);
    ls.forEach((l) => out.push({ key: l.id, label: l.title, hint: `${l.unit} · ${l.minutes} min`, href: l.href, group: q ? "Lessons" : "Start here" }));
    const p = PAGES.filter((x) => !q || `${x.label} ${x.hint}`.toLowerCase().includes(q.toLowerCase()));
    p.slice(0, q ? 4 : 8).forEach((x) => out.push({ key: x.href, label: x.label, hint: x.hint, href: x.href, group: "Go to" }));
    if (q) out.push({ key: "all", label: `Search every resource for “${q}”`, hint: "Worksheets, slides, games and more", href: `/resources?q=${encodeURIComponent(q)}`, group: "Search" });
    return out;
  }, [q, index]);

  const pick = (it?: Item) => { if (!it) return; setOpen(false); router.push(it.href); };
  const groups = items.reduce<Record<string, Item[]>>((m, it) => ((m[it.group] ??= []).push(it), m), {});
  let n = -1;
  return (
    <dialog ref={dlg} className="cmd" aria-label="Search KayClass" onClose={() => setOpen(false)} onClick={(e) => { if (e.target === dlg.current) setOpen(false); }}>
      <div className="cmdbox">
        <div className="cmdin"><span aria-hidden>✦</span>
          <input autoFocus role="combobox" aria-expanded="true" aria-controls="cmd-list" aria-activedescendant={items[at] ? `cmd-${at}` : undefined} value={q} placeholder="Search lessons, or ask for “in and on” or “colours”" onChange={(e) => { setQ(e.target.value); setAt(0); }}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") { e.preventDefault(); setAt((a) => Math.min(a + 1, items.length - 1)); }
              else if (e.key === "ArrowUp") { e.preventDefault(); setAt((a) => Math.max(a - 1, 0)); }
              else if (e.key === "Enter") { e.preventDefault(); pick(items[at]); }
            }} />
          <kbd>Esc</kbd></div>
        <div id="cmd-list" role="listbox" className="cmdlist">
          {Object.entries(groups).map(([g, its]) => (
            <div key={g}><p className="cmdg">{g}</p>
              {its.map((it) => { n += 1; const i = n; return (
                <div key={it.key} id={`cmd-${i}`} role="option" aria-selected={i === at} className={`cmdi${i === at ? " on" : ""}`} onMouseEnter={() => setAt(i)} onClick={() => pick(it)}><strong>{it.label}</strong><span>{it.hint}</span></div>
              ); })}
            </div>
          ))}
        </div>
      </div>
    </dialog>
  );
}

export function CommandButton() {
  return <button type="button" className="cmdbtn" onClick={() => window.dispatchEvent(new Event("kc-open-command"))} aria-label="Search KayClass (press /)"><span aria-hidden>✦</span> Search <kbd>/</kbd></button>;
}
