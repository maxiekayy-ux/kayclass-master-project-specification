import { Illustration } from "../../components/Illustration";
import type { Metadata } from "next";
import Link from "next/link";
import { lessons, units } from "@kayclass/content";
const unitNo = (id: string) => { const u = units.find((x) => x.lessonIds.includes(id)); return u ? u.lessonIds.indexOf(id) + 1 : 0; };
import { slug } from "../../lib/data";

export const metadata: Metadata = { title: "Play", description: "Classroom games that run on one screen, with teams, and fully offline." };

export default function Play() {
  return (
    <section className="band theme-arcade"><div className="wrap stack">
      <div className="pagehead"><div><h1>Games for the whole class</h1><p className="lead">One screen, one teacher, up to four teams. No child accounts, no tracking, and every game can be downloaded as a single file that works with the internet off.</p></div><Illustration slot="spot-play" className="spot" /></div>
      <div className="grid">{lessons.map((l) => (
        <article key={l.id} className="card"><div className="body"><span className="tag">Unit {l.unitId.slice(4,5)}, lesson {unitNo(l.id)}</span><h2 style={{ fontSize: "1.3rem", margin: 0 }}><Link href={`/play/${slug(l.id)}`}>{l.title}</Link></h2><p>{l.description}</p><div className="meta" style={{ marginTop: "auto" }}>{l.vocabulary.slice(0, 4).map((v) => <span key={v.id} className="tag">{v.word}</span>)}</div></div></article>
      ))}</div>
    </div></section>
  );
}
