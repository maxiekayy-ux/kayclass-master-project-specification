/**
 * Generates every downloadable resource, preview image and the catalog from the canonical lesson definitions.
 * Output: apps/web/public/{downloads,previews} and apps/web/src/generated/catalog.json (all gitignored build artefacts).
 * Fails loudly on: content validation problems, external references in offline games, worksheet pages that overflow.
 */
import { mkdirSync, rmSync, writeFileSync, statSync } from "node:fs";
import { PDFDocument } from "pdf-lib";
import { altText, svg, ART_KEYS } from "@kayclass/art";
import { hasVariants, lessons, localizeLesson, reviewLabel, isReviewed, skillIndex, stamp, units, validateAll, curriculum, type Lesson } from "@kayclass/content";
import { TYPE_LABEL, type Catalog, type Resource, type ResourceFile, type ResourceType } from "@kayclass/content/catalog";
import { answerKeyDoc, assessmentDoc, flashcardsDoc, itemsNeedColour, readingDoc, worksheetDoc, type Ink, type Paper, type PrintOpts } from "@kayclass/render/print";
import { buildPptx, slideSpecs, slideThumbHtml } from "@kayclass/render/slides";
import { exportGameHtml, exportGameTemplate } from "@kayclass/render/game-export";
import { artKeys } from "@kayclass/render/bank";
import { fontFaceCss } from "@kayclass/render/fonts";
import { playwright } from "./lib/pw";
import { PAL_WEBP } from "../packages/art/src/pals-data";

const PUB = "apps/web/public", GEN = "apps/web/src/generated";
const problems = validateAll();
if (problems.length) { for (const p of problems) console.error(`✗ ${p.lessonId} · ${p.where}: ${p.message}`); throw new Error("content validation failed"); }

rmSync(`${PUB}/present`, { recursive: true, force: true }); mkdirSync(`${PUB}/present`, { recursive: true });
rmSync(`${PUB}/downloads`, { recursive: true, force: true }); rmSync(`${PUB}/previews`, { recursive: true, force: true });
mkdirSync(`${PUB}/downloads`, { recursive: true }); mkdirSync(`${PUB}/previews`, { recursive: true }); mkdirSync(GEN, { recursive: true });
mkdirSync(`${PUB}/game-runtime`, { recursive: true });
writeFileSync(`${PUB}/game-runtime/template.html`, await exportGameTemplate());

const browser = await playwright.chromium.launch();
const ctx = await browser.newContext({ offline: true });
const page = await ctx.newPage();

// -------- helpers --------
async function pdfOf(html: string, paper: Paper): Promise<{ buf: Buffer; pages: number }> {
  await page.setContent(html, { waitUntil: "load" });
  await page.evaluate(() => (document as Document & { fonts: { ready: Promise<unknown> } }).fonts.ready);
  // Fixed-height pages hide overflow from the page count, so measure it directly in print layout.
  await page.setViewportSize({ width: paper === "a4" ? 703 : 725, height: 1000 }); // printable width at 96 dpi
  await page.emulateMedia({ media: "print" });
  const spill = await page.evaluate(() => [...document.querySelectorAll(".page.fill")].map((e) => e.scrollHeight - e.clientHeight).filter((d) => d > 1));
  await page.emulateMedia({ media: null });
  if (spill.length) throw new Error(`content overflows a fixed-height page by ${spill.join(", ")}px (${paper})`);
  const buf = Buffer.from(await page.pdf({ format: paper === "a4" ? "A4" : "Letter", printBackground: true, preferCSSPageSize: true }));
  const doc = await PDFDocument.load(buf);
  return { buf, pages: doc.getPageCount() };
}
async function shot(html: string, out: string, w: number, h: number) {
  await page.setViewportSize({ width: w, height: h });
  await page.setContent(html, { waitUntil: "load" });
  await page.evaluate(() => (document as Document & { fonts: { ready: Promise<unknown> } }).fonts.ready);
  await page.screenshot({ path: out, type: "jpeg", quality: 82, clip: { x: 0, y: 0, width: w, height: h } });
}
const kb = (p: string) => Math.max(1, Math.round(statSync(p).size / 1024));
const fname = (l: Lesson, kind: string, extra: string[]) => `${l.id.replace(/\./g, "-")}-${kind}${extra.length ? "-" + extra.join("-") : ""}`;

// -------- rasterise art for PPTX (PNG data URIs) --------
const png: Record<string, string> = {};
const allKeys = new Set<string>(); lessons.forEach((l) => artKeys(l).forEach((k) => allKeys.add(k)));
for (const k of allKeys) {
  await page.setViewportSize({ width: 512, height: 512 });
  await page.setContent(`<body style="margin:0;background:transparent">${svg(k, { size: 512 })}</body>`);
  png[k] = `data:image/png;base64,${(await page.screenshot({ type: "png", omitBackground: true, clip: { x: 0, y: 0, width: 512, height: 512 } })).toString("base64")}`;
}
const palSvg = (i: number) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="512" height="512"><image href="data:image/webp;base64,${PAL_WEBP[`pal${i}`]}" width="100" height="100"/></svg>`;
for (let i = 0; i < 4; i++) {
  await page.setContent(`<body style="margin:0;background:transparent">${palSvg(i)}</body>`);
  png[`pal${i}`] = `data:image/png;base64,${(await page.screenshot({ type: "png", omitBackground: true, clip: { x: 0, y: 0, width: 512, height: 512 } })).toString("base64")}`;
}
console.log(`rasterised ${allKeys.size} illustrations (of ${ART_KEYS.length} drawings)`);

const papers: Paper[] = ["a4", "letter"];
const inks: Ink[] = ["colour", "lowink"];
const catalog: Resource[] = [];

const minutesFor = (l: Lesson, type: ResourceType): number => {
  const uses = { worksheet: "worksheet", flashcards: "flashcards", slides: "slides", game: "game", assessment: "assessment", reading: "reading", "answer-key": "" }[type];
  const m = l.teacher.steps.filter((s) => (s.uses as string[]).includes(uses)).reduce((a, s) => a + s.minutes, 0);
  return type === "answer-key" ? 10 : m || 10;
};

for (const lesson of lessons) {
  const dir = `${PUB}/downloads/${lesson.id}`; mkdirSync(dir, { recursive: true });
  const unit = units.find((u) => u.id === lesson.unitId)!;
  const spellings = hasVariants(lesson) && lesson.localization.spellingVariants ? (["en-GB", "en-US"] as const) : (["en-GB"] as const);
  const l = localizeLesson(lesson, "en-GB");
  const colourWorksheet = itemsNeedColour(lesson.practice, lesson.vocabulary.map((v) => v.image));
  const colourAssessment = itemsNeedColour(lesson.assessment);
  const colourFlash = itemsNeedColour([], lesson.vocabulary.map((v) => v.image));
  const colourReading = itemsNeedColour([], lesson.reading.images);
  const files: Record<ResourceType, ResourceFile[]> = { worksheet: [], flashcards: [], slides: [], game: [], assessment: [], reading: [], "answer-key": [] };
  const pagesOf: Partial<Record<ResourceType, number>> = {};
  const note: Partial<Record<ResourceType, string[]>> = {};
  const lim = (t: ResourceType, s: string) => (note[t] = [...(note[t] ?? []), s]);

  async function pdfSet(type: ResourceType, build: (o: PrintOpts) => string, kind: string, needsColour: boolean, expectPages?: number) {
    for (const spelling of spellings) for (const paper of papers) for (const ink of inks) {
      if (ink === "lowink" && needsColour) continue;
      const o: PrintOpts = { paper, ink, spelling };
      const { buf, pages } = await pdfOf(build(o), paper);
      if (expectPages !== undefined && pages !== expectPages) throw new Error(`${lesson.id} ${kind} ${paper}/${ink}/${spelling}: expected ${expectPages} page(s) but got ${pages}; content overflows the page`);
      const name = `${fname(lesson, kind, [paper, ink, ...(spelling === "en-US" ? ["en-US"] : [])])}.pdf`;
      writeFileSync(`${dir}/${name}`, buf); pagesOf[type] = pages;
      files[type].push({ label: `${paper === "a4" ? "A4" : "US Letter"} · ${ink === "lowink" ? "low-ink" : "full colour"}${spelling === "en-US" ? " · American spelling" : ""}`, path: `/downloads/${lesson.id}/${name}`, format: "pdf", paper, ink, spelling, sizeKb: kb(`${dir}/${name}`) });
    }
    if (needsColour) lim(type, "No low-ink version: colour is the learning target in this resource, so removing colour would make the activity impossible.");
  }
  await pdfSet("worksheet", (o) => worksheetDoc(lesson, o), "worksheet", colourWorksheet, 3);
  await pdfSet("flashcards", (o) => flashcardsDoc(lesson, o), "flashcards", colourFlash);
  await pdfSet("assessment", (o) => assessmentDoc(lesson, o), "check", colourAssessment, 1);
  await pdfSet("reading", (o) => readingDoc(lesson, o), "reading-page", colourReading, 1);
  for (const spelling of spellings) for (const paper of papers) {
    const { buf, pages } = await pdfOf(answerKeyDoc(lesson, { paper, ink: "colour", spelling }), paper);
    const name = `${fname(lesson, "answer-key", [paper, ...(spelling === "en-US" ? ["en-US"] : [])])}.pdf`;
    writeFileSync(`${dir}/${name}`, buf); pagesOf["answer-key"] = pages;
    files["answer-key"].push({ label: `${paper === "a4" ? "A4" : "US Letter"}${spelling === "en-US" ? " · American spelling" : ""}`, path: `/downloads/${lesson.id}/${name}`, format: "pdf", paper, spelling, sizeKb: kb(`${dir}/${name}`) });
  }
  for (const spelling of spellings) {
    const name = `${fname(lesson, "slides", spelling === "en-US" ? ["en-US"] : [])}.pptx`;
    writeFileSync(`${dir}/${name}`, await buildPptx(lesson, png, spelling));
    files.slides.push({ label: `PowerPoint (editable)${spelling === "en-US" ? " · American spelling" : ""}`, path: `/downloads/${lesson.id}/${name}`, format: "pptx", spelling, sizeKb: kb(`${dir}/${name}`) });
    const gname = `${fname(lesson, "game", spelling === "en-US" ? ["en-US"] : [])}.html`;
    writeFileSync(`${dir}/${gname}`, await exportGameHtml(lesson, spelling));
    files.game.push({ label: `Offline game (single file)${spelling === "en-US" ? " · American spelling" : ""}`, path: `/downloads/${lesson.id}/${gname}`, format: "html", spelling, sizeKb: kb(`${dir}/${gname}`) });
  }
  lim("slides", "Uses the free Andika font; install it from SIL (software.sil.org/andika) for the intended look. Without it PowerPoint substitutes another font.");
  lim("game", "Opens in any modern browser by double-clicking the file; no internet, account or install needed.");

  // -------- previews --------
  const pv = (t: ResourceType) => `/previews/${lesson.id}-${t}.jpg`, pvf = (t: ResourceType) => `${PUB}/previews/${lesson.id}-${t}.jpg`;
  const A4 = { w: 794, h: 1123 };
  await shot(worksheetDoc(lesson, { paper: "a4", ink: "colour", spelling: "en-GB" }), pvf("worksheet"), A4.w, A4.h);
  await shot(flashcardsDoc(lesson, { paper: "a4", ink: "colour", spelling: "en-GB" }), pvf("flashcards"), A4.w, A4.h);
  await shot(assessmentDoc(lesson, { paper: "a4", ink: "colour", spelling: "en-GB" }), pvf("assessment"), A4.w, A4.h);
  await shot(readingDoc(lesson, { paper: "a4", ink: "colour", spelling: "en-GB" }), pvf("reading"), A4.w, A4.h);
  await shot(answerKeyDoc(lesson, { paper: "a4", ink: "colour", spelling: "en-GB" }), pvf("answer-key"), A4.w, A4.h);
  const svgs = Object.fromEntries([...allKeys].map((k) => [k, svg(k)]));
  for (let i = 0; i < 4; i++) svgs[`pal${i}`] = palSvg(i).replace(' width="512" height="512"', "");
  const specs = slideSpecs(lesson); const pick = [specs[0], specs[1], specs.find((s) => s.kind === "read") ?? specs[2], specs.find((s) => s.kind === "check") ?? specs[3]];
  // -------- browser presenter data: every slide as HTML, pictures stored once and referenced by marker --------
  {
    const palKey = `pal${lesson.sequence % 4}`;
    const marker = Object.fromEntries(Object.keys(svgs).map((k) => [k, `@@${k}@@`]));
    const slides = specs.map((sp) => ({ kind: sp.kind, title: sp.title, notes: sp.notes, html: slideThumbHtml(sp, marker, palKey) }));
    const all = slides.map((x) => x.html).join("");
    const art = Object.fromEntries(Object.keys(svgs).filter((k) => all.includes(`@@${k}@@`)).map((k) => [k, svgs[k]]));
    const present = { id: lesson.id, title: lesson.title, stamp: stamp(lesson), review: reviewLabel(lesson), minutes: lesson.durationMinutes, art, slides, plan: lesson.teacher.steps.map((t) => ({ phase: t.phase, minutes: t.minutes, instruction: t.instruction, uses: t.uses })) };
    writeFileSync(`${PUB}/present/${lesson.id}.json`, JSON.stringify(present));
  }
  await shot(`<style>${fontFaceCss()}</style><body style="margin:0;display:grid;grid-template-columns:640px 640px;grid-auto-rows:360px;gap:0;background:#fff">${pick.map((sp) => `<div style="width:640px;height:360px;overflow:hidden"><div style="transform:scale(.5);transform-origin:0 0;width:1280px">${slideThumbHtml(sp, svgs, `pal${lesson.sequence % 4}`)}</div></div>`).join("")}</body>`, pvf("slides"), 1280, 720);
  // game preview: a real question screen from the exported file
  const gamePath = `${process.cwd()}/${PUB}${files.game[0].path}`;
  const gp = await browser.newContext({ viewport: { width: 1280, height: 720 } }); const g = await gp.newPage();
  await g.goto(`file://${gamePath}?seed=4&mode=quiz`); await g.waitForSelector("[data-testid=continue]"); await g.click("[data-testid=continue]"); await g.click("[data-testid=settings-done]"); await g.click("[data-testid=start]");
  await g.waitForSelector("[data-testid=prompt]"); await g.waitForTimeout(450); await g.screenshot({ path: pvf("game"), type: "jpeg", quality: 82 }); await gp.close();

  // -------- catalog records --------
  const skills = lesson.skillsTaught.map((id) => skillIndex.get(id)!).map((s) => ({ id: s.id, name: s.name, domain: s.domain }));
  const keywords = [...new Set([...lesson.vocabulary.map((v) => v.word), ...lesson.phonics.map((p) => p.grapheme), lesson.title, ...lesson.reading.sightWords])];
  const desc: Record<ResourceType, string> = {
    worksheet: `Three differentiated pages (support, core, challenge) practising ${l.objectives.map((o) => o.studentText.replace(/^I can /, "").replace(/\.$/, "")).join("; ")}.`,
    flashcards: `Picture-and-word flashcards for ${lesson.vocabulary.map((v) => v.word).join(", ")}, with an example sentence on each card.`,
    slides: `An editable presentation with new words, sounds, the sentence frame, reading and quick-check slides, plus teacher notes on every slide.`,
    game: `Up to ${lesson.games.length} play modes in one file: ${lesson.games.join(", ").replace(/-/g, " ")}. Teacher-controlled timer, difficulty, teams and scores. Works offline.`,
    assessment: `A one-page check of ${lesson.assessment.length} questions covering every learning objective, with a score box.`,
    reading: `A reading page with every sentence illustrated${lesson.reading.sightWords.length ? ` and the sight words to know: ${lesson.reading.sightWords.join(", ")}` : ""}.`,
    "answer-key": `Teacher answers for the worksheet levels and the assessment, with marking criteria and the objective each question assesses.`,
  };
  const printable = (t: ResourceType) => ["worksheet", "flashcards", "assessment", "reading", "answer-key"].includes(t);
  for (const type of ["worksheet", "flashcards", "slides", "game", "assessment", "reading", "answer-key"] as ResourceType[]) {
    const papersOf = [...new Set(files[type].map((f) => f.paper).filter(Boolean))] as string[];
    const inksOf = [...new Set(files[type].map((f) => f.ink).filter(Boolean))] as string[];
    catalog.push({
      id: `${lesson.id}.${type}`, lessonId: lesson.id, unitId: lesson.unitId, curriculumId: lesson.curriculumId, type,
      title: `${l.title}: ${TYPE_LABEL[type]}`, description: desc[type],
      grade: lesson.grade, subject: lesson.subject, ageRange: lesson.ageRange, proficiency: lesson.proficiency, skills, keywords,
      objectives: l.objectives.map((o) => o.text), durationMinutes: minutesFor(lesson, type),
      free: unit.free, editable: type === "slides", printable: printable(type), offline: type === "game" || type === "slides",
      materials: l.teacher.materials, printing: printable(type) ? { papers: papersOf, inks: inksOf, pages: pagesOf[type] ?? 1 } : null,
      preview: pv(type), previewAlt: `Preview of ${l.title}: ${TYPE_LABEL[type].toLowerCase()}`,
      files: files[type], stamp: stamp(lesson), version: lesson.version, changelog: lesson.changelog, licence: lesson.provenance.license,
      reviewStatus: reviewLabel(lesson), reviewed: isReviewed(lesson), limitations: [
        "Illustrations are original placeholder-quality drawings, to be upgraded by a professional illustrator before commercial release.",
        ...(note[type] ?? []),
      ],
    });
  }
  console.log(`✓ ${stamp(lesson)}  ${Object.values(files).flat().length} files`);
}

const out: Catalog = { generatedFor: curriculum.id, resources: catalog };
writeFileSync(`${GEN}/catalog.json`, JSON.stringify(out, null, 1));
await browser.close();
console.log(`catalog: ${catalog.length} resources, ${catalog.reduce((n, r) => n + r.files.length, 0)} files`);
