import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isReviewed, lessonById, lessons, reviewLabel, skillIndex, stamp, units } from "@kayclass/content";
import { TYPE_LABEL } from "@kayclass/content/catalog";
import { Art } from "../../../../components/Art";
import { ReviewBanner } from "../../../../components/ReviewBanner";
import { SaveLessonButton } from "../../../../components/SaveLessonButton";
import { LessonPack } from "../../../../components/LessonPack";
import type { PackFile } from "../../../../lib/pack";
import { formatKb, resourcesForLesson, slug, unslug } from "../../../../lib/data";
import gameManifest from "../../../../generated/game-worksheets.json";
import answerKeys from "../../../../generated/game-answer-keys.json";
import handManifest from "../../../../generated/handwriting.json";

export const dynamicParams = false;
export const generateStaticParams = () => lessons.map((l) => ({ unit: slug(l.unitId), lesson: slug(l.id) }));

export async function generateMetadata({ params }: { params: Promise<{ lesson: string }> }): Promise<Metadata> {
  const l = lessonById(unslug((await params).lesson));
  return l ? { title: l.title, description: l.description } : {};
}

export default async function LessonPage({ params }: { params: Promise<{ unit: string; lesson: string }> }) {
  const { lesson: ls } = await params;
  const l = lessonById(unslug(ls));
  if (!l) notFound();
  const unit = units.find((u) => u.id === l.unitId)!;
  const res = resourcesForLesson(l.id);
  const idx = unit.lessonIds.indexOf(l.id);
  const prev = idx > 0 ? lessonById(unit.lessonIds[idx - 1]) : undefined;
  const next = idx < unit.lessonIds.length - 1 ? lessonById(unit.lessonIds[idx + 1]) : undefined;
  const game = res.find((r) => r.type === "game");
  // Premium extras built from the same lesson: its game worksheet and its handwriting page (see /bundles)
  const gameWs = (gameManifest as Record<string, { label: string; file: string }[]>)[String(unit.sequence)]?.find((f) => f.file.includes(`-L${l.sequence}-`));
  const keyWs = (answerKeys as Record<string, string>)[String(unit.sequence)];
  const handWs = handManifest.find((h) => h.unit === unit.sequence);
  const total = l.teacher.steps.reduce((n, s) => n + s.minutes, 0);
  const printList = res.filter((r) => ["worksheet", "flashcards", "reading", "assessment"].includes(r.type)).map((r) => ({ id: r.id, label: TYPE_LABEL[r.type], pages: r.printing?.pages ?? 0 }));
  return (
    <section className="band"><div className="wrap stack">
      <nav aria-label="Breadcrumb"><Link href="/learning">Curriculum</Link> / <Link href={`/learning/${slug(unit.id)}`}>{unit.title}</Link> / Lesson {unit.lessonIds.indexOf(l.id) + 1}</nav>
      <header className="lhero">
        <div className="lhero-text">
          <p className="lhero-eyebrow">Lesson {idx + 1} of {unit.lessonIds.length} · {l.durationMinutes} minutes · ages {l.ageRange[0]} to {l.ageRange[1]}</p>
          <h1>{l.title}</h1>
          <p className="lhero-lead">{l.description}</p>
          <div className="lhero-words">{l.vocabulary.map((v) => <figure key={v.id}><Art name={v.image} size={76} /><figcaption>{v.word}</figcaption></figure>)}</div>
          <div className="lhero-cta">
            <a className="btn sun" href="#pack">Download everything</a>
            <Link className="btn lt" href={`/present/${slug(l.id)}`}>Teach from your browser</Link>
            <Link className="btn lt" href={`/play/${slug(l.id)}`}>Play the game</Link>
          </div>
        </div>
        <div className="lhero-shot" aria-hidden="true">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`/previews/${l.id}-worksheet.jpg`} alt="" width={794} height={1123} />
        </div>
      </header>
      <ReviewBanner label={reviewLabel(l)} reviewed={isReviewed(l)} />
      <nav className="jump" aria-label="On this page"><a href="#before">Before you teach</a><a href="#pack">Download</a><a href="#plan">Lesson plan</a><a href="#skills">Skills</a></nav>

      <section id="before" className="before" aria-labelledby="before-h">
        <h2 id="before-h">Before you teach</h2>
        <div className="beforegrid">
          <div>
            <h3>Gather</h3>
            <ul className="checklist">{l.teacher.materials.map((m) => <li key={m}><label><input type="checkbox" /> <span>{m}</span></label></li>)}</ul>
          </div>
          <div>
            <h3>Print</h3>
            <ul className="checklist">{printList.map((x) => <li key={x.id}><label><input type="checkbox" /> <span><strong>{x.label}</strong>{x.pages ? `, ${x.pages} page${x.pages === 1 ? "" : "s"}` : ""}</span></label></li>)}</ul>
            <p className="meta">Print at 100% (actual size). Worksheets come in three levels.</p>
          </div>
          <div>
            <h3>Save</h3>
            <p className="meta">Keep this lesson to download later with other things you saved.</p>
            <SaveLessonButton ids={res.map((r) => r.id)} />
          </div>
        </div>
      </section>

      <div className="two">
        <div className="stack">
          <h2>What am I teaching today?</h2>
          <ul>{l.objectives.map((o) => <li key={o.id}><strong>{o.studentText}</strong><br /><span style={{ color: "var(--color-ink-muted)" }}>{o.text}</span></li>)}</ul>
          <h3>Key words</h3>
          <div className="vocab">{l.vocabulary.map((v) => <figure key={v.id}><Art name={v.image} /><figcaption>{v.word}</figcaption></figure>)}</div>
          <h3>Reading</h3>
          <p className="story"><strong>{l.reading.title}</strong><br />{l.reading.sentences.join(" ")}</p>
          <p className="meta"><span>Sight words: {l.reading.sightWords.join(", ")}</span></p>
        </div>
        <div className="stack">
          <h2>Start teaching</h2>
          <p><Link className="btn sun" href={`/present/${slug(l.id)}`}>Teach from your browser</Link> <Link className="btn ghost" href={`/edit/${slug(l.id)}`}>Edit the worksheet</Link></p>
          <p className="meta">Present the slides full screen on any computer, with speaker notes and a lesson timer. No PowerPoint needed.</p>
          {game && (<>
            <iframe className="gameframe tall" title={`Game: ${l.title}`} src={`${game.files[0].path}`} loading="lazy" sandbox="allow-scripts" />
            <p><Link className="btn small" href={`/play/${slug(l.id)}`}>Full-screen for the projector</Link></p>
          </>)}
          <div id="pack"><LessonPack title={l.title} stamp={stamp(l)} review={reviewLabel(l)} files={res.flatMap((r): PackFile[] => r.files.map((f) => ({ type: r.type, path: f.path, format: f.format, paper: f.paper, ink: f.ink, spelling: f.spelling, sizeKb: f.sizeKb })))} /></div>
          <h3>Downloads, one by one</h3>
          {(gameWs || handWs) && (
            <div className="dlgroup"><h4>Extra practice</h4>
              <ul className="files">
                {gameWs && <li><span><strong>Game worksheet</strong><br /><span className="meta">One page, A4. A different kind of activity from the main worksheet.</span></span><a className="btn ghost small" href={`/premium/${gameWs.file}`} download>Download</a></li>}
                {gameWs && keyWs && <li><span><strong>Game worksheet answers</strong><br /><span className="meta">For the teacher: one page for the whole unit, showing the word search, maze and other answers.</span></span><a className="btn ghost small" href={`/premium/${keyWs}`} target="_blank" rel="noopener">Open</a></li>}
                {handWs && <li><span><strong>Handwriting page</strong><br /><span className="meta">Page {idx + 1} of the Unit {unit.sequence} handwriting PDF. Trace each word, then write it.</span></span><a className="btn ghost small" href={`/premium/${handWs.file}#page=${idx + 1}`} target="_blank" rel="noopener">Open</a></li>}
              </ul>
              <p className="meta">More like these are in <Link href="/bundles">the packs</Link>.</p>
            </div>
          )}
          {([["Print", ["worksheet", "flashcards", "reading", "assessment", "answer-key"]], ["Present", ["slides"]], ["Play", ["game"]]] as const).map(([group, types]) => {
            const rs = res.filter((r) => (types as readonly string[]).includes(r.type));
            return rs.length === 0 ? null : (
              <div key={group} className="dlgroup"><h4>{group}</h4>
                <ul className="files">{rs.map((r) => (
                  <li key={r.id}><span><strong>{TYPE_LABEL[r.type]}</strong><br /><span className="meta">{r.type === "game" ? `One file, ${formatKb(r.files[0].sizeKb)}, works offline` : r.printing ? "A4 and US Letter, colour or low-ink" : "Editable PowerPoint"}</span></span>
                    <Link className="btn ghost small" href={`/resources/${r.id}`}>Download</Link></li>
                ))}</ul>
              </div>
            );
          })}
        </div>
      </div>

      <h2 id="plan">Lesson plan ({total} minutes)</h2>
      <div className="timeline" role="img" aria-label={`Timeline: ${l.teacher.steps.map((st) => `${st.phase} ${st.minutes} minutes`).join(", ")}`}>
        {l.teacher.steps.map((st, i) => <span key={i} className={`ph ph-${st.phase}`} style={{ flexGrow: st.minutes }}><b>{st.phase}</b> {st.minutes}</span>)}
      </div>
      <ol className="steps">{l.teacher.steps.map((s, i) => <li key={i}><strong style={{ textTransform: "capitalize" }}>{s.phase}</strong><span className="when">{s.minutes} min{s.uses.length ? `, with the ${s.uses.join(" and ")}` : ""}</span><br />{s.instruction}</li>)}</ol>
      <div className="two">
        <div><h3>Materials</h3><ul>{l.teacher.materials.map((m) => <li key={m}>{m}</li>)}</ul></div>
        <div><h3>Common misconceptions</h3><ul>{l.teacher.misconceptions.map((m) => <li key={m.issue}><strong>{m.issue}</strong> {m.response}</li>)}</ul></div>
      </div>
      <div className="two">
        <div><h3>Assessment criteria</h3><ul>{l.teacher.assessmentCriteria.map((c) => <li key={c}>{c}</li>)}</ul></div>
        <div id="skills"><h3>Skills taught</h3><ul className="pill-list">{l.skillsTaught.map((s) => <li key={s} className="tag">{skillIndex.get(s)?.name}</li>)}</ul>
          {l.prerequisiteSkillIds.length > 0 && <><h3 style={{ marginTop: 16 }}>Builds on</h3><ul className="pill-list">{l.prerequisiteSkillIds.map((s) => <li key={s} className="tag">{skillIndex.get(s)?.name}</li>)}</ul></>}</div>
      </div>
      <details><summary><strong>Version, provenance and licence</strong></summary>
        <table className="meta-t"><tbody>
          <tr><th>Content version</th><td>{stamp(l)}</td></tr>
          <tr><th>Review status</th><td>{reviewLabel(l)} ({l.editorial.signoffs.length} human sign-offs)</td></tr>
          <tr><th>Created by</th><td>{l.provenance.creator}, {l.provenance.createdOn}</td></tr>
          <tr><th>Source</th><td>{l.provenance.source}</td></tr>
          <tr><th>AI involvement</th><td>{l.provenance.aiGenerated}</td></tr>
          <tr><th>Licence</th><td>{l.provenance.license}</td></tr>
          <tr><th>Changes</th><td>{l.changelog.map((c) => `${c.version} (${c.date}): ${c.summary}`).join("; ")}</td></tr>
        </tbody></table>
      </details>
      <nav aria-label="Lesson navigation" className="lessonpager">
        {prev ? <Link className="pg" href={`/learning/${slug(unit.id)}/${slug(prev.id)}`}><span className="pgart" aria-hidden>{prev.vocabulary.slice(0, 2).map((v) => <Art key={v.id} name={v.image} size={44} />)}</span><span><small>Previous lesson</small><strong>{prev.title}</strong></span></Link> : <span />}
        {next ? <Link className="pg next" href={`/learning/${slug(unit.id)}/${slug(next.id)}`}><span><small>Next lesson</small><strong>{next.title}</strong></span><span className="pgart" aria-hidden>{next.vocabulary.slice(0, 2).map((v) => <Art key={v.id} name={v.image} size={44} />)}</span></Link> : <Link className="pg next" href={`/learning/${slug(unit.id)}`}><span><small>You finished the unit</small><strong>Back to {unit.title}</strong></span></Link>}
      </nav>
    </div></section>
  );
}
