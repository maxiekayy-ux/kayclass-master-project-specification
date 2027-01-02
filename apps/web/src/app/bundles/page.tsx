import type { Metadata } from "next";
import { lessons, units, lessonsInUnit } from "@kayclass/content";
import type { ResourceType } from "@kayclass/content/catalog";
import { BundleCard, type BundleView } from "../../components/BundleCard";
import { resources } from "../../lib/data";
import { pickFile } from "../../lib/zipper";
import gameManifest from "../../generated/game-worksheets.json";
import playManifest from "../../generated/play-packs.json";
import handManifest from "../../generated/handwriting.json";
import cutManifest from "../../generated/cut-paste.json";
import answerKeys from "../../generated/game-answer-keys.json";

const P = "/premium/";
const PACKS = [
  { id: "planner", badge: "Teacher planner", title: "The Teacher Planner Pack", cover: `${P}cover.jpg`, zip: `${P}KayClass-Teacher-Planner-Pack.zip`, mb: 11,
    blurb: "Everything around the lessons: a designed Grade 1 English planner, a class tracker for every unit, a letter home for every unit and five award certificates.",
    inside: ["Planner × 10 pages", "Class tracker × 7 pages", "Letters home × 7", "Certificates × 5"],
    files: [{ label: "Planner", href: `${P}KayClass-Grade1-Teacher-Planner.pdf` }, { label: "Class tracker", href: `${P}KayClass-Grade1-Class-Tracker.pdf` }, { label: "Letters home", href: `${P}KayClass-Grade1-Letters-Home.pdf` }, { label: "Certificates", href: `${P}KayClass-Certificates.pdf` }] },
  { id: "setup", badge: "Classroom setup", title: "The Classroom Setup Pack", cover: `${P}setup-cover.jpg`, zip: `${P}KayClass-Classroom-Setup-Pack.zip`, mb: 10,
    blurb: "Get the room ready in an afternoon: a welcome sign, class rules posters, a jobs chart, birthday chart, timetable, name tags, picture labels and a word wall with every word from every lesson.",
    inside: ["Welcome sign", "Rules posters × 2", "Jobs, birthdays, timetable", "Name tags × 16", "Picture labels × 16", "Word wall × 74 words"],
    files: [{ label: "Posters", href: `${P}KayClass-Posters-Welcome-and-Rules.pdf` }, { label: "Charts", href: `${P}KayClass-Charts-Jobs-Birthdays-Timetable.pdf` }, { label: "Name tags and labels", href: `${P}KayClass-Name-Tags-and-Labels.pdf` }, { label: "Word wall", href: `${P}KayClass-Word-Wall.pdf` }] },
  { id: "reading", badge: "Phonics and reading", title: "The Phonics & Home Reading Pack", cover: `${P}reading-cover.jpg`, zip: `${P}KayClass-Phonics-and-Home-Reading-Pack.zip`, mb: 13,
    blurb: "A sound wall with every letter sound and word family from the lessons, star word cards and bingo, a take-home reader with one page for every lesson, and a reading log children colour in.",
    inside: ["Letter sound cards × 8", "Word family houses × 18", "Star word cards × 17", "Bingo boards × 4", "Take-home reader × 27 pages", "Reading log and star chart"],
    files: [{ label: "Sound wall", href: `${P}KayClass-Sound-Wall.pdf` }, { label: "Star words and bingo", href: `${P}KayClass-Star-Words-Cards-and-Bingo.pdf` }, { label: "Take-home reader", href: `${P}KayClass-Take-Home-Reader.pdf` }, { label: "Reading log", href: `${P}KayClass-Reading-Log.pdf` }] },
  { id: "assessment", badge: "Assessment", title: "The Assessment Pack", cover: `${P}assessment-cover.jpg`, zip: `${P}KayClass-Assessment-Pack.zip`, mb: 11,
    blurb: "A two-page check for every unit with an answer key and read-aloud script, a class record sheet, a one-to-one speaking check and an \u201cI can\u201d page children colour in themselves. Built for planning the next lesson, not for grading.",
    inside: ["Unit checks × 7", "Answer keys and scripts × 7", "Class record sheets × 7", "Speaking checks × 7", "I can self-assessment × 7"],
    files: [{ label: "Unit checks", href: `${P}KayClass-Unit-Checks.pdf` }, { label: "Answer keys", href: `${P}KayClass-Unit-Checks-Answer-Keys.pdf` }, { label: "Record sheets", href: `${P}KayClass-Class-Record-Sheets.pdf` }, { label: "Speaking and self-assessment", href: `${P}KayClass-Speaking-and-Self-Assessment.pdf` }] },
  { id: "rewards", badge: "Rewards", title: "The Rewards & Celebrations Pack", cover: `${P}rewards-cover.jpg`, zip: `${P}KayClass-Rewards-and-Celebrations-Pack.zip`, mb: 6,
    blurb: "Small ways to notice the good stuff: brag tags children wear, reward coupons they can hand in, bookmarks that track the books they finish, a star chart, a sticker week and a class reward jar.",
    inside: ["Brag tags × 24", "Reward coupons × 16, plus 8 blank", "Bookmarks × 10", "Star chart, sticker week, reward jar"],
    files: [{ label: "Brag tags", href: `${P}KayClass-Brag-Tags.pdf` }, { label: "Reward coupons", href: `${P}KayClass-Reward-Coupons.pdf` }, { label: "Bookmarks", href: `${P}KayClass-Bookmarks.pdf` }, { label: "Reward charts", href: `${P}KayClass-Reward-Charts.pdf` }] }
];

 
const GAME_UNITS: Record<string, { title: string; covers: string }> = {
  "1": { title: "Unit 1", covers: "letter sounds, the -at, -ap and -an families and colour words" },
  "2": { title: "Unit 2", covers: "the -ug, -og, -ig, -in and -en word families" },
  "3": { title: "Unit 3", covers: "the -ot, -et, -un and -ag word families" },
  "4": { title: "Unit 4", covers: "the -ock, -op, -ed and -ap word families" },
  "5": { title: "Unit 5", covers: "the -ill, -ack and -ing word families" },
  "6": { title: "Unit 6", covers: "pets and school things: cat, dog, bag, pen and more" },
  "7": { title: "Unit 7", covers: "home and play words: top, pot, sun, hat and more" },
};
const GAME_PACKS = Object.entries(gameManifest).filter(([u]) => GAME_UNITS[u]).map(([u, fl]) => ({
  id: `gameworksheets${u}`, badge: "Premium worksheets", title: `The ${GAME_UNITS[u].title} Game Worksheets`, cover: `${P}gameworksheets${u}-cover.jpg`, zip: `${P}KayClass-Unit-${u}-Game-Worksheets.zip`, mb: 1,
  blurb: `${fl.length} game-style worksheets for ${GAME_UNITS[u].title}, one for each lesson, on ${GAME_UNITS[u].covers}. Each page is a different kind of activity, such as a matching game, word search, board game, maze, sentence scramble or missing letters. Pictures come from the KayClass library.`,
  inside: [`One worksheet per lesson (${fl.length})`, "A different activity on each page", "Stars to colour and a character on each sheet", "Print-ready A4, one page each", "A teacher answer key for every page"],
  files: [...fl.map((f) => ({ label: f.label, href: `${P}${f.file}` })), ...((answerKeys as Record<string, string>)[u] ? [{ label: "Teacher answer key (all lessons)", href: `${P}${(answerKeys as Record<string, string>)[u]}` }] : [])],
}));
const PLAY_PACK = {
  id: "funpack", badge: "Games to print", title: "The Fun & Games Pack", cover: `${P}fun-cover.jpg`, zip: `${P}KayClass-Fun-and-Games-Pack.zip`, mb: 3,
  blurb: "Seven printable games for every unit, built from the unit's own words: bingo with call cards, word dominoes, a roll-two-dice grid, a colour-by-word mystery picture, a make-it-yourself spinner and a cut-and-build sentence game.",
  inside: ["Bingo: 4 boards and call cards", "Word dominoes to cut out", "Roll-and-read dice grid", "Mystery picture, spinner, sentence builder"],
  files: playManifest.map((f) => ({ label: `Unit ${f.unit} play pack`, href: `${P}${f.file}` })),
};
const HAND_PACK = {
  id: "handwriting", badge: "Handwriting", title: "The Handwriting Practice Pack", cover: `${P}handwriting-cover.jpg`, zip: `${P}KayClass-Handwriting-Practice-Pack.zip`, mb: 2,
  blurb: "A handwriting page for every lesson on top, dashed middle and base guide lines. Children trace each of the lesson's four words, write them again on their own, then trace and write the lesson sentence.",
  inside: [`${handManifest.reduce((n, f) => n + f.pages, 0)} pages, one per lesson`, "Trace the word, then write it", "Trace and write the sentence", "Guide lines for top, middle and base"],
  files: handManifest.map((f) => ({ label: `Unit ${f.unit} (${f.pages} pages)`, href: `${P}${f.file}` })),
};
const CUT_PACK = {
  id: "cutpaste", badge: "Cut & paste", title: "The Cut & Paste Pack", cover: `${P}cutpaste-cover.jpg`, zip: `${P}KayClass-Cut-and-Paste-Pack.zip`, mb: 14,
  blurb: "A cut-and-glue page for every lesson. Children cut out the lesson's four pictures and glue each above its word, then cut out the words of a lesson sentence and glue them in order. Each unit file ends with a teacher answer page.",
  inside: [`${cutManifest.reduce((n, f) => n + f.pages, 0)} activity pages, one per lesson`, "Cut and glue each picture above its word", "Cut and glue a sentence in order", "A teacher answer page at the end of every unit"],
  files: cutManifest.map((f) => ({ label: `Unit ${f.unit} (${f.pages} pages + key)`, href: `${P}${f.file}` })),
};
const ALL_PACKS = [...PACKS, ...GAME_PACKS, PLAY_PACK, HAND_PACK, CUT_PACK];

export const metadata: Metadata = { title: "Bundles", description: "Premium collections, phonics packs, whole units and whole sets of resources, each in one free download." };

const view = (id: string, title: string, blurb: string, items: typeof resources, folders: boolean, badge?: string): BundleView => ({
  id, title, blurb, items, folders, badge, count: items.length,
  mb: items.reduce((n, r) => n + (pickFile(r)?.sizeKb ?? 0), 0) / 1024,
  covers: [], previews: items.slice(0, 3).map((r) => r.preview),
});

export default function Bundles() {
  const unitBundles = units.map((u) => {
    const ids = new Set(lessonsInUnit(u.id).map((l) => l.id));
    return view(`unit-${u.sequence}`, `Unit ${u.sequence}: ${u.title}`, `Every worksheet, slide deck, flashcard set, game and quick check for the ${ids.size} lessons, one folder per lesson.`, resources.filter((r) => ids.has(r.lessonId)), true);
  });
  const typeBundle = (t: ResourceType, title: string, blurb: string) => view(`all-${t}`, title, blurb, resources.filter((r) => r.type === t), false);
  const kinds = (ts: ResourceType[], ids?: Set<string>) => resources.filter((r) => ts.includes(r.type) && (!ids || ids.has(r.lessonId)));
  const vowelName: Record<string, string> = { a: "short a", e: "short e", i: "short i", o: "short o", u: "short u" };
  const vowelPacks = ["a", "e", "i", "o", "u"].map((v) => {
    const ids = new Set(lessons.filter((l) => l.phonics.some((p) => p.grapheme === v)).map((l) => l.id));
    return view(`vowel-${v}`, `The ${vowelName[v]} pack`, `Worksheets, flashcards, slides and games for the ${ids.size} lessons that practise ${vowelName[v]}, one folder per lesson.`, kinds(["worksheet", "flashcards", "slides", "game"], ids), true, "Phonics pack");
  });
  const premium = [
    view("print-and-go", "Print and Go", `Every worksheet, answer key, quick check, flashcard set and reading page for all ${lessons.length} lessons. Plan the week, hit print, done.`, kinds(["worksheet", "answer-key", "assessment", "flashcards", "reading"]), true, "Teacher favourite"),
    view("projector", "The Projector Pack", `Every slide deck and every class game, ready for the front of the room. The games work with the internet off.`, kinds(["slides", "game"]), true, "Front of class"),
  ];
  const sets = [
    typeBundle("slides", "All slide decks", "A classroom slide deck for every lesson."),
    typeBundle("answer-key", "All answer keys", "The answer key for every worksheet and quick check."),
    typeBundle("reading", "All reading pages", "A decodable reading page for every lesson."),
    typeBundle("worksheet", "All worksheets", `The worksheet for every one of the ${lessons.length} lessons, ready to print.`),
    typeBundle("flashcards", "All flashcards", "Cut-out picture and word cards for every lesson."),
    typeBundle("assessment", "All quick checks", "A short check for every lesson, to see who needs another go."),
    typeBundle("game", "All class games", "A game for every lesson. Each is one file that works with the internet off."),
  ];
  return (
    <section className="band theme-vault"><div className="wrap stack">
      <h1>Bundles</h1>
      <p className="lead">Everything here is free to download and print for your own classroom. Packs are print-ready A4 PDFs, one zip each. The whole-lesson bundles further down are built on your device, so nothing is uploaded and you do not need an account.</p>
      <nav className="bjump" aria-label="On this page">
        <a href="#classroom-packs">Classroom packs</a><a href="#game-worksheets">Game worksheets</a><a href="#games">Games to print</a><a href="#handwriting-practice">Handwriting</a><a href="#cut-and-paste">Cut &amp; paste</a><a href="#whole-lesson">Whole-lesson bundles</a><a href="#by-sound">By vowel sound</a>
      </nav>
      <h2>Which pack do I want?</h2>
      <dl className="facts guide">
        <div><dt>Setting up a classroom</dt><dd>The Classroom Setup Pack and the Teacher Planner Pack.</dd></div>
        <div><dt>Teaching a unit this week</dt><dd>That unit&rsquo;s Game Worksheets, the Fun &amp; Games Pack, the Handwriting Practice Pack and the Cut &amp; Paste Pack, plus the Print and Go bundle below.</dd></div>
        <div><dt>Reading and checking progress</dt><dd>The Phonics &amp; Home Reading Pack and the Assessment Pack.</dd></div>
        <div><dt>Celebrating the good stuff</dt><dd>The Rewards &amp; Celebrations Pack.</dd></div>
      </dl>
      {[
        { h: "Classroom packs", id: "classroom-packs", sub: "Set up the room, plan the term, read, check and reward.", ids: ["planner", "setup", "reading", "assessment", "rewards"] },
        { h: "Game worksheets, one pack per unit", id: "game-worksheets", sub: "Printable pages that play like a game: word searches, mazes, board games and more.", ids: GAME_PACKS.map((g) => g.id) },
        { h: "Games to print and play", id: "games", sub: "Bingo, dominoes, dice and a spinner, built from each unit\u2019s own words.", ids: ["funpack"] },
        { h: "Handwriting practice", id: "handwriting-practice", sub: "Guide-line pages that use the same words as the lessons.", ids: ["handwriting"] },
        { h: "Cut and paste", id: "cut-and-paste", sub: "Scissors-and-glue pages for matching pictures to words and building sentences.", ids: ["cutpaste"] },
      ].map((g) => (
        <div key={g.h} id={g.id} className="stack">
          <h2>{g.h}</h2>
          <p className="lead">{g.sub}</p>
          {ALL_PACKS.filter((k) => g.ids.includes(k.id)).map((k) => (
            <article key={k.id} id={k.id} className="bundle premium flagship" data-testid="premium-pack">
              <div className="bundlepics" aria-hidden><img className="bp bp0" src={k.cover} alt="" width={200} loading="lazy" /></div>
              <div className="bundlebody">
                <span className="bbadge">{k.badge}</span>
                <h3>{k.title}</h3>
                <p>{k.blurb}</p>
                <ul className="inside" aria-label="What is inside">{k.inside.map((x) => <li key={x}>{x}</li>)}</ul>
                <p className="meta"><span>{k.files.length} PDFs, A4</span><span>About {k.mb} MB</span><span>Free</span></p>
                <div className="actions"><a className="btn" href={k.zip} download>Download all {k.files.length} (zip)</a></div>
                <p className="meta">{k.files.map((f, i) => <span key={f.href}>{i ? " · " : ""}<a href={f.href} download>{f.label}</a></span>)}</p>
              </div>
            </article>
          ))}
        </div>
      ))}
      <h2 id="whole-lesson">Whole-lesson bundles</h2>
      <p className="lead">The matching printables, slides and games for many lessons at once.</p>
      <div className="bundlegrid feature">{premium.map((b) => <BundleCard key={b.id} b={b} />)}</div>
      <h2 id="by-sound">Phonics packs by vowel sound</h2>
      <div className="bundlegrid">{vowelPacks.map((b) => <BundleCard key={b.id} b={b} />)}</div>
      <h2>Whole units</h2>
      <div className="bundlegrid">{unitBundles.map((b) => <BundleCard key={b.id} b={b} />)}</div>
      <h2>One kind, every lesson</h2>
      <div className="bundlegrid">{sets.map((b) => <BundleCard key={b.id} b={b} />)}</div>
      <p className="meta">Each bundle uses A4, full colour and British spelling. For US Letter, low-ink or your own name on every PDF, use the lesson page or unit page instead. Lessons are pilot drafts that no teacher has reviewed yet.</p>
    </div></section>
  );
}
