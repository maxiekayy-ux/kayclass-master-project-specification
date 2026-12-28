import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { TEMPLATES } from "../../lib/templates";

export const metadata: Metadata = { title: "Classroom templates", description: "Free printable certificates, name tags, reward charts, labels, letters home, class jobs, rules posters, timetables and birthday charts. Edit in your browser, then print or save as PDF." };

export default function Templates() {
  return (
    <section className="band theme-studio"><div className="wrap stack">
      <h1>Classroom templates</h1>
      <p className="lead">The everyday printables every classroom needs. Type your own words, pick a colour, print. Nothing is uploaded.</p>
      <ul className="tgrid">
        {TEMPLATES.map((t) => (
          <li key={t.id} className="tcard">
            <Link href={`/templates/${t.id}`} className="tthumb" aria-label={`Open the ${t.title.toLowerCase()} maker`}>
              <Image src={`/templates/thumb-${t.id}.webp`} alt={`Preview of the ${t.title.toLowerCase()} template`} width={760} height={t.landscape ? 538 : 1075} unoptimized />
            </Link>
            <div className="tbody"><h2>{t.title}</h2><p>{t.blurb}</p>
              <Link className="btn" href={`/templates/${t.id}`}>Make {t.title.toLowerCase()}</Link></div>
          </li>
        ))}
      </ul>
    </div></section>
  );
}
