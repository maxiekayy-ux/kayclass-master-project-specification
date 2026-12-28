import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { lessons, reviewLabel, stamp, validateAll } from "@kayclass/content";

export const metadata: Metadata = { title: "Content admin", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default function Admin() {
  // No authentication exists yet, so this page is off unless explicitly enabled and never in production.
  if (process.env.KAYCLASS_ADMIN !== "1" || process.env.NODE_ENV === "production") notFound();
  const problems = validateAll();
  return (
    <section className="band"><div className="wrap stack">
      <h1>Content status</h1>
      <p className="banner" role="alert">This page has no sign-in yet, so it only runs on a developer machine and is switched off on the live site.</p>
      <p data-testid="validation">Automated checks: <strong>{problems.length === 0 ? "all passing" : "failing"}</strong>{problems.length > 0 && ` (${problems.length} problems)`}</p>
      {problems.length > 0 && <ul>{problems.map((p, i) => <li key={i}>{p.lessonId} {p.where}: {p.message}</li>)}</ul>}
      <table className="meta-t"><thead><tr><th>Lesson</th><th>Version</th><th>Stage</th><th>Teacher sign-offs</th><th>Licence</th></tr></thead>
        <tbody>{lessons.map((l) => <tr key={l.id}><td>{l.title}</td><td>{stamp(l)}</td><td>{reviewLabel(l)}</td><td>{l.editorial.signoffs.length}</td><td>{l.provenance.license}</td></tr>)}</tbody></table>
    </div></section>
  );
}
