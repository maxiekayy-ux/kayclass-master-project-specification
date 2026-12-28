import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ART_KEYS, altText, svg } from "@kayclass/art";
import { lessons, reviewLabel, stamp } from "@kayclass/content";
import { WorksheetEditor } from "../../../components/WorksheetEditor";
import { slug, unslug } from "../../../lib/data";
import { artKeys, docFromItems } from "../../../lib/worksheet";

export const dynamicParams = false;
export const generateStaticParams = () => lessons.map((l) => ({ lesson: slug(l.id) }));
const find = (s: string) => lessons.find((l) => l.id === unslug(s));

export async function generateMetadata({ params }: { params: Promise<{ lesson: string }> }): Promise<Metadata> {
  const l = find((await params).lesson);
  return l ? { title: `Edit the worksheet: ${l.title}`, description: "Change the wording, reorder or remove questions, add your own, then print or save as PDF. Nothing is uploaded." } : {};
}

export default async function EditPage({ params }: { params: Promise<{ lesson: string }> }) {
  const l = find((await params).lesson);
  if (!l) notFound();
  const items = l.practice;
  const art = Object.fromEntries(artKeys(items).map((k) => [k, { svg: svg(k).replace('role="img"', 'aria-hidden="true"'), alt: altText(k) }]));
  return (
    <section className="band"><div className="wrap stack">
      <nav aria-label="Breadcrumb" className="noprint"><Link href="/learning">Curriculum</Link> / <Link href={`/learning/${slug(l.unitId)}/${slug(l.id)}`}>{l.title}</Link> / Edit the worksheet</nav>
      <WorksheetEditor library={ART_KEYS.filter((k) => k !== "swatch").map((k) => ({ key: k, alt: altText(k) }))} storageKey={`kayclass.ws.${l.id}.${l.version}`} doc={docFromItems(l.title, items)} art={art} footer={`KayClass, ${stamp(l)}`} review={reviewLabel(l)} />
    </div></section>
  );
}
