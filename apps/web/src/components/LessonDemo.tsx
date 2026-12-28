"use client";
import Image from "next/image";
import Link from "next/link";
import { useId, useState } from "react";
import { TYPE_LABEL, type Resource } from "@kayclass/content/catalog";

const ORDER = ["slides", "worksheet", "game", "flashcards", "assessment"] as const;

/** One real lesson, every connected output. Everything shown is a real, downloadable generated file. */
export function LessonDemo({ items, lessonTitle, lessonHref }: { items: Resource[]; lessonTitle: string; lessonHref: string }) {
  const [active, setActive] = useState<(typeof ORDER)[number]>("slides");
  const id = useId();
  const tabs = ORDER.map((t) => items.find((r) => r.type === t)).filter((r): r is Resource => !!r);
  const cur = tabs.find((r) => r.type === active) ?? tabs[0];
  const keyNav = (e: React.KeyboardEvent, i: number) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    const n = (i + (e.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length;
    setActive(tabs[n].type as (typeof ORDER)[number]);
    document.getElementById(`${id}-tab-${tabs[n].type}`)?.focus();
  };
  return (
    <div className="demo">
      <div className="tabs" role="tablist" aria-label={`Materials for the lesson “${lessonTitle}”`}>
        {tabs.map((r, i) => (
          <button key={r.type} role="tab" id={`${id}-tab-${r.type}`} aria-selected={r.type === cur.type} aria-controls={`${id}-panel`} tabIndex={r.type === cur.type ? 0 : -1} onClick={() => setActive(r.type as (typeof ORDER)[number])} onKeyDown={(e) => keyNav(e, i)}>
            {TYPE_LABEL[r.type]}
          </button>
        ))}
      </div>
      <div className="panel" role="tabpanel" id={`${id}-panel`} aria-labelledby={`${id}-tab-${cur.type}`}>
        <div className="shot"><Image src={cur.preview} alt={cur.previewAlt} width={794} height={cur.type === "game" || cur.type === "slides" ? 447 : 1123} unoptimized /></div>
        <div className="stack">
          <h3>{TYPE_LABEL[cur.type]}</h3>
          <p>{cur.description}</p>
          <p className="meta">{cur.printable && <span className="tag">A4 and US Letter</span>}{cur.editable && <span className="tag">Editable</span>}{cur.offline && <span className="tag">Works offline</span>}<span className="tag free">Free</span></p>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <Link className="btn" href={`/resources/${cur.id}`}>Download</Link>
            {cur.type === "worksheet" && <Link className="btn ghost" href={`/edit/${cur.lessonId.replace(/\./g, "-")}`}>Edit before printing</Link>}
            {cur.type === "game" && <Link className="btn ghost" href={`/play/${cur.lessonId.replace(/\./g, "-")}`}>Play it now</Link>}
            <Link className="btn ghost" href={lessonHref}>See the lesson plan</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
