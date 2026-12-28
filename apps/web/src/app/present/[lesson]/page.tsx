import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { lessonById, lessons } from "@kayclass/content";
import { Presenter } from "../../../components/Presenter";
import { slug, unslug } from "../../../lib/data";

export const dynamicParams = false;
export const generateStaticParams = () => lessons.map((l) => ({ lesson: slug(l.id) }));

export async function generateMetadata({ params }: { params: Promise<{ lesson: string }> }): Promise<Metadata> {
  const l = lessonById(unslug((await params).lesson));
  return l ? { title: `Present: ${l.title}`, robots: { index: false } } : {};
}

export default async function Present({ params }: { params: Promise<{ lesson: string }> }) {
  const l = lessonById(unslug((await params).lesson));
  if (!l) notFound();
  return <Presenter lessonId={l.id} title={l.title} back={`/learning/${slug(l.unitId)}/${slug(l.id)}`} />;
}
