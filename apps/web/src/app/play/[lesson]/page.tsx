import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { lessonById, lessons } from "@kayclass/content";
import { resourcesForLesson, slug, unslug } from "../../../lib/data";

export const dynamicParams = false;
export const generateStaticParams = () => lessons.map((l) => ({ lesson: slug(l.id) }));
export async function generateMetadata({ params }: { params: Promise<{ lesson: string }> }): Promise<Metadata> {
  const l = lessonById(unslug((await params).lesson));
  return l ? { title: `Play: ${l.title}` } : {};
}

export default async function PlayLesson({ params }: { params: Promise<{ lesson: string }> }) {
  const l = lessonById(unslug((await params).lesson));
  if (!l) notFound();
  const game = resourcesForLesson(l.id).find((r) => r.type === "game");
  if (!game) notFound();
  const file = game.files.find((f) => f.spelling !== "en-US") ?? game.files[0];
  const us = game.files.find((f) => f.spelling === "en-US");
  return (
    <section className="band"><div className="wrap stack">
      <nav aria-label="Breadcrumb"><Link href="/play">Play</Link> / {l.title}</nav>
      <h1>{l.title}</h1>
      <iframe className="gameframe tall" title={`Game: ${l.title}`} src={file.path} sandbox="allow-scripts" />
      <p className="meta">Press the full-screen button inside the game for the projector. Keys 1–4 choose answers.</p>
      <div className="btnrow"><a className="btn" href={file.path} download>Download for offline use</a>{us && <a className="btn ghost" href={us.path} download>US spelling version</a>}</div>
    </div></section>
  );
}
