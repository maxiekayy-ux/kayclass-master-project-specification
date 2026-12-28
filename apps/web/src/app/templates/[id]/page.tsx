import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ART_KEYS, altText } from "@kayclass/art";
import { TemplateMaker } from "../../../components/TemplateMaker";
import { TEMPLATES, templateById } from "../../../lib/templates";

export const dynamicParams = false;
export const generateStaticParams = () => TEMPLATES.map((t) => ({ id: t.id }));

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const t = templateById((await params).id);
  return t ? { title: `${t.title} template`, description: t.blurb } : {};
}

export default async function TemplatePage({ params }: { params: Promise<{ id: string }> }) {
  const t = templateById((await params).id);
  if (!t) notFound();
  const library = ART_KEYS.filter((k) => k !== "swatch").map((k) => ({ key: k, alt: altText(k) }));
  return (
    <section className="band"><div className="wrap stack">
      <nav aria-label="Breadcrumb" className="noprint"><Link href="/templates">Templates</Link> / {t.title}</nav>
      <h1 className="noprint">{t.title}</h1>
      <TemplateMaker t={t} library={library} />
    </div></section>
  );
}
