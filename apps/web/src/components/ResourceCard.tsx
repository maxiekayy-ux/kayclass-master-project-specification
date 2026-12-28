import Image from "next/image";
import Link from "next/link";
import { SaveButton } from "./SaveButton";
import { TYPE_LABEL, type Resource } from "@kayclass/content/catalog";

export function ResourceCard({ r }: { r: Resource }) {
  return (
    <article className="card" data-type={r.type}>
      <Link className="thumb" href={`/resources/${r.id}`} aria-hidden tabIndex={-1}>
        <Image src={r.preview} alt="" width={794} height={r.type === "game" || r.type === "slides" ? 447 : 1123} unoptimized />
      </Link>
      <div className="body">
        <div className="meta">
          <span className="tag">{TYPE_LABEL[r.type]}</span>
          {r.free ? <span className="tag free">Free</span> : <span className="tag">Premium</span>}
          {r.editable && <span className="tag">Editable</span>}
          {r.offline && <span className="tag">Works offline</span>}
        </div>
        <h3><Link href={`/resources/${r.id}`}>{r.title}</Link></h3>
        <SaveButton id={r.id} title={r.title} />
        <p style={{ fontSize: ".92rem", color: "var(--color-ink-muted)", margin: 0 }}>{r.description}</p>
        <div className="meta" style={{ marginTop: "auto", paddingTop: 8 }}>
          <span>Grade {r.grade}</span><span>Ages {r.ageRange[0]} to {r.ageRange[1]}</span><span>About {r.durationMinutes} min</span>
        </div>
      </div>
    </article>
  );
}
