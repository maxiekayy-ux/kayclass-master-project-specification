"use client";
/* eslint-disable @next/next/no-img-element -- small static previews */
import Link from "next/link";
import { useState } from "react";
import { TYPE_LABEL, type Resource } from "@kayclass/content/catalog";
import { zipResources } from "../lib/zipper";
import { useSaved } from "../lib/saved";

export function SavedList({ all }: { all: Resource[] }) {
  const { ids, toggle, clear } = useSaved();
  const [msg, setMsg] = useState("");
  const items = ids.map((id) => all.find((r) => r.id === id)).filter((r): r is Resource => !!r);

  async function zipAll() {
    setMsg(`Collecting ${items.length} files…`);
    try {
      await zipResources(items, "kayclass-my-collection", { onProgress: (d, t) => setMsg(`Collected ${d} of ${t}…`) });
      setMsg(`Done. ${items.length} files in one zip.`);
    } catch (e) { setMsg(`Could not build the zip: ${(e as Error).message}. Check your connection and try again.`); }
  }

  if (items.length === 0) {
    return (
      <div className="empty" data-testid="saved-empty"><h2>Nothing saved yet</h2>
        <p>Press <strong>♡ Save</strong> on any resource and it appears here. Your collection stays on this device only.</p>
        <Link className="btn" href="/resources">Browse resources</Link></div>
    );
  }
  return (
    <div className="stack">
      <div className="actions">
        <button type="button" className="btn" onClick={zipAll}>Download all {items.length} as one zip</button>
        <button type="button" className="btn ghost" onClick={clear}>Clear collection</button>
      </div>
      <p role="status" aria-live="polite">{msg}</p>
      <ul className="savedgrid" data-testid="saved-list">
        {items.map((r) => (
          <li key={r.id}>
            <Link href={`/resources/${r.id}`} className="mini"><img src={r.preview} alt="" width={160} height={r.type === "game" || r.type === "slides" ? 90 : 226} /></Link>
            <div><strong>{r.title}</strong><span>{TYPE_LABEL[r.type]}</span></div>
            <button type="button" className="btn ghost small" onClick={() => toggle(r.id)}>Remove</button>
          </li>
        ))}
      </ul>
    </div>
  );
}
