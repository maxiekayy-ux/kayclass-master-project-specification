import { Illustration } from "../../components/Illustration";
import type { Metadata } from "next";
import Link from "next/link";
import { curriculum, units, lessonsInUnit } from "@kayclass/content";
import { Art } from "../../components/Art";
import { slug } from "../../lib/data";

const UCOL = ["#6B3FEA", "#E8453C", "#1F74E0", "#0E8F7E", "#D6338F", "#C77D00", "#2E8B3E"]; // one colour per unit, shared with the home page key, worksheets and pack covers

export const metadata: Metadata = { title: "Curriculum", description: "KayClass English: a structured primary English and phonics curriculum." };

export default function Learning() {
  return (
    <section className="band theme-learn"><div className="wrap stack">
      <div className="pagehead"><div><h1>{curriculum.title}</h1><p className="lead">{curriculum.description} Grade 1 is where we begin, and we are building it properly before adding anything else.</p></div><Illustration slot="spot-learning" className="spot" /></div>
      <p className="banner" role="note">KayClass is not aligned to any official standard yet. If we ever claim an alignment, it will be independently checked first.</p>
      <div className="unitgrid big">
        {units.map((u) => {
          const ls = lessonsInUnit(u.id);
          const words = [...new Map(ls.flatMap((l) => l.vocabulary.slice(0, 2)).map((v) => [v.image, v])).values()].slice(0, 8);
          return (
            <article key={u.id} className="ucard" data-unit={u.sequence} style={{ ["--uc" as string]: UCOL[(u.sequence - 1) % UCOL.length] }}>
              <p className="eyebrow">Unit {u.sequence} · {ls.length} {ls.length === 1 ? "lesson" : "lessons"} · about {u.weeks} {u.weeks === 1 ? "week" : "weeks"}{u.free ? " · Free" : ""}</p>
              <h2><Link href={`/learning/${slug(u.id)}`}>{u.title}</Link></h2>
              <div className="wordstrip" aria-hidden>{words.map((v) => <span key={v.id}><Art name={v.image} size={56} /></span>)}</div>
              <p>{u.bigIdea}</p>
              <ol>
                {ls.map((l) => (
                  <li key={l.id}><Link href={`/learning/${slug(u.id)}/${slug(l.id)}`}><span>{l.title}</span></Link></li>
                ))}
              </ol>
              <p><Link className="btn small" href={`/learning/${slug(u.id)}`}>Open unit {u.sequence}</Link></p>
            </article>
          );
        })}
      </div>
      <p><Link className="btn ghost" href="/learning/scope">See the scope and sequence</Link></p>
      <p style={{ color: "var(--color-ink-muted)" }}>More units and grades will appear here when they exist. We don’t list units we haven’t built.</p>
    </div></section>
  );
}
