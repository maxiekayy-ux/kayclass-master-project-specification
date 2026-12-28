import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { TYPE_LABEL } from "@kayclass/content/catalog";
import { ReviewBanner } from "../../../components/ReviewBanner";
import { formatKb, resourceById, resources, slug } from "../../../lib/data";

export const dynamicParams = false;
export const generateStaticParams = () => resources.map((r) => ({ id: r.id }));

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const r = resourceById((await params).id);
  return r ? { title: r.title, description: r.description } : {};
}

export default async function ResourcePage({ params }: { params: Promise<{ id: string }> }) {
  const r = resourceById((await params).id);
  if (!r) notFound();
  return (
    <section className="band"><div className="wrap stack">
      <nav aria-label="Breadcrumb"><Link href="/resources">Resources</Link> / {TYPE_LABEL[r.type]}</nav>
      <div className="two">
        <div className="stack">
          <p className="eyebrow">{TYPE_LABEL[r.type]}, Grade {r.grade} {r.subject}</p>
          <h1>{r.title}</h1>
          <p className="lead">{r.description}</p>
          <ReviewBanner label={r.reviewStatus} reviewed={r.reviewed} />
          <div className="meta">{r.free && <span className="tag free">Free</span>}{r.editable && <span className="tag">Editable</span>}{r.offline && <span className="tag">Works offline</span>}{r.printable && <span className="tag">Printable</span>}<span className="tag">Ages {r.ageRange[0]}–{r.ageRange[1]}</span><span className="tag">{r.durationMinutes} min</span></div>
          {r.type === "worksheet" && <p className="editcall"><Link className="btn sun" href={`/edit/${r.lessonId.replace(/\./g, "-")}`}>Edit before printing</Link><span className="meta"> Change the wording, remove or reorder questions, add your class name, then print. Nothing is uploaded.</span></p>}
          <h2>Downloads</h2>
          <ul className="files">
            {r.files.map((f) => (
              <li key={f.path}><span><strong>{f.label}</strong><br /><span className="meta">{f.format.toUpperCase()}, {formatKb(f.sizeKb)}</span></span><a className="btn small" href={f.path} download>Download</a></li>
            ))}
          </ul>
          {r.printing && <p className="meta">{r.printing.pages} page{r.printing.pages > 1 ? "s" : ""}. Print at 100%, not “fit to page”. See <Link href="/help#print">printing help</Link>.</p>}
          <h2>What children will learn</h2>
          <ul>{r.objectives.map((o) => <li key={o}>{o}</li>)}</ul>
          {r.materials.length > 0 && <><h2>You will need</h2><ul>{r.materials.map((m) => <li key={m}>{m}</li>)}</ul></>}
          <h2>Good to know</h2>
          <ul>{r.limitations.map((m) => <li key={m}>{m}</li>)}</ul>
          <p><Link className="btn ghost" href={`/learning/${slug(r.unitId)}/${slug(r.lessonId)}`}>See the whole lesson</Link></p>
        </div>
        <div className="stack">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <div className="previewpanel"><img className="preview" src={r.preview} alt={r.previewAlt} /></div>
          <details><summary><strong>Version and licence</strong></summary>
            <table className="meta-t"><tbody>
              <tr><th>Version</th><td>{r.stamp}</td></tr>
              <tr><th>Licence</th><td>{r.licence}</td></tr>
              <tr><th>Changes</th><td>{r.changelog.map((c) => `${c.version} (${c.date}): ${c.summary}`).join("; ")}</td></tr>
            </tbody></table>
          </details>
        </div>
      </div>
    </div></section>
  );
}
