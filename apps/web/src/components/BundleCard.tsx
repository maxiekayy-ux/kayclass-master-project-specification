"use client";
/* eslint-disable @next/next/no-img-element -- small static thumbnails */
import { useState } from "react";
import type { Resource } from "@kayclass/content/catalog";
import { TYPE_LABEL } from "@kayclass/content/catalog";
import { useSaved } from "../lib/saved";
import { zipResources } from "../lib/zipper";

export interface BundleView { id: string; title: string; blurb: string; covers: string[]; previews: string[]; items: Resource[]; count: number; mb: number; folders: boolean; badge?: string }

export function BundleCard({ b }: { b: BundleView }) {
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const { addMany } = useSaved();
  async function go() {
    setBusy(true); setMsg(`Collecting ${b.count} files…`);
    try {
      await zipResources(b.items, `kayclass-${b.id}`, { folders: b.folders, onProgress: (d, t) => setMsg(`Collected ${d} of ${t}…`) });
      setMsg(`Done. ${b.count} files in one zip.`);
    } catch (e) { setMsg(`Could not build the zip: ${(e as Error).message}. Check your connection and try again.`); }
    setBusy(false);
  }
  return (
    <article className={`bundle${b.badge ? " premium" : ""}`} data-testid="bundle">
      <div className="bundlepics" aria-hidden>
        {b.previews.slice(0, 3).map((p, i) => <img key={p} className={`bp bp${i}`} src={p} alt="" width={160} loading="lazy" />)}
      </div>
      <div className="bundlebody">
        {b.badge ? <span className="bbadge">{b.badge}</span> : null}
        <h2>{b.title}</h2>
        <p>{b.blurb}</p>
        <ul className="inside" aria-label="What is inside">{Object.entries(b.items.reduce<Record<string, number>>((m, r) => ({ ...m, [r.type]: (m[r.type] ?? 0) + 1 }), {})).map(([t, n]) => <li key={t}>{TYPE_LABEL[t as keyof typeof TYPE_LABEL]} × {n}</li>)}</ul>
        <p className="meta"><span>{b.count} files</span><span>About {b.mb < 1 ? "<1" : Math.round(b.mb)} MB</span><span>Free</span></p>
        <div className="actions">
          <button type="button" className="btn" disabled={busy} onClick={go}>{busy ? "Building zip…" : "Download the bundle"}</button>
          <button type="button" className="btn ghost" onClick={() => { addMany(b.items.map((r) => r.id)); setMsg(`Saved ${b.count} files to My collection.`); }}>Save to my collection</button>
        </div>
        <p role="status" aria-live="polite" className="meta">{msg}</p>
      </div>
    </article>
  );
}
