import Image from "next/image";
import Link from "next/link";
import { lessons, units, lessonsInUnit, isReviewed } from "@kayclass/content";
import { Art } from "../components/Art";
import { TipCard, type Tip } from "../components/TipCard";
import { HeroBuilder } from "../components/HeroBuilder";
import { buildLessonIndex } from "../lib/lessonIndex";
import { LessonDemo } from "../components/LessonDemo";
import { resourcesForLesson, slug } from "../lib/data";

const CATS = [
  { label: "Worksheets", note: "Print and go", href: "/resources?type=worksheet", art: "pen" },
  { label: "Slides", note: "Teach from the screen", href: "/resources?type=slides", art: "desk" },
  { label: "Games", note: "One screen, whole class", href: "/resources?type=game", art: "top" },
  { label: "Flashcards", note: "Cut out and use", href: "/resources?type=flashcards", art: "book" },
  { label: "Assessments", note: "Quick checks", href: "/resources?type=assessment", art: "bag" },
  { label: "Templates", note: "Certificates, tags, charts", href: "/templates", art: "hat" },
] as const;

const UCOL = ["#6B3FEA", "#E8453C", "#1F74E0", "#0E8F7E", "#D6338F", "#C77D00", "#2E8B3E"]; // one colour per unit, shared with worksheets and pack covers

const PACK_COVERS = [
  { id: "gameworksheets2", img: "gameworksheets2-cover.jpg", label: "Game worksheets, one pack per unit" },
  { id: "funpack", img: "fun-cover.jpg", label: "Fun & Games Pack" },
  { id: "handwriting", img: "handwriting-cover.jpg", label: "Handwriting Practice" },
  { id: "cutpaste", img: "cutpaste-cover.jpg", label: "Cut & Paste" },
  { id: "planner", img: "cover.jpg", label: "Teacher Planner" },
  { id: "setup", img: "setup-cover.jpg", label: "Classroom Setup" },
  { id: "reading", img: "reading-cover.jpg", label: "Phonics & Home Reading" },
  { id: "assessment", img: "assessment-cover.jpg", label: "Assessment" },
  { id: "rewards", img: "rewards-cover.jpg", label: "Rewards & Celebrations" },
];

export default function Home() {
  const tips: Tip[] = lessons.flatMap((l) => l.teacher.misconceptions.map((m) => ({ issue: m.issue, response: m.response, lesson: l.title, href: `/learning/${slug(l.unitId)}/${slug(l.id)}` }))).filter((t, i, a) => a.findIndex((x) => x.issue === t.issue) === i);
  const unit = units[0];
  const demo = lessons[1]; // "The Cat Is on the Mat"
  const gameRes = resourcesForLesson(demo.id).find((r) => r.type === "game");
  const allReviewed = lessons.every(isReviewed);
  return (
    <>
      <section className="heroband aurora">
        <div className="orb o1" aria-hidden /><div className="orb o2" aria-hidden /><div className="orb o3" aria-hidden />
        <div className="wrap heroX">
          <div className="heroX-copy">
            <p className="kicker">Grade 1 English, ready to teach</p>
            <h1>Tell us what you teach. We hand you the whole lesson.</h1>
            <p className="lead">Worksheet, slides, flashcards, class game and quick check, made together so they match. Free, with no sign-up and nothing for children to log in to.</p>
            <p className="fine">Press <kbd>/</kbd> anywhere to search. Matching runs on your device; nothing is sent anywhere.</p>
          </div>
          <HeroBuilder index={buildLessonIndex(true)} startId={demo.id} />
        </div>
      </section>

      <section className="band startband" aria-labelledby="start-h">
        <div className="wrap stack">
          <div>
            <h2 id="start-h">New here? Start with these three steps</h2>
            <p className="lead">KayClass is for teachers of Grade 1 English, in classrooms where English is the main language or an extra one. Each lesson teaches one set of sounds and words, and every printable and slide for it uses the same words.</p>
          </div>
          <ol className="steps">
            <li><span className="stepn" aria-hidden>1</span><h3>Pick a unit</h3><p>There are seven, in order. Not sure? Start with Unit 1.</p><Link className="btn" href={`/learning/${slug(unit.id)}`}>Open Unit 1</Link></li>
            <li><span className="stepn" aria-hidden>2</span><h3>Open a lesson</h3><p>You get a worksheet, slides, flashcards, a class game, a quick check, an answer key and a reading page. Download one, or the lot as a zip.</p><Link className="btn ghost" href="/resources">Browse every resource</Link></li>
            <li><span className="stepn" aria-hidden>3</span><h3>Add a pack if you want extras</h3><p>Printable game worksheets, bingo and board games, a teacher planner, rewards and classroom setup. Each pack is one download.</p><Link className="btn ghost" href="/bundles">See the packs</Link></li>
          </ol>
          <dl className="facts">
            <div><dt>Who it is for</dt><dd>Teachers of Grade 1 English, and anyone teaching early reading to six and seven year olds.</dd></div>
            <div><dt>What you get</dt><dd>{lessons.length} lessons across seven units, each with matching printables, slides, games and checks, plus printable game worksheets and extra packs.</dd></div>
            <div><dt>What it costs</dt><dd>Everything is free to print for your own classroom while KayClass is in pilot. No sign-up.</dd></div>
          </dl>
        </div>
      </section>

      <section className="band dark tilesband" aria-labelledby="find-h">
        <div className="wrap stack">
          <h2 id="find-h">Pick what you need</h2>
          <ul className="cats">
            {CATS.map((c) => (
              <li key={c.label}><Link className="cat" href={c.href}><span className="catpic" aria-hidden><Art name={c.art} size={72} /></span><strong>{c.label}</strong><span>{c.note}</span></Link></li>
            ))}
          </ul>
        </div>
      </section>

      <section className="band" aria-labelledby="demo-h">
        <div className="wrap stack">
          <div>
            <h2 id="demo-h">Everything for one lesson, in one place</h2>
            <p className="lead">This is “{demo.title}”, lesson {demo.sequence} of the first free unit. The same four words and the same sentence run through every piece, so nothing you hand out contradicts what is on the board.</p>
          </div>
          <LessonDemo items={resourcesForLesson(demo.id)} lessonTitle={demo.title} lessonHref={`/learning/${slug(unit.id)}/${slug(demo.id)}`} />
        </div>
      </section>

      <section className="band dark toolsband" aria-labelledby="tools-h">
        <div className="wrap stack">
          <div>
            <h2 id="tools-h">Three tools around every lesson</h2>
            <p className="lead">None of them needs an account, and nothing is sent to a server.</p>
          </div>
          <div className="grid">
            <article className="card"><div className="body"><h3>Teach from your browser</h3><p>Open the slides full screen on any computer, with speaker notes, the lesson plan and a timer. No PowerPoint needed.</p><div className="btnrow" style={{ marginTop: "auto" }}><Link className="btn small" href={`/present/${slug(demo.id)}`}>Try it with this lesson</Link></div></div></article>
            <article className="card"><div className="body"><h3>One zip per lesson</h3><p>Pick A4 or US Letter, British or American spelling, colour or low-ink. Get slides, worksheets, flashcards, answer key and game in sorted folders.</p><div className="btnrow" style={{ marginTop: "auto" }}><Link className="btn small" href={`/learning/${slug(unit.id)}/${slug(demo.id)}`}>See the lesson pack</Link></div></div></article>
            <article className="card"><div className="body"><h3>Make your own game</h3><p>Type your questions, words or sentences and get a class game for one screen. Download it as a single file that works offline.</p><div className="btnrow" style={{ marginTop: "auto" }}><Link className="btn small" href="/make">Make a game</Link></div></div></article>
          </div>
        </div>
      </section>

      <section className="band unitsband" aria-labelledby="unit-h">
        <div className="wrap stack">
          <div>
            <h2 id="unit-h">Seven free units, {lessons.length} lessons</h2>
            <p className="lead">Each unit is a few weeks of Grade 1 English. Slide sideways, pick a lesson, and everything for it is ready.</p>
            <p className="ckey" aria-label="Unit colours">Each unit has its own colour, on this page, on its worksheets and on its pack covers: {units.map((u, ui) => <span key={u.id} className="ckeyi"><i style={{ background: UCOL[ui % UCOL.length] }} aria-hidden />Unit {u.sequence}</span>)}</p>
          </div>
        </div>
        <ul className="ucar" aria-label="Units">
          {units.map((u, ui) => {
            const ls = lessonsInUnit(u.id);
            const mins = ls.reduce((n, l) => n + l.durationMinutes, 0);
            const pics = ls.flatMap((l) => l.vocabulary).filter((v) => !v.image.includes(":")).slice(0, 6);
            return (
              <li key={u.id} className="uc" style={{ ["--uc" as string]: UCOL[ui % UCOL.length] }}>
                <span className="ucnum" aria-hidden>{u.sequence}</span>
                <p className="eyebrow">{ls.length} lessons · about {mins} min</p>
                <h3>{u.title}</h3>
                <p className="ucidea">{u.bigIdea}</p>
                <div className="ucpics" aria-hidden>{pics.map((v) => <span key={v.id}><Art name={v.image} size={46} /></span>)}</div>
                <ol>{ls.map((l) => <li key={l.id}><Link href={`/learning/${slug(u.id)}/${slug(l.id)}`}>{l.title}</Link></li>)}</ol>
                <p className="ucpack"><Link href={`/bundles#gameworksheets${u.sequence}`}>Game worksheets for Unit {u.sequence}</Link></p>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="band packband" aria-labelledby="packs-h">
        <div className="wrap stack">
          <div>
            <h2 id="packs-h">Printable packs, ready to print</h2>
            <p className="lead">Beyond the lessons: game worksheets for every unit, bingo and board games, handwriting practice, cut-and-paste pages, and everything for setting up and running the classroom. Each pack is one download.</p>
          </div>
          <ul className="covers">
            {PACK_COVERS.map((c) => (
              <li key={c.id}><Link href={`/bundles#${c.id}`}><img src={`/premium/${c.img}`} alt="" width={240} height={339} loading="lazy" /><span>{c.label}</span></Link></li>
            ))}
          </ul>
          <div className="actions"><Link className="btn" href="/bundles">See all the packs</Link></div>
        </div>
      </section>

      <section className="band dark tipband" aria-labelledby="tip-h">
        <div className="wrap stack">
          <h2 id="tip-h">Tips from the lesson plans</h2>
          <TipCard tips={tips} />
        </div>
      </section>

      <section className="band tint" aria-labelledby="tmpl-h">
        <div className="wrap stack">
          <div>
            <h2 id="tmpl-h">Classroom extras you can edit and print</h2>
            <p className="lead">Certificates, name tags, reward charts, labels and parent letters. Type, pick a design and print. Nothing is saved anywhere except in your own browser.</p>
          </div>
          <ul className="tshow">
            {["stars", "kind", "space", "jungle"].map((d) => (
              <li key={d}><Link href="/templates/certificate"><Image src={`/templates/cert-${d}.webp`} alt={`Certificate design: ${d}`} width={640} height={452} unoptimized /></Link></li>
            ))}
          </ul>
          <div className="actions"><Link className="btn" href="/templates">See all templates</Link></div>
        </div>
      </section>

      {gameRes && (
        <section className="band dark arcade" aria-labelledby="play-h">
          <div className="wrap two" style={{ alignItems: "center" }}>
            <div className="stack">
              <h2 id="play-h">A class game for one screen</h2>
              <p className="lead">Put it on the projector and play in up to four teams. You set the timer, the difficulty and whether scores show.</p>
              <ul>
                <li>A wrong answer gets a second try, never a penalty.</li>
                <li>Save the file once and it runs with the internet off.</li>
                <li>No adverts, no accounts, nothing collected about children.</li>
              </ul>
              <Link className="btn" href={`/play/${slug(demo.id)}`}>Play it full screen</Link>
            </div>
            <iframe className="gameframe tall" title={`Sample game: ${demo.title}`} src={`${gameRes.files[0].path}?mode=quiz`} loading="lazy" sandbox="allow-scripts" />
          </div>
        </section>
      )}

      <section className="band" aria-labelledby="where-h">
        <div className="wrap two">
          <h2 id="where-h">Where KayClass is today</h2>
          <div className="stack">
            <p>Seven Grade 1 units (twenty-seven lessons) are finished and free. {allReviewed ? "Every lesson has been reviewed by a teacher." : "The lessons are pilot drafts: they pass our automated checks but a teacher has not reviewed them yet, and each page says so."}</p>
            <p>We have not run a classroom pilot, so you will not find results or time-saving figures here. When we have them we will publish them, good or bad.</p>
            <p>School licences and shared collections do not exist yet. For now, any teacher can use the free unit in their own classroom. See <Link href="/help#limits">what is not finished</Link>.</p>
          </div>
        </div>
      </section>
    </>
  );
}
