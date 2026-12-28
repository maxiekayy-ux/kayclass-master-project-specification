/* eslint-disable @next/next/no-img-element -- static, pre-sized preview images */
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { lessonsInUnit, units, skillIndex, reviewLabel, stamp } from "@kayclass/content";
import { ReviewBanner } from "../../../components/ReviewBanner";
import { UnitPack } from "../../../components/UnitPack";
import type { PackFile } from "../../../lib/pack";
import { resourcesForLesson, slug, unslug } from "../../../lib/data";

export const dynamicParams = false;
export const generateStaticParams = () => units.map((u) => ({ unit: slug(u.id) }));
const find = (s: string) => units.find((u) => u.id === unslug(s));

export async function generateMetadata({ params }: { params: Promise<{ unit: string }> }): Promise<Metadata> {
  const u = find((await params).unit);
  return u ? { title: u.title, description: u.summary } : {};
}

export default async function UnitPage({ params }: { params: Promise<{ unit: string }> }) {
  const unit = find((await params).unit);
  if (!unit) notFound();
  const lessons = lessonsInUnit(unit.id);
  const total = lessons.reduce((n, l) => n + l.durationMinutes, 0);
  const skills = [...new Set(lessons.flatMap((l) => l.skillsTaught))].map((id) => skillIndex.get(id)!);
  return (
    <section className="band"><div className="wrap stack">
      <nav aria-label="Breadcrumb"><Link href="/learning">Curriculum</Link> / {unit.title}</nav>
      <div><p className="eyebrow">Grade 1 English, Unit {unit.sequence}</p><h1>{unit.title}</h1><p className="lead">{unit.summary}</p></div>
      <ReviewBanner label={reviewLabel(lessons[0])} reviewed={false} />
      <div className="meta"><span className="tag free">Free unit</span><span className="tag">{lessons.length} lessons</span><span className="tag">{total} teaching minutes</span><span className="tag">Ages 6–7</span><span className="tag">Pre-A1 to A1</span></div>
      <p><strong>Big idea:</strong> {unit.bigIdea}</p>
      <UnitPack unitTitle={unit.title} lessons={lessons.map((l, i) => ({ n: i + 1, title: l.title, stamp: stamp(l), review: reviewLabel(l), files: resourcesForLesson(l.id).flatMap((r): PackFile[] => r.files.map((f) => ({ type: r.type, path: f.path, format: f.format, paper: f.paper, ink: f.ink, spelling: f.spelling, sizeKb: f.sizeKb }))) }))} />
      <h2>What is inside</h2>
      <ul className="previews" aria-label="Worksheet previews">{lessons.map((l, i) => (
        <li key={l.id}><Link href={`/learning/${slug(unit.id)}/${slug(l.id)}`}><img src={`/previews/${l.id}-worksheet.jpg`} alt={`Worksheet for lesson ${i + 1}, ${l.title}`} loading="lazy" width={300} height={424} /><span>Lesson {i + 1}: {l.title}</span></Link></li>
      ))}</ul>
      <h2>Lessons, in teaching order</h2>
      <ol className="grid" style={{ listStyle: "none", padding: 0 }}>
        {lessons.map((l) => (
          <li key={l.id} className="card"><div className="body">
            <div className="meta"><span className="tag">Lesson {unit.lessonIds.indexOf(l.id) + 1}</span><span>{l.durationMinutes} min</span></div>
            <h3><Link href={`/learning/${slug(unit.id)}/${slug(l.id)}`}>{l.title}</Link></h3>
            <p style={{ margin: 0, fontSize: ".95rem" }}>{l.description}</p>
            <ul style={{ margin: 0, paddingLeft: "1.1em", fontSize: ".92rem" }}>{l.objectives.map((o) => <li key={o.id}>{o.studentText}</li>)}</ul>
            <div className="meta" style={{ marginTop: "auto", paddingTop: 8 }}>Worksheet, slides, flashcards, class game and quick check</div>
          </div></li>
        ))}
      </ol>
      <h2>Skills this unit teaches</h2>
      <ul className="pill-list">{skills.map((s) => <li key={s.id} className="tag" title={s.domain}>{s.name}</li>)}</ul>
    </div></section>
  );
}
