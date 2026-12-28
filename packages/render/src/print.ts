import { altText, svg } from "@kayclass/art";
import { cssVariables } from "@kayclass/design-tokens";
import { joinTiles, localizeLesson, reviewLabel, stamp, type Item, type Lesson, type Level, type Variant } from "@kayclass/content";
import { fontFaceCss } from "./fonts";
import { PAL_WEBP } from "../../art/src/pals-data";

export type Paper = "a4" | "letter";
export type Ink = "colour" | "lowink";
export interface PrintOpts { paper: Paper; ink: Ink; spelling: Variant["spelling"]; answers?: boolean }

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
const PAPER_CSS: Record<Paper, string> = { a4: "A4", letter: "letter" };

/** Deterministic shuffle so a printed worksheet is identical every time it is generated. */
function hash(s: string) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
export function dshuffle<T>(arr: T[], seed: string): T[] {
  let a = hash(seed); const rnd = () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const o = arr.slice(); for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return o;
}
/** Like dshuffle but never returns the original order (so a displayed puzzle never shows its own answer). */
export function dshuffleNotSame<T>(arr: T[], seed: string): T[] {
  let o = dshuffle(arr, seed);
  if (arr.length > 1 && o.every((x, i) => x === arr[i])) o = [...o.slice(1), o[0]];
  return o;
}
const hasColourArt = (key: string) => key.includes(":") || key.startsWith("swatch");

/** True when colour is the learning target, so a low-ink version would make the task impossible or meaningless. */
export function itemsNeedColour(items: Item[], vocabImages: string[] = []): boolean {
  const keys: string[] = [...vocabImages];
  for (const it of items) {
    if (it.kind === "choice") { it.choices.forEach((c) => c.image && keys.push(c.image)); if (it.promptImage) keys.push(it.promptImage); }
    else if (it.kind === "build") { if (it.image) keys.push(it.image); }
    else it.steps.forEach((s) => s.image && keys.push(s.image));
  }
  return keys.some(hasColourArt);
}

const CSS = (o: PrintOpts) => { const low = o.ink === "lowink"; const line = low ? "#111" : "var(--color-ivory-300)"; return `${fontFaceCss()}
${cssVariables()}
@page{size:${PAPER_CSS[o.paper]};margin:11mm 12mm 15mm}
:root{--ph:${o.paper === "a4" ? "262mm" : "245mm"};--k:${o.paper === "a4" ? 1.12 : 1}}
*{box-sizing:border-box}
html,body{margin:0}
@media screen{body{padding:11mm 12mm 0}.ft,.page~.page{display:none}}
body{font-family:var(--font-student);color:var(--color-ink);font-size:12.5pt;line-height:1.3;${low ? "" : "background:#fff"}}
.art svg,.pimg svg,.pal svg{display:block;width:100%;height:100%}
.page{page-break-after:always;break-after:page;position:relative}
.page:last-of-type{page-break-after:auto;break-after:auto}
.page.fill{height:var(--ph);display:flex;flex-direction:column}
.hd{position:relative;display:flex;align-items:center;gap:12px;min-height:23mm;padding:9px 16px;margin:0 0 9px;border-radius:14px;${low ? "border:2pt solid #111" : "background:var(--color-forest-700);color:#fff"}}
.hd.pal-on{padding-right:31mm}
.hd .hdt{flex:1;min-width:0}
.hd .brand{font-family:var(--font-heading);font-weight:800;font-size:10pt;letter-spacing:.01em;${low ? "" : "color:var(--color-mustard-500)"}}
.hd h1{font-family:var(--font-heading);font-weight:800;font-size:23pt;margin:1px 0 0;line-height:1.05;letter-spacing:-.01em}
.hd .sub{font-family:var(--font-heading);font-weight:500;font-size:10pt;margin-top:2px;${low ? "" : "color:#D8EFDF"}}
.hd .lv{flex:none;display:flex;align-items:center;gap:7px;font-family:var(--font-heading);font-weight:700;font-size:10.5pt;padding:4px 12px;border-radius:99px;white-space:nowrap;${low ? "border:1.6pt solid #111" : "background:var(--color-mustard-500);color:var(--color-ink)"}}
.pips{display:inline-flex;gap:3px}
.pips i{width:9px;height:9px;border-radius:50%;border:1.4pt solid ${low ? "#111" : "var(--color-ink)"}}
.pips i.on{background:${low ? "#111 !important" : "var(--color-ink)"}}
.hd .pal{position:absolute;right:5px;bottom:-5px;width:28mm;height:28mm}
.name{display:flex;gap:10px;margin:0 0 8px;font-size:11pt;font-family:var(--font-heading);font-weight:600}
.name span{flex:1;border:1.4pt solid ${line};border-radius:10px;padding:7px 12px 6px;white-space:nowrap}
.can{display:flex;align-items:stretch;gap:8px;margin:0 0 9px;font-size:10.5pt;line-height:1.2}
.can b{flex:none;align-self:center;font-family:var(--font-heading);font-weight:800;font-size:12pt;margin-right:2px}
.can span{flex:1;display:flex;align-items:center;gap:7px;border-radius:10px;padding:5px 9px;${low ? "border:1.2pt solid #111" : "background:var(--color-mustard-100)"}}
.can span i{flex:none;width:15px;height:15px;border:1.5pt solid ${low ? "#111" : "var(--color-ink)"};border-radius:4px;${low ? "" : "background:#fff"}}
.words{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:9px;margin:0 0 9px}
.wd{text-align:center;border-radius:12px;padding:5px 4px 4px;font-weight:700;font-size:17pt;line-height:1.1;${low ? "border:1.4pt solid #111" : "background:var(--color-ivory-100)"}}
.wd .art{display:block;width:calc(21mm*var(--k));height:calc(21mm*var(--k));margin:0 auto 1px}
.n5 .wd .art{width:18mm;height:18mm}
.qs{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.q{break-inside:avoid;border:1.5pt solid ${line};border-radius:13px;padding:7px 10px 9px;min-width:0}
.q.wide{grid-column:1/-1}
.qt{display:flex;gap:8px;align-items:center;font-weight:700;font-size:13pt;line-height:1.2;margin-bottom:6px}
.n{flex:none;width:26px;height:26px;border-radius:50%;display:grid;place-items:center;font-family:var(--font-heading);font-weight:800;font-size:12pt;${low ? "border:1.6pt solid #111" : "background:var(--color-forest-700);color:#fff"}}
.qt .pimg{width:17mm;height:17mm;flex:none}
.opts{display:flex;gap:9px;flex-wrap:wrap;justify-content:center}
.opt{display:flex;align-items:center;gap:8px;border:1.6pt solid ${low ? "#111" : "var(--color-ink)"};border-radius:11px;padding:5px 13px 5px 9px;font-weight:700;font-size:15pt;${low ? "" : "background:#fff"}}
.opt.pic{padding:3px}
.opt .art{width:calc(20mm*var(--k));height:calc(20mm*var(--k));display:block}

.opt .dot{flex:none;width:17px;height:17px;border:1.6pt solid ${low ? "#111" : "var(--color-ink)"};border-radius:50%}
.opt.ans{${low ? "border-width:3.4pt" : "background:var(--color-sky-100);border-color:var(--color-sky-600);border-width:3pt"}}
.opt.ans .dot{background:${low ? "#111 !important" : "var(--color-sky-600)"};border-color:${low ? "#111" : "var(--color-sky-600)"}}
.tiles{display:flex;gap:7px;flex-wrap:wrap;margin:0 0 4px 34px}
.tl{border:1.5pt solid ${low ? "#111" : "var(--color-ink)"};border-radius:9px;padding:2px 13px;font-weight:700;font-size:15pt;${low ? "" : "background:var(--color-mustard-100)"}}
.rule{margin:0 0 0 34px;height:13mm;border-bottom:1.5pt solid ${low ? "#111" : "var(--color-ink)"};position:relative;font-size:19pt;font-weight:700;line-height:13mm}
.rule::before{content:"";position:absolute;left:0;right:0;top:48%;border-top:1pt dashed ${low ? "#777" : "var(--color-forest-500)"}}
.rule span{position:relative}
.cards{display:flex;gap:8px}
.sc{flex:1;display:flex;flex-direction:column;align-items:center;gap:3px;text-align:center;border:1.5pt solid ${low ? "#111" : "var(--color-ink)"};border-radius:11px;padding:5px 5px 6px;font-weight:700;font-size:11.5pt;line-height:1.15;${low ? "" : "background:#fff"}}
.sc .art{width:14mm;height:14mm}
.sc .box{margin-top:auto;width:26px;height:26px;border:1.6pt solid ${low ? "#111" : "var(--color-ink)"};border-radius:7px;display:grid;place-items:center;font-size:13pt;${low ? "" : "background:var(--color-mustard-100)"}}
.match{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;grid-template-rows:auto 13mm auto;justify-items:center;align-items:center}
.match .art{width:calc(19mm*var(--k));height:calc(19mm*var(--k));display:block}

.match .mp,.match .mw{display:flex;flex-direction:column;align-items:center;gap:3px}
.match .w{font-weight:700;font-size:16pt;border:1.5pt solid ${low ? "#111" : "var(--color-ink)"};border-radius:10px;padding:1px 16px;${low ? "" : "background:var(--color-mustard-100)"}}
.match .dt{width:11px;height:11px;border-radius:50%;background:${low ? "#111 !important" : "var(--color-ink)"}}
.wrow{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:12px}
.wc{display:flex;flex-direction:column;align-items:center;gap:2px;min-width:0}
.wc .art{width:calc(19mm*var(--k));height:calc(19mm*var(--k));display:block}
.wc .rule{margin:0;width:100%;height:11mm;line-height:11mm;text-align:center}
.draw{flex:1 1 0;min-height:30mm;margin-top:8px;display:flex;flex-direction:column;border:1.5pt solid ${line};border-radius:13px;padding:7px 10px 10px}
.draw .box{flex:1;border:1.4pt dashed ${low ? "#777" : "var(--color-ivory-300)"};border-radius:10px;margin:0 0 4px 34px}
.selfc{margin-top:auto;padding-top:8px;display:flex;align-items:center;justify-content:flex-end;gap:10px;font-family:var(--font-heading);font-weight:700;font-size:11pt}
.draw + .selfc{margin-top:0}
.qs.spread{flex:1 1 auto;align-content:space-evenly}
.selfc svg{width:9mm;height:9mm;display:block}
.score{font-family:var(--font-heading);font-weight:800;font-size:13pt;border-radius:99px;padding:5px 16px;margin-right:auto;${low ? "border:1.6pt solid #111" : "background:var(--color-mustard-500)"}}
.small{font-size:9pt;color:var(--color-ink-muted);font-weight:400}
.ft{position:fixed;bottom:0;left:0;right:0;display:flex;justify-content:space-between;gap:10px;font-size:7pt;color:var(--color-ink-muted);font-family:var(--font-body)}
.key{border-radius:12px;padding:8px 12px;margin:0 0 10px;font-size:11pt;${low ? "border:1.6pt solid #111" : "background:var(--color-mustard-100)"}}
.key h3{margin:0 0 4px;font-size:12pt;font-family:var(--font-heading)}
.key ul{margin:0;padding-left:18px}
h3.kh{font-family:var(--font-heading);font-weight:800;font-size:12.5pt;margin:10px 0 0}
table.k{border-collapse:collapse;width:100%;font-size:10.5pt;margin:4px 0 10px}
table.k td,table.k th{border-bottom:1pt solid ${line};padding:4px 8px;text-align:left;vertical-align:top}
table.k th{font-family:var(--font-heading);font-size:9.5pt;${low ? "border-bottom:1.6pt solid #111" : "background:var(--color-ivory-100)"}}
.cut{font-family:var(--font-heading);font-weight:500;font-size:10pt;color:var(--color-ink-muted);margin:0 0 2mm}
.fc-grid{display:grid;grid-template-columns:1fr 1fr;grid-auto-rows:${o.paper === "a4" ? "77mm" : "72mm"};gap:0}
.fc{border:1pt dashed #777;padding:4mm}
.fc .in{height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2mm;border-radius:6mm;border:${low ? "1.6pt solid #111" : "2.6mm solid var(--fc)"}}
.fc .art{width:40mm;height:40mm;display:block}
.fc b{font-size:38pt;line-height:1}
.fc .ex{font-size:11pt;color:var(--color-ink-muted)}
.story{flex:1;display:flex;flex-direction:column;justify-content:space-evenly;gap:4mm}
.rd{display:grid;grid-template-columns:var(--rs,44mm) 1fr;gap:9mm;align-items:center;break-inside:avoid;border-radius:16px;padding:3mm 7mm;${low ? "border:1.4pt solid #111" : "background:var(--color-ivory-100)"}}
.rd:nth-child(even){grid-template-columns:1fr var(--rs,44mm)}
.rd:nth-child(even) .art{order:2}
.rd .art{width:var(--rs,44mm);height:var(--rs,44mm);display:block}
.rd p{margin:0;font-size:30pt;font-weight:700;line-height:1.2}
.dense .rd{padding:1.5mm 6mm}.dense .rd p{font-size:25pt}
.sight{display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-family:var(--font-heading);font-weight:700;font-size:11pt;margin-top:5mm}
.sight span{font-family:var(--font-student);font-size:15pt;border:1.5pt solid ${low ? "#111" : "var(--color-ink)"};border-radius:9px;padding:1px 12px;${low ? "" : "background:var(--color-mustard-100)"}}
${low ? "*{color:#111!important;background:transparent!important}" : ""}
`; };

function doc(l: Lesson, o: PrintOpts, body: string, title: string): string {
  return `<!DOCTYPE html><html lang="${o.spelling}"><head><meta charset="utf-8"><title>${esc(title)}</title><style>${CSS(o)}</style></head><body class="${o.ink}">${body}
<div class="ft"><span>KayClass, ${esc(stamp(l))}${o.spelling === "en-US" ? ", American spelling" : ""}, ${o.paper === "a4" ? "A4" : "US Letter"}</span><span>${esc(reviewLabel(l))}</span></div></body></html>`;
}

const art = (key: string, o: PrintOpts, cls = "art") => `<span class="${cls}">${svg(key, { lowInk: o.ink === "lowink" })}</span>`;
const LEVEL_LABEL: Record<Level, string> = { support: "Level 1 · Support", core: "Level 2 · Core", challenge: "Level 3 · Challenge" };
const LEVEL_N: Record<Level, number> = { support: 1, core: 2, challenge: 3 };
const pips = (n: number) => `<span class="pips">${[1, 2, 3].map((i) => `<i${i <= n ? ' class="on"' : ""}></i>`).join("")}</span>`;
/** One of the four KayClass characters, chosen by lesson so a unit's sheets do not all look the same. Colour editions only. */
const pal = (l: Lesson, o: PrintOpts, shift = 0) => o.ink === "lowink" ? "" : `<span class="pal"><svg viewBox="0 0 100 100" aria-hidden="true"><image href="data:image/webp;base64,${PAL_WEBP[`pal${(l.sequence + shift) % 4}`]}" width="100" height="100"/></svg></span>`;

function header(l: Lesson, o: PrintOpts, title: string, tag?: string, level?: Level, shift = 0) {
  const p = pal(l, o, shift);
  return `<div class="hd${p ? " pal-on" : ""}"><div class="hdt"><div class="brand">KayClass</div><h1>${esc(title)}</h1><div class="sub">Grade ${l.grade} English, Unit ${l.unitId.split(".u")[1]}, Lesson ${l.id.split(".l")[1]}</div></div>${tag ? `<div class="lv">${level ? pips(LEVEL_N[level]) : ""}${esc(tag)}</div>` : ""}${p}</div>`;
}
const nameLine = `<div class="name"><span>Name</span><span style="flex:.5">Date</span></div>`;
const canDo = (l: Lesson) => `<div class="can"><b>I can</b>${l.objectives.map((x) => `<span><i></i>${esc(x.studentText)}</span>`).join("")}</div>`;
const FACE = (mouth: string) => `<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="17" fill="none" stroke="#1B1647" stroke-width="2.4"/><circle cx="14" cy="16" r="2.2" fill="#1B1647"/><circle cx="26" cy="16" r="2.2" fill="#1B1647"/><path d="${mouth}" fill="none" stroke="#1B1647" stroke-width="2.4" stroke-linecap="round"/></svg>`;
const selfCheck = (extra = "") => `<div class="selfc">${extra}<span>How did it go? Colour one face.</span>${FACE("M12 25 Q20 33 28 25")}${FACE("M13 27 H27")}${FACE("M12 29 Q20 22 28 29")}</div>`;

function itemHtml(it: Item, n: number, o: PrintOpts): string {
  const ans = !!o.answers;
  if (it.kind === "choice") {
    const picture = it.choices.some((c) => c.image);
    const opts = it.choices.map((c) => {
      const right = c.id === it.answerId || it.acceptedIds.includes(c.id);
      return `<div class="opt${picture ? " pic" : ""}${ans && right ? " ans" : ""}" ${picture ? `aria-label="${esc(altText(c.image!))}"` : ""}>${picture ? art(c.image!, o) : `<i class="dot"></i><span>${esc(c.text!)}</span>`}</div>`;
    }).join("");
    return `<div class="q"><div class="qt"><span class="n">${n}</span>${it.promptImage ? art(it.promptImage, o, "pimg") : ""}<span>${esc(it.prompt)}</span></div><div class="opts">${opts}</div></div>`;
  }
  if (it.kind === "build") {
    const tiles = dshuffle([...it.words, ...it.distractors], it.id).map((t) => `<span class="tl">${esc(t)}</span>`).join("");
    return `<div class="q wide"><div class="qt"><span class="n">${n}</span>${it.image ? art(it.image, o, "pimg") : ""}<span>${esc(it.prompt)}</span></div><div class="tiles">${tiles}</div><div class="rule"><span>${ans ? esc(joinTiles(it.words)) : "&nbsp;"}</span></div></div>`;
  }
  const order = dshuffle(it.steps.map((s) => s.id), it.id);
  const cards = order.map((id) => { const s = it.steps.find((x) => x.id === id)!; const idx = it.steps.findIndex((x) => x.id === id) + 1; return `<div class="sc">${s.image ? art(s.image, o) : ""}<span>${esc(s.text)}</span><span class="box">${ans ? idx : ""}</span></div>`; }).join("");
  return `<div class="q wide"><div class="qt"><span class="n">${n}</span><span>${esc(it.prompt)} <span class="small">Write 1, 2, 3 in the boxes.</span></span></div><div class="cards">${cards}</div></div>`;
}

/** Numbered items in a two-column grid. A half-width item that would sit alone in its row is widened so no row has a hole. */
function itemsHtml(items: Item[], o: PrintOpts): string {
  let col = 0;
  return items.map((it, i) => {
    let h = itemHtml(it, i + 1, o);
    if (it.kind !== "choice") { col = 0; return h; }
    const next = items[i + 1];
    if (col === 0 && (!next || next.kind !== "choice")) h = h.replace('<div class="q">', '<div class="q wide">'); else col = 1 - col;
    return h;
  }).join("");
}

function matchHtml(l: Lesson, n: number, o: PrintOpts): string {
  const vs = l.vocabulary.slice(0, 4); // never more than four pairs: keeps the page uncluttered
  const pics = dshuffle(vs, `${l.id}-m1`), words = dshuffleNotSame(vs, `${l.id}-m2`);
  const cols = pics.map((p, i) => `<div class="mp">${art(p.image, o)}<i class="dt"></i></div><span></span><div class="mw"><i class="dt"></i><span class="w">${esc(words[i].word)}</span></div>`).join("");
  return `<div class="q wide"><div class="qt"><span class="n">${n}</span><span>Draw a line from each picture to its word.${o.answers ? ` <span class="small">Each picture joins its own word: ${vs.map((v) => esc(v.word)).join(", ")}.</span>` : ""}</span></div><div class="match">${cols}</div></div>`;
}

function vocabStrip(l: Lesson, o: PrintOpts) {
  return `<div class="words${l.vocabulary.length > 4 ? " n5" : ""}">${l.vocabulary.map((v) => `<div class="wd">${art(v.image, o)}${esc(v.word)}</div>`).join("")}</div>`;
}
/** Core pages are mostly choices; a copy-the-word task from the lesson's own picture words gives them real writing practice. */
const writeRow = (n: number, l: Lesson, o: PrintOpts) => `<div class="q wide" style="margin-top:8px"><div class="qt"><span class="n">${n}</span><span>Write the word under each picture.${o.answers ? ` <span class="small">Accept the lesson word: ${l.vocabulary.slice(0, 4).map((v) => esc(v.word)).join(", ")}.</span>` : ""}</span></div><div class="wrow">${l.vocabulary.slice(0, 4).map((v) => `<div class="wc">${art(v.image, o)}<div class="rule"><span>${o.answers ? esc(v.word) : "&nbsp;"}</span></div></div>`).join("")}</div></div>`;
const drawBox = (n: number, o: PrintOpts) => `<div class="draw"><div class="qt"><span class="n">${n}</span><span>Draw one thing from today. Write its name.${o.answers ? ` <span class="small">Accept any lesson word, drawn and labelled.</span>` : ""}</span></div><div class="box"></div><div class="rule"><span>&nbsp;</span></div></div>`;

/** The picture-to-word matching task closes the Level 1 page, unless that page already carries more than four tasks. */
const hasMatching = (l: Lesson, lv: Level) => lv === "support" && l.practice.filter((i) => i.level === "support").length <= 4;

export function worksheetPages(l: Lesson, o: PrintOpts): string {
  const levels: Level[] = ["support", "core", "challenge"];
  return levels.map((lv, li) => {
    const items = l.practice.filter((i) => i.level === lv);
    let n = 0;
    const match = hasMatching(l, lv);
    const body = itemsHtml(items, o) + (match ? matchHtml(l, items.length + 1, o) : ""); n = items.length + (match ? 1 : 0);
    const roomy = lv !== "support" && items.every((i) => i.kind === "choice");
    return `<section class="page fill">${header(l, o, l.title, LEVEL_LABEL[lv], lv, li)}${nameLine}${canDo(l)}${lv === "support" ? vocabStrip(l, o) : ""}<div class="qs${!roomy && lv !== "support" ? " spread" : ""}">${body}</div>${roomy ? writeRow(++n, l, o) + drawBox(++n, o) : ""}${selfCheck()}</section>`;
  }).join("");
}
export function worksheetDoc(l0: Lesson, o: PrintOpts): string {
  const l = localizeLesson(l0, o.spelling);
  return doc(l0, o, worksheetPages(l, o), `${l.title} · worksheet`);
}

export function assessmentDoc(l0: Lesson, o: PrintOpts): string {
  const l = localizeLesson(l0, o.spelling);
  const body = `<section class="page fill">${header(l, o, `Check: ${l.title}`, o.answers ? "Teacher copy" : "Show what you know", undefined, 3)}${nameLine}${canDo(l)}<div class="qs">${itemsHtml(l.assessment, o)}</div>${selfCheck(`<span class="score">Score &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / ${l.assessment.length}</span>`)}</section>`;
  return doc(l0, o, body, `${l.title} · assessment`);
}

const FC_COLOURS = ["#5A31D6", "#F03A2E", "#3DAA45", "#FFC21A"];
export function flashcardsDoc(l0: Lesson, o: PrintOpts): string {
  const l = localizeLesson(l0, o.spelling);
  const cards = l.vocabulary.map((v, i) => `<div class="fc" style="--fc:${FC_COLOURS[i % 4]}"><div class="in">${art(v.image, o)}<b>${esc(v.word)}</b><span class="ex">${esc(v.example)}</span></div></div>`);
  const per = 6; const pages: string[] = [];
  for (let i = 0; i < cards.length; i += per) pages.push(`<section class="page">${header(l, o, `${l.title}: flashcards`)}<div class="cut">Cut along the dashed lines. Laminate the cards to use them again.</div><div class="fc-grid">${cards.slice(i, i + per).join("")}</div></section>`);
  return doc(l0, o, pages.join(""), `${l.title} · flashcards`);
}

export function readingDoc(l0: Lesson, o: PrintOpts): string {
  const l = localizeLesson(l0, o.spelling);
  const rows = l.reading.sentences.map((s, i) => `<div class="rd">${l.reading.images[i] ? art(l.reading.images[i], o) : "<span></span>"}<p>${esc(s)}</p></div>`).join("");
  const ns = l.reading.sentences.length;
  const body = `<section class="page fill${ns > 3 ? " dense" : ""}">${header(l, o, l.reading.title, "Reading page", undefined, 1)}${nameLine}<div class="story" style="--rs:${ns <= 3 ? 44 : ns === 4 ? 34 : 27}mm">${rows}</div><div class="sight">Words to know by sight ${l.reading.sightWords.map((w) => `<span>${esc(w)}</span>`).join("")}</div></section>`;
  return doc(l0, o, body, `${l.title} · reading page`);
}

/** Teacher answer key: worksheet answers for every level, assessment answers, objectives mapping and marking criteria. */
export function answerKeyDoc(l0: Lesson, o: PrintOpts): string {
  const l = localizeLesson(l0, o.spelling);
  const ao = { ...o, answers: true };
  const objText = new Map(l.objectives.map((x) => [x.id, x.text]));
  const answerText = (it: Item): string => it.kind === "choice" ? (it.choices.find((c) => c.id === it.answerId)!.text ?? altText(it.choices.find((c) => c.id === it.answerId)!.image!)) : it.kind === "build" ? [joinTiles(it.words), ...it.acceptedAlternatives.map(joinTiles)].join("  or  ") : it.steps.map((s, i) => `${i + 1}. ${s.text}`).join("  ");
  const table = (title: string, items: Item[]) => `<h3 class="kh">${esc(title)}</h3><table class="k"><tr><th>#</th><th>Question</th><th>Answer</th><th>Objective</th></tr>${items.map((it, i) => `<tr><td>${i + 1}</td><td>${esc(it.prompt)}</td><td><b>${esc(answerText(it))}</b><br><span class="small">${esc(it.explanation)}</span></td><td class="small">${esc(objText.get(it.objectiveId) ?? "")}</td></tr>`).join("")}</table>`;
  const levels: Level[] = ["support", "core", "challenge"];
  const first = `<section class="page">${header(l, ao, `Answer key: ${l.title}`, "Teacher copy")}
    <div class="key"><h3>Marking criteria</h3><ul>${l.teacher.assessmentCriteria.map((c) => `<li>${esc(c)}</li>`).join("")}</ul></div>
    ${table("Check (assessment)", l.assessment)}
    ${levels.map((lv) => table(`Worksheet · ${LEVEL_LABEL[lv]}${hasMatching(l, lv) ? " (+ matching: each picture to its own word)" : ""}`, l.practice.filter((i) => i.level === lv))).join("")}
    <p class="small">Both British and American spellings are accepted wherever a lesson uses a variant. Where a sentence has more than one correct order, all are listed.</p></section>`;
  const sheets = worksheetPages(l, ao) + `<section class="page">${header(l, ao, `Check: ${l.title}`, "Teacher copy")}<div class="qs">${itemsHtml(l.assessment, ao)}</div></section>`;
  return doc(l0, o, first + sheets, `${l.title} · answer key`);
}
