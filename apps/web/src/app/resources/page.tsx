import { Illustration } from "../../components/Illustration";
import type { Metadata } from "next";
import { ResourceBrowser } from "../../components/ResourceBrowser";
import { lessons } from "@kayclass/content";
import { resources } from "../../lib/data";

export const metadata: Metadata = { title: "Resource library", description: "Search printable worksheets, editable slides, flashcards, assessments and offline games." };

export default function Resources() {
  const covers = Object.fromEntries(lessons.map((l) => [l.id, l.vocabulary.filter((v) => !v.image.includes(":")).slice(0, 4).map((v) => ({ key: v.image, word: v.word }))]));
  return (
    <section className="band theme-shop"><div className="wrap stack">
      <div className="pagehead"><div><h1>Find what you need for Monday</h1><p className="lead">Printables, slides and games for all seven free Grade 1 units. Pick a lesson and everything in it matches.</p></div><Illustration slot="spot-resources" className="spot" /></div>
      <ResourceBrowser covers={covers} all={resources} emptyArt={<Illustration slot="empty-search" className="spot wide" />} />
    </div></section>
  );
}
