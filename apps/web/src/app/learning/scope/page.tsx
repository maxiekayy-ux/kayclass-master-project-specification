import type { Metadata } from "next";
import Link from "next/link";
import { curriculum, lessonsInUnit, skillIndex, units } from "@kayclass/content";
import { slug } from "../../../lib/data";

export const metadata: Metadata = { title: "Scope and sequence", description: "Every unit and lesson in KayClass English at a glance: sounds, words, sentence patterns and what each lesson builds on." };

export default function Scope() {
  return (
    <section className="band"><div className="wrap stack">
      <nav aria-label="Breadcrumb"><Link href="/learning">Curriculum</Link> / Scope and sequence</nav>
      <div><h1>Scope and sequence</h1>
        <p className="lead">{curriculum.title}, Grade 1: what is taught, in what order, and what each lesson builds on. This table is generated from the lessons themselves, so it cannot disagree with them.</p>
        <p className="banner" role="note">Only the units listed here exist. Both are pilot drafts that no teacher has reviewed yet, and neither is aligned to an official standard.</p></div>
      {units.map((u) => (
        <div key={u.id}>
          <h2>Unit {u.sequence}: <Link href={`/learning/${slug(u.id)}`}>{u.title}</Link></h2>
          <div className="tablewrap"><table className="scope">
            <caption className="sr-only">Lessons in unit {u.sequence}</caption>
            <thead><tr><th scope="col">Lesson</th><th scope="col">New sounds and patterns</th><th scope="col">Words</th><th scope="col">Sentence</th><th scope="col">Builds on</th></tr></thead>
            <tbody>{lessonsInUnit(u.id).map((l, i) => (
              <tr key={l.id}>
                <th scope="row"><Link href={`/learning/${slug(u.id)}/${slug(l.id)}`}>{i + 1}. {l.title}</Link></th>
                <td>{l.skillsTaught.map((s) => skillIndex.get(s)?.name).filter(Boolean).join("; ")}</td>
                <td>{l.vocabulary.map((v) => v.word).join(", ")}</td>
                <td>{l.reading.sentences[0]}</td>
                <td>{l.prerequisiteSkillIds.map((s) => skillIndex.get(s)?.name).filter(Boolean).join("; ")}</td>
              </tr>))}</tbody>
          </table></div>
        </div>
      ))}
      <p style={{ color: "var(--color-ink-muted)" }}>We don’t list units we haven’t built.</p>
    </div></section>
  );
}
