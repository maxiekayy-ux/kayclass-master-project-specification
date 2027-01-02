/**
 * In-house "game worksheets": one fun, different activity per lesson, built from the canonical lesson data and the KayClass
 * picture library, rendered to A4 PDF with Playwright. No external tools. Output goes to apps/web/public/premium.
 * Formats: match, word search, board game, maze, sentence scramble, missing letters. Run after build:resources.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import JSZip from "jszip";
import { PDFDocument } from "pdf-lib";
import { lessons } from "@kayclass/content";
import { cssVariables } from "@kayclass/design-tokens";
import { fontFaceCss } from "@kayclass/render/fonts";
import { playwright } from "./lib/pw";
import { PAL_WEBP } from "../packages/art/src/pals-data";
import { svg as artSvg } from "../packages/art/src/index";

const OUT = "apps/web/public/premium";
mkdirSync(OUT, { recursive: true });
const NAVY = "#1F2A5A";
const THEMES = [
  { bg: "#FFF7DA", main: "#F59E0B", soft: "#FFE9A8", ink: "#6B4A00" },
  { bg: "#EAF8F3", main: "#1FA08A", soft: "#C8EDE3", ink: "#0B5A4C" },
  { bg: "#F4EFFF", main: "#7B5FE0", soft: "#DDD2FA", ink: "#3F2A9A" },
  { bg: "#FFEFEA", main: "#F26B5B", soft: "#FFD5CD", ink: "#8A2A1E" },
  { bg: "#EAF3FF", main: "#1F74E0", soft: "#C6DEFB", ink: "#0F3F85" },
  { bg: "#FFEFF7", main: "#D6338F", soft: "#FAC9E2", ink: "#7C1555" },
];
/** Colour means one thing: the unit. Same unit colours as the site and the pack covers; navy is the ink. */
const UNIT_COL: Record<number, string> = { 1: "#6B3FEA", 2: "#E8453C", 3: "#1F74E0", 4: "#0E8F7E", 5: "#D6338F", 6: "#C77D00", 7: "#2E8B3E" };
const mix = (hex: string, pct: number) => { const n = parseInt(hex.slice(1), 16), c = [n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.round(v + (255 - v) * (1 - pct))); return `#${c.map((v) => v.toString(16).padStart(2, "0")).join("")}`; };
const themeFor = (unit: number) => ({ bg: "#FFFFFF", main: UNIT_COL[unit], soft: mix(UNIT_COL[unit], 0.14), ink: NAVY });
let ACC = ["#E8453C", "#E8453C", "#E8453C", "#E8453C"];
const useUnit = (unit: number) => { ACC = [UNIT_COL[unit], UNIT_COL[unit], UNIT_COL[unit], UNIT_COL[unit]]; };
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
const imgCache = new Map<string, string>();
const COLOUR_WORDS = ["red", "blue", "green", "yellow"];
const img = (w: string) => { if (COLOUR_WORDS.includes(w) && !imgCache.has(w)) imgCache.set(w, `data:image/svg+xml;utf8,${encodeURIComponent(artSvg(`swatch:${w}`))}`); if (!imgCache.has(w)) imgCache.set(w, `data:image/png;base64,${readFileSync(`packages/art/assets/${w}.png`).toString("base64")}`); return imgCache.get(w)!; };
const pal = (i: number) => `data:image/webp;base64,${PAL_WEBP[`pal${i % 4}`]}`;
const STK = (n: string) => `data:image/webp;base64,${readFileSync(`apps/web/public/templates/sticker-${n}.webp`).toString("base64")}`;
let seed = 7;
const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const shuffle = <T,>(a: T[]): T[] => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const same = (a: string[], b: string[]) => a.every((x, i) => x === b[i]);
const shuffled = <T extends string>(a: T[]): T[] => { let b = shuffle(a); for (let k = 0; k < 20 && same(a, b); k++) b = shuffle(a); return b; };

interface L { unit: number; k: number; n: number; fam: string; words: string[]; title: string; sentences: string[]; theme: (typeof THEMES)[number]; ti: number; mascot: number }
const suffix = (ws: string[]) => { let s = ws[0]; for (const w of ws) while (!w.endsWith(s)) s = s.slice(1); return s; };
const LS: L[] = [];
for (const l of lessons as any[]) {
  const m = /^g1\.u(\d)\./.exec(l.id); const unit = m ? +m[1] : 0;
  if (unit < 1 || unit > 7) continue;
  const k = +(/\.l(\d+)$/.exec(l.id)?.[1] ?? 1);
  const words: string[] = l.vocabulary.slice(0, 4).map((v: any) => v.word);
  const fam0 = suffix(words), fam = fam0.length >= 2 ? fam0 : ""; // a word family only when the four words really share one
  const sc = (t: string) => { const x = t.endsWith(".") ? t : `${t}.`; return x[0] + x.slice(1).toLowerCase(); };
  const sentences = [...new Map([sc(l.title), ...l.vocabulary.map((v: any) => String(v.example))].filter((t) => /^[A-Z].*\.$/.test(t)).map((t) => [t.toLowerCase(), t])).values()];
  const pm = /^The (\w+) is (on|in) the (\w+)\.$/i.exec(sentences[0] ?? "");
  // Extra "The X is on the Y." sentences are only made from words that read as singular nouns: "The men is" or "The run is" would be wrong.
  const NOT_NOUN = new Set(["ten", "men", "hot", "run", "fun", "wag", "hop", "red", "nap", "clap"]);
  if (pm) for (const w of words) if (w !== pm[1].toLowerCase() && w !== pm[3].toLowerCase() && !NOT_NOUN.has(w)) sentences.push(`The ${w} is ${pm[2]} the ${pm[3].toLowerCase()}.`);
  // Hand-written sentences for lessons whose words cannot all fill the pattern, so every lesson still has three.
  const EXTRA: Record<string, string[]> = {
    "g1.u2.l5": ["Ten men are in the den.", "A hen is in the den."],
    "g1.u3.l3": ["We run in the sun.", "The sun is fun."],
    "g1.u3.l4": ["A dog can wag."],
    "g1.u4.l2": ["I can hop."],
    "g1.u4.l3": ["The bed is red."],
    "g1.u4.l4": ["I can clap.", "I can nap."],
  };
  sentences.push(...(EXTRA[l.id] ?? []));
  const uniq = [...new Map(sentences.map((t) => [t.toLowerCase(), t])).values()];
  sentences.length = 0; sentences.push(...uniq);
  LS.push({ unit, k, n: l.sequence, fam, words, title: l.title, sentences, theme: themeFor(unit), ti: ((l.sequence % 6) + 6) % 6, mascot: l.sequence % 4 });
}
const slug = (s: string) => s.replace(/[^A-Za-z0-9]+/g, "-").replace(/^-|-$/g, "");
const onset = (w: string, fam: string) => { if (fam) return w.slice(0, w.length - fam.length); const i = w.search(/[aeiou]/); return w.slice(0, Math.max(1, i)); };
const rime = (w: string, fam: string) => w.slice(onset(w, fam).length);
/** Tile text: lowercase, except the pronoun I and names, which keep their capital. */
const lowTok = (t: string) => (/^(I|I'm|Pat)$/.test(t) ? t : t.toLowerCase());
const wsFile = (l: { unit: number; n: number; fam: string; title: string }) => `KayClass-Game-U${l.unit}-L${l.n}-${l.fam ? l.fam + "-" : ""}${slug(l.title)}.pdf`;

/** Flat 2D scene card (polka panel, ground band, characters and lesson pictures in hard-shadow badges). No gradients. */
function scene(o: { bg: string; pals: number[]; objs: string[]; w: number; h: number; x: number; y: number }): string {
  const PH = 80, OS = 31, GAP = 3, n = o.pals.length + o.objs.length, ratio = o.w / o.h;
  const k = Math.min(1, (ratio * 100 - 10) / (o.pals.length * 0.8 * PH + o.objs.length * OS + (n - 1) * GAP));
  const ph = PH * k, os = OS * k, ground = mix(o.bg, 0.55).replace(/^#/, "#"), items: string[] = [];
  for (let i = 0; i < Math.max(o.pals.length, o.objs.length); i++) {
    if (o.objs[i]) items.push(`<span style="flex:none;width:${os}cqh;height:${os}cqh;border-radius:50%;background:#fff;border:0.9cqh solid ${NAVY};display:grid;place-items:center;margin-bottom:${i % 2 ? 30 : 14}cqh;box-shadow:1.2cqh 1.2cqh 0 ${NAVY}"><img src="${img(o.objs[i])}" style="width:74%;height:74%;object-fit:contain"></span>`);
    if (o.pals[i] !== undefined) items.push(`<img src="${pal(o.pals[i])}" style="flex:none;width:${ph}cqh;height:${ph}cqh;margin:0 ${-0.1 * ph}cqh">`);
  }
  return `<div class="scene" style="position:absolute;left:${o.x}px;top:${o.y}px;width:${o.w}px;height:${o.h}px;border-radius:22px;overflow:hidden;container-type:size;background-color:${o.bg};background-image:radial-gradient(circle,rgba(255,255,255,.22) 1cqh,transparent 1.1cqh);background-size:8cqh 8cqh;border:3px solid ${NAVY}">
    <div style="position:absolute;width:70cqh;height:70cqh;border-radius:50%;background:rgba(255,255,255,.16);left:-14cqh;top:-22cqh"></div>
    <div style="position:absolute;left:0;right:0;bottom:0;height:17cqh;background:${ground === o.bg ? o.bg : `color-mix(in srgb,${o.bg} 72%,${NAVY})`}"></div>
    <div style="position:absolute;left:0;right:0;bottom:7cqh;display:flex;justify-content:center;align-items:flex-end;gap:${GAP * k}cqh">${items.join("")}</div></div>`;
}
const head = (colour: string, eyebrow: string, title: string, sc: string) => `<div class="eyebrow" style="color:${colour}">${esc(eyebrow)}</div><h1>${esc(title)}</h1>${sc}
  <div class="nd"><b>Name</b><i></i><b style="margin-left:26px">Date</b><i style="width:150px"></i></div>`;
const stars = (n = 3) => [...Array(n)].map(() => `<svg viewBox="0 0 100 100" width="40" height="40"><path d="M50 4 L62 38 L96 38 L68 60 L79 94 L50 73 L21 94 L32 60 L4 38 L38 38 Z" fill="#fff" stroke="${NAVY}" stroke-width="5" stroke-linejoin="round"/></svg>`).join("");
const foot = (text: string) => `<div class="foot"><span>${esc(text)}</span>${stars()}<em><b>Kay</b>Class</em></div><div class="copy">Grade 1 English · Free to print for your own classroom</div>`;
const shell = (l: L, body: string) => `<section class="pg">
  ${head(l.theme.main, l.fam ? `UNIT ${l.unit}  ·  WORD FAMILY -${l.fam}` : `UNIT ${l.unit}  ·  LESSON ${l.k}`, l.title, scene({ bg: l.theme.main, pals: [l.mascot, (l.mascot + 1) % 4], objs: [l.words[0], l.words[1]], x: 448, y: 30, w: 306, h: 150 }))}
  ${body}${foot(l.fam ? `I can read -${l.fam} words! Colour a star:` : "I can read today's words! Colour a star:")}</section>`;
const sec = (n: number, t: string, hint: string, top: number, c: string) => `<div class="sec" style="top:${top}px"><span style="background:${c}">${n}</span><h2>${esc(t)}</h2><em>${esc(hint)}</em></div>`;
const ab = (x: number, y: number, w: number, h: number, extra = "", inner = "") => `<div style="position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h}px;${extra}">${inner}</div>`;

// ---------- answer keys: every format records its solution here while it is built ----------
const ANS: Record<number, { how: string; html: string }> = {};
const tile = (l: L, w: string, plain = false) => { const o = plain ? "" : onset(w, l.fam), c = UNIT_COL[l.unit]; return `<div style="display:flex;align-items:center;gap:6px;border:2px solid ${c};border-radius:14px;padding:3px 10px 3px 6px;font:700 20px var(--font-heading);color:${NAVY};background:#fff"><img src="${img(w)}" style="width:34px;height:34px;object-fit:contain"><span><span style="color:${c};text-decoration:underline">${esc(o)}</span>${esc(plain ? w : rime(w, l.fam))}</span></div>`; };
const tiles = (l: L, plain = false) => `<div style="display:flex;flex-wrap:wrap;gap:8px">${l.words.map((w) => tile(l, w, plain)).join("")}</div>`;
const note = (t: string) => `<div style="margin-top:8px;font:600 14px/18px var(--font-student);color:#555B7A">${t}</div>`;

// ---------- formats ----------
function match(l: L) {
  const ws = l.words, order = shuffled(ws), T = l.theme;
  ANS[l.n] = { how: "Match, then missing letters", html: tiles(l) + note("Part 1: each picture joins the word that names it. Part 2: the coloured letters are the ones to write.") };
  let h = sec(1, "Draw a line from each picture to its word.", "Say each word out loud.", 232, ACC[0]);
  ws.forEach((w, i) => {
    const y = 290 + i * 100;
    h += ab(60, y, 84, 84, `border-radius:50%;background:#fff;border:4px solid ${NAVY}`, `<img class="fit" src="${img(w)}">`);
    h += ab(152, y + 36, 14, 14, `border-radius:50%;background:${NAVY}`);
    h += ab(628, y + 36, 14, 14, `border-radius:50%;background:${NAVY}`);
    h += ab(472, y + 12, 150, 60, `border-radius:30px;background:#fff;border:4px solid ${ACC[i]};font:700 32px var(--font-heading);color:${NAVY};text-align:center;line-height:52px`, esc(order[i]));
  });
  h += sec(2, "Add the missing letters.", "Use the letter bank.", 696, ACC[1]);
  ws.forEach((w, i) => {
    const x = 40 + i * 182, o = onset(w, l.fam);
    h += ab(x, 744, 166, 196, `background:#fff;border:4px solid ${ACC[i]};border-radius:22px`);
    h += ab(x + 38, 752, 90, 90, `border-radius:50%;background:${T.soft}`, `<img class="fit" src="${img(w)}">`);
    h += ab(x + 6, 866, 154, 56, `display:flex;gap:6px;justify-content:center;align-items:center;font:700 34px var(--font-heading);color:${NAVY}`, `${[...o].map(() => `<span style="width:34px;height:42px;border-bottom:4px solid ${NAVY};display:inline-block"></span>`).join("")}<span>${rime(w, l.fam)}</span>`);
  });
  return h + ab(160, 950, 474, 36, `text-align:center;font:700 22px/30px var(--font-heading);color:${T.ink};background:${T.soft};border-radius:18px`, `Letter bank:  ${shuffled(ws.map((w) => onset(w, l.fam))).join("   ")}`);
}
function search(l: L) {
  const T = l.theme, ws = l.words.map((w) => w.toUpperCase()), R = 7, C = 8;
  const DIRS = [[0, 1], [0, -1], [1, 0], [-1, 0], [1, 1], [-1, -1], [1, -1], [-1, 1]];
  const count = (g: string[][], w: string) => { let n = 0; for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) for (const [dr, dc] of DIRS) { let ok = true; for (let i = 0; i < w.length && ok; i++) { const rr = r + dr * i, cc = c + dc * i; ok = rr >= 0 && rr < R && cc >= 0 && cc < C && g[rr][cc] === w[i]; } if (ok) n++; } return n; };
  let g: string[][] = [];
  for (let attempt = 0; attempt < 400; attempt++) {
    g = Array.from({ length: R }, () => Array(C).fill(""));
    const put = (w: string, r: number, c: number, dr: number, dc: number) => [...w].forEach((ch, i) => { g[r + dr * i][c + dc * i] = ch; });
    put(ws[0], 0, 0, 0, 1); put(ws[1], 2, C - ws[1].length, 0, 1); put(ws[2], 4, 1, 0, 1); put(ws[3], 1, 0, 1, 0);
    const pool = "ABCDEFGHIJKLMNOPRSTUVWY";
    for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) if (!g[r][c]) g[r][c] = pool[Math.floor(rnd() * pool.length)];
    // every hidden word appears exactly once, and no real target word appears by accident
    if (ws.every((w) => count(g, w) === 1)) break;
  }
  const place: number[][] = [[0, 0, 0, 1], [2, C - ws[1].length, 0, 1], [4, 1, 0, 1], [1, 0, 1, 0]], hit = new Set<string>(), where: string[] = [];
  place.forEach(([r, c, dr, dc], i) => { for (let k = 0; k < ws[i].length; k++) hit.add(`${r + dr * k},${c + dc * k}`); where.push(`${ws[i]}: row ${r + 1}, column ${c + 1}, ${dr ? "down" : "across"}`); });
  const uc = UNIT_COL[l.unit];
  ANS[l.n] = { how: "Word search", html: `<div style="display:flex;gap:14px;align-items:center"><div style="display:grid;grid-template-columns:repeat(${C},17px);border:2px solid ${NAVY};border-radius:6px;flex:none">${g.map((row, r) => row.map((ch, c) => `<span style="width:17px;height:17px;font:700 12px/17px var(--font-heading);text-align:center;${hit.has(`${r},${c}`) ? `background:${uc};color:#fff` : "color:#8A8FB5"}">${ch}</span>`).join("")).join("")}</div><div>${where.map((t) => `<div>${t}</div>`).join("")}</div></div>` };
  const cs = 56, GX = Math.round((794 - cs * C) / 2); let h = sec(1, l.fam ? `Find the 4 hidden -${l.fam} words.` : "Find the 4 words for the pictures.", "Look across and down!", 232, ACC[0]);
  h += ab(GX - 5, 288, cs * C, cs * R, `background:#fff;border:5px solid ${NAVY};border-radius:16px;box-sizing:content-box`);
  g.forEach((row, r) => row.forEach((ch, c) => { h += ab(GX + c * cs, 288 + r * cs, cs, cs, `font:700 32px var(--font-heading);color:${NAVY};text-align:center;line-height:${cs}px;border:1px solid ${T.soft};box-sizing:border-box`, ch); }));
  h += sec(2, "Write the words you found.", "Then colour the picture.", 722, ACC[1]);
  l.words.forEach((w, i) => {
    const x = 40 + i * 182;
    h += ab(x, 772, 166, 200, `background:#fff;border:4px solid ${ACC[i]};border-radius:22px`);
    h += ab(x + 30, 780, 106, 106, `border-radius:50%;background:${T.soft}`, `<img class="fit" src="${img(w)}">`);
    h += ab(x + 16, 930, 134, 0, `border-top:4px solid ${ACC[i]}`);
  });
  return h;
}
function board(l: L) {
  const T = l.theme, CX = [100, 300, 500, 700], RY = [335, 485, 635], seq = [0, 1, 2, 3, 0, 1, 2, 3, 0, 1];
  ANS[l.n] = { how: "Board game", html: tiles(l, true) + note("The race has no single answer: children read the word on each stone as they move. Part 2: write the word for each picture (shown above).") };
  let h = sec(1, "Roll a die. Read the word to move on!", "Use a counter. Take turns.", 232, ACC[0]);
  const line = (x1: number, y1: number, x2: number, y2: number) => ab(Math.min(x1, x2) - 7, Math.min(y1, y2) - 7, Math.abs(x2 - x1) + 14, Math.abs(y2 - y1) + 14, `--ov:1;background:${T.soft};border-radius:7px`);
  for (const y of RY) h += line(100, y, 700, y);
  h += line(700, 335, 700, 485) + line(100, 485, 100, 635);
  const pos: Record<number, [number, number]> = {};
  for (let i = 0; i < 4; i++) { pos[1 + i] = [CX[i], RY[0]]; pos[5 + i] = [CX[3 - i], RY[1]]; pos[9 + i] = [CX[i], RY[2]]; }
  for (let n = 2; n <= 11; n++) {
    const [x, y] = pos[n], c = ACC[(n - 2) % 4], w = l.words[seq[n - 2]];
    h += ab(x - 50, y - 50, 100, 100, `--ov:1;border-radius:50%;background:${c};border:5px solid #fff;box-shadow:0 0 0 3px ${NAVY};font:700 ${w.length > 4 ? 25 : 30}px var(--font-heading);color:#fff;text-align:center;line-height:90px`, esc(w));
    h += ab(x - 56, y - 56, 32, 32, `--ov:1;border-radius:50%;background:#fff;border:3px solid ${c};font:700 14px var(--font-student);color:${NAVY};text-align:center;line-height:26px`, String(n));
  }
  h += ab(50, 285, 100, 100, `border-radius:50%;background:#fff;border:5px solid ${NAVY}`, `<img class="fit" src="${pal(l.mascot)}">`) + ab(55, 392, 90, 28, `border-radius:14px;background:${NAVY};color:#fff;font:700 15px var(--font-heading);text-align:center;line-height:28px`, "START");
  h += ab(650, 585, 100, 100, `border-radius:50%;background:#FFC83D;border:5px solid ${NAVY}`, `<img class="fit" src="${STK("trophy")}" style="padding:12px">`) + ab(655, 552, 90, 28, `border-radius:14px;background:${NAVY};color:#fff;font:700 15px var(--font-heading);text-align:center;line-height:28px`, "FINISH");
  h += sec(2, "Write the word for each picture.", "Use words from the race.", 722, ACC[1]);
  l.words.forEach((w, i) => {
    const x = 40 + i * 182;
    h += ab(x, 776, 166, 190, `background:#fff;border:4px solid ${ACC[i]};border-radius:22px`) + ab(x + 28, 788, 109, 109, `border-radius:50%;background:${T.bg}`, `<img class="fit" src="${img(w)}">`) + ab(x + 18, 936, 130, 0, `border-top:4px solid ${ACC[i]}`);
  });
  return h;
}
const DIST = ["cat", "hat", "dog", "pig", "sun", "bed", "map", "pen", "bag", "fox", "cup", "egg", "bus", "web", "zip", "van", "jam", "kid", "wet", "yes", "box", "lip", "gum", "fix"];
function maze(l: L) {
  const T = l.theme, cols = 4, rows = 5, cw = 168, ch = 112, x0 = 61, y0 = 282;
  const path: [number, number][] = [[0, 0], [1, 0], [2, 0], [2, 1], [1, 1], [1, 2], [1, 3], [2, 3], [3, 3], [3, 4]];
  const isPath = (c: number, r: number) => path.findIndex(([a, b]) => a === c && b === r);
  const d = shuffle(DIST.filter((w) => !l.words.includes(w) && (!l.fam || !w.endsWith(l.fam)))); let di = 0;
  let h = sec(1, l.fam ? `Help me get home! Follow the -${l.fam} words.` : `Follow the path: ${l.words.join(", ")}.`, "Colour the path.", 232, ACC[0]);
  const mz: string[][] = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const k = isPath(c, r), x = x0 + c * cw, y = y0 + r * ch;
    let inner = "", bg = "#fff";
    if (k === 0) { bg = T.soft; inner = `<img class="fit" src="${pal(l.mascot)}" style="width:70px;height:70px;margin:6px auto;display:block"><b style="font:700 13px var(--font-heading);color:${NAVY}">START</b>`; }
    else if (k === path.length - 1) { bg = "#FFE9A8"; inner = `<img class="fit" src="${STK("trophy")}" style="width:70px;height:70px;margin:6px auto;display:block"><b style="font:700 13px var(--font-heading);color:${NAVY}">HOME</b>`; }
    else inner = esc(k > 0 ? l.words[(k - 1) % 4] : d[di++ % d.length]);
    (mz[r] ??= [])[c] = k === 0 ? "GO" : k === path.length - 1 ? "HOME" : inner;
    h += ab(x, y, cw - 14, ch - 14, `background:${bg};border:4px solid ${NAVY};border-radius:20px;text-align:center;font:700 32px var(--font-heading);color:${NAVY};display:flex;flex-direction:column;justify-content:center;align-items:center`, inner);
  }
  const uc = UNIT_COL[l.unit], route = ["START", ...path.slice(1, -1).map((_, i) => l.words[i % 4]), "HOME"];
  ANS[l.n] = { how: "Maze", html: `<div style="display:flex;gap:14px;align-items:center"><div style="display:grid;grid-template-columns:repeat(${cols},58px);border:2px solid ${NAVY};border-radius:6px;flex:none">${mz.map((row, r) => row.map((t, c) => `<span style="width:58px;height:22px;font:700 12px/22px var(--font-heading);text-align:center;${isPath(c, r) >= 0 ? `background:${uc};color:#fff` : "color:#8A8FB5"}">${t}</span>`).join("")).join("")}</div><div>Path, in order:<br><b>${route.join(" → ")}</b></div></div>` };
  h += sec(2, "Write two of the words you walked past.", "Say them as you write.", 858, ACC[1]);
  h += ab(60, 940, 300, 0, `border-top:4px solid ${ACC[1]}`) + ab(430, 940, 300, 0, `border-top:4px solid ${ACC[2]}`);
  return h;
}
function scramble(l: L) {
  const T = l.theme, ss = l.sentences.slice(0, 3);
  ANS[l.n] = { how: "Sentence scramble", html: ss.map((t, i) => `<div style="font:700 19px/26px var(--font-heading)">${i + 1}. ${esc(t)}</div>`).join("") + note("Part 2 is a drawing: any picture of a sentence is fine.") };
  let h = sec(1, "Put the words in order. Write it down.", "Read it to a friend.", 232, ACC[0]);
  ss.forEach((s, i) => {
    const y = 290 + i * 190, ws = s.replace(/\.$/, "").split(" "), first = ws[0], low = ws.map((w, k) => (k === 0 ? w : lowTok(w))).map((w, k, a) => (k === a.length - 1 && /\.$/.test(s) ? `${w}.` : w));
    void first;
    const low0 = s.toLowerCase(), pic = [...l.words].sort((a, b) => (low0.indexOf(a) < 0 ? 99 : low0.indexOf(a)) - (low0.indexOf(b) < 0 ? 99 : low0.indexOf(b)))[0];
    h += ab(40, y, 714, 172, `background:#fff;border:4px solid ${ACC[i]};border-radius:24px`);
    h += ab(54, y + 14, 80, 80, `border-radius:50%;background:${T.soft}`, `<img class="fit" src="${img(pic)}">`);
    h += `<div style="position:absolute;left:150px;top:${y + 20}px;width:590px;display:flex;flex-wrap:wrap;gap:10px">${shuffled(low).map((w) => `<span style="border:3px dashed ${ACC[i]};border-radius:14px;padding:6px 14px;font:700 28px var(--font-heading);color:${NAVY};background:${T.bg}">${esc(w)}</span>`).join("")}</div>`;
    h += ab(60, y + 122, 660, 0, `border-top:4px solid ${ACC[i]}`);
  });
  h += sec(2, "Draw the sentence you like best.", "Add colour!", 866, ACC[1]);
  h += ab(40, 914, 714, 84, `border:4px dashed ${T.main};border-radius:18px`);
  return h;
}
function missing(l: L) {
  const T = l.theme;
  ANS[l.n] = { how: "Missing letters", html: tiles(l) + note("Part 1: the coloured letters are the ones to write. Part 2: colour the word that names each picture (the word shown above).") };
  let h = sec(1, "Say the picture. Write the missing letters.", l.fam ? "Use the family -" + l.fam + "." : "Listen for the first sound.", 232, ACC[0]);
  l.words.forEach((w, i) => {
    const y = 288 + i * 112, o = onset(w, l.fam);
    h += ab(40, y, 714, 98, `background:#fff;border:4px solid ${ACC[i]};border-radius:49px`);
    h += ab(54, y + 8, 82, 82, `border-radius:50%;background:${T.soft}`, `<img class="fit" src="${img(w)}">`);
    h += ab(160, y + 12, 560, 74, `display:flex;gap:10px;align-items:center;font:700 54px var(--font-heading);color:${NAVY}`, `${[...o].map(() => `<span style="width:56px;height:62px;border-bottom:5px solid ${ACC[i]};display:inline-block"></span>`).join("")}<span>${rime(w, l.fam)}</span>`);
  });
  h += sec(2, "Colour the word that matches the picture.", "Circle it!", 736, ACC[1]);
  l.words.forEach((w, i) => {
    const x = 40 + i * 182, opts = shuffled([w, l.words[(i + 1) % 4], l.words[(i + 2) % 4]]);
    h += ab(x, 786, 166, 180, `background:#fff;border:4px solid ${ACC[i]};border-radius:22px`) + ab(x + 48, 790, 70, 70, `border-radius:50%;background:${T.soft}`, `<img class="fit" src="${img(w)}">`);
    h += `<div style="position:absolute;left:${x}px;top:866px;width:166px;display:flex;flex-direction:column;align-items:center;gap:3px;font:700 22px var(--font-heading);color:${NAVY}">${opts.map((o) => `<span style="border:3px solid ${T.main};border-radius:16px;padding:0 14px;line-height:22px">${esc(o)}</span>`).join("")}</div>`;
  });
  return h;
}
const FORMATS = [match, search, board, maze, scramble, missing];
const ansCard = (l: L, y: number) => { const a = ANS[l.n], c = UNIT_COL[l.unit];
  return ab(40, y, 714, 146, `background:#fff;border:3px solid ${c};border-radius:20px;display:flex;gap:16px;padding:10px 14px;overflow:hidden`, `<div style="width:176px;flex:none"><div style="font:700 13px var(--font-heading);color:${c}">LESSON ${l.k}</div><div style="font:700 17px/20px var(--font-heading);color:${NAVY}">${esc(l.title)}</div><div style="margin-top:6px;font:600 13px var(--font-student);color:#555B7A">${esc(a.how)}</div></div><div style="flex:1;min-width:0;font:600 15px/20px var(--font-student);color:${NAVY}">${a.html}</div>`); };
const keyShell = (unit: number, body: string, title = "Game worksheet answers", footText = "For the teacher. Print the worksheets without this page.") => { const c = UNIT_COL[unit], l0 = LS.find((x) => x.unit === unit)!;
  return `<section class="pg"><div class="eyebrow" style="color:${c}">${esc(`UNIT ${unit}  ·  TEACHER ANSWER KEY`)}</div><h1>${esc(title)}</h1>${scene({ bg: c, pals: [l0.mascot, (l0.mascot + 1) % 4], objs: [l0.words[0], l0.words[1]], x: 448, y: 30, w: 306, h: 150 })}${body}
  <div class="foot"><span>${esc(footText)}</span><em><b>Kay</b>Class</em></div><div class="copy">Grade 1 English · Free to print for your own classroom</div></section>`; };

// ---------- Handwriting practice: one page per lesson, on top / middle / base guide lines ----------
/** One set of handwriting guide lines (top line, dashed middle line, baseline). Optional pale text to trace. */
const guide = (x: number, y: number, w: number, text: string, colour: string, size = 52) => `<div style="position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${size + 3}px">
  <i style="position:absolute;left:0;right:0;top:0;border-top:2px solid #C9CCE0"></i>
  <i style="position:absolute;left:0;right:0;top:${size / 2}px;border-top:2px dashed #C9CCE0"></i>
  <i style="position:absolute;left:0;right:0;top:${size}px;border-top:3px solid ${colour}"></i>
  <span data-trace style="position:absolute;left:10px;top:${-Math.round(size * 0.1)}px;font:600 ${size}px/${size}px var(--font-student);color:#B3B7D3;white-space:nowrap;letter-spacing:.05em">${esc(text)}</span></div>`;
function writePage(l: L): string {
  let h = sec(1, "Trace the word. Then write it yourself.", "Sit tall. Hold your pencil gently.", 232, ACC[0]);
  l.words.forEach((w, i) => {
    const y = 292 + i * 130;
    h += ab(40, y + 6, 84, 84, `border-radius:50%;background:#fff;border:4px solid ${NAVY}`, `<img class="fit" src="${img(w)}">`);
    h += guide(150, y, 604, `${w}   ${w}   ${w}`, ACC[0]);
    h += guide(150, y + 66, 604, "", ACC[0]);
  });
  h += sec(2, "Trace and write the sentence.", "Capital letter, full stop.", 826, ACC[1]);
  const sent = l.sentences.find((t) => t.length <= 26) ?? l.sentences[0];
  h += guide(40, 884, 714, sent, ACC[1]);
  h += guide(40, 948, 714, "", ACC[1]);
  return h;
}

// ---------- Cut & Paste: one page per lesson. Cut pictures and glue each above its word; cut words and glue the sentence in order ----------
const CUTB = "border:3px dashed #8A8FB5;border-radius:16px;background:#fff";
const cpSentence = (l: L) => l.sentences.find((t) => t.split(" ").length >= 4 && t.split(" ").length <= 7) ?? l.sentences[0];
const tokW = (t: string) => Math.max(76, 24 + t.length * 19);
function cutPage(l: L): string {
  seed = 300 + l.n;
  const c = ACC[0], X = (i: number) => 40 + i * 180;
  let h = sec(1, "Cut out the pictures. Glue each one above its word.", "", 232, c);
  l.words.forEach((w, i) => {
    h += ab(X(i), 290, 162, 150, `border:3px dashed #C2C6E0;border-radius:16px;background:#FAFAFE;display:flex;align-items:center;justify-content:center;font:600 16px var(--font-student);color:#AEB2D0`, "glue here");
    h += ab(X(i), 446, 162, 44, `display:flex;align-items:center;justify-content:center;font:700 32px var(--font-heading);color:${NAVY}`, esc(w));
  });
  h += ab(40, 514, 714, 34, `border-top:3px dashed #8A8FB5;text-align:center;font:600 15px/20px var(--font-student);color:#5B5F86;padding-top:6px`, "cut on the dashed lines");
  shuffled(l.words).forEach((w, i) => { h += ab(X(i), 556, 162, 150, `${CUTB};padding:12px`, `<img class="fit" src="${img(w)}">`); });
  h += sec(2, "Cut out the words. Glue them in order to make a sentence.", "", 752, ACC[1]);
  const toks = cpSentence(l).split(" ");
  const row = (order: string[], mk: (t: string, w: number) => string) => order.map((t) => mk(t, tokW(t))).join("");
  h += ab(40, 812, 714, 66, "display:flex;flex-wrap:wrap;gap:10px;align-items:center", row(shuffled(toks), (t, w) => `<div style="${CUTB};width:${w}px;height:62px;display:flex;align-items:center;justify-content:center;font:700 30px var(--font-heading);color:${NAVY}">${esc(t)}</div>`));
  h += ab(40, 904, 714, 24, "font:600 15px/22px var(--font-student);color:#5B5F86", "Glue the sentence here:");
  h += ab(40, 932, 714, 70, "display:flex;flex-wrap:wrap;gap:10px;align-items:center", row(toks, (_t, w) => `<div style="border:3px dashed #C2C6E0;border-radius:14px;background:#FAFAFE;width:${w}px;height:66px"></div>`));
  return h;
}
const cpCard = (l: L, y: number) => { const c = UNIT_COL[l.unit];
  return ab(40, y, 714, 146, `background:#fff;border:3px solid ${c};border-radius:20px;display:flex;gap:16px;padding:10px 14px;overflow:hidden`, `<div style="width:176px;flex:none"><div style="font:700 13px var(--font-heading);color:${c}">LESSON ${l.k}</div><div style="font:700 17px/20px var(--font-heading);color:${NAVY}">${esc(l.title)}</div></div><div style="flex:1">${tiles(l, true)}<div style="margin-top:10px;font:700 22px var(--font-student);color:${NAVY}">${esc(cpSentence(l))}</div></div>`); };

// ---------- Play Pack: unit-level printable games (text and shapes only, no new pictures) ----------
interface U { unit: number; words: string[]; fams: string[]; sentences: string[]; mascot: number }
const UNITS: U[] = [1, 2, 3, 4, 5, 6, 7].map((unit) => {
  const ls = LS.filter((x) => x.unit === unit);
  const sents = ls.flatMap((x) => x.sentences).filter((s) => s.split(" ").length <= 7);
  return { unit, words: [...new Set(ls.flatMap((x) => x.words))], fams: ls.map((x) => x.fam), sentences: [...new Map(sents.map((s) => [s.toLowerCase(), s])).values()], mascot: unit % 4 };
});
const funShell = (u: U, pageNo: number, title: string, body: string, footText: string) => {
  const c = UNIT_COL[u.unit];
  return `<section class="pg">${head(c, `UNIT ${u.unit}  ·  PLAY PACK  ·  GAME ${pageNo}`, title, scene({ bg: c, pals: [u.mascot, (u.mascot + pageNo) % 4], objs: [u.words[pageNo % u.words.length], u.words[(pageNo + 5) % u.words.length]], x: 448, y: 30, w: 306, h: 150 }))}${body}
  <div class="foot"><span>${esc(footText)}</span><em><b>Kay</b>Class</em></div><div class="copy">Grade 1 English · Free to print for your own classroom</div></section>`;
};
const cut = `border:3px dashed #8A8FB5`;
const die = (n: number, s = 46) => { const P: Record<number, number[][]> = { 1: [[2, 2]], 2: [[1, 1], [3, 3]], 3: [[1, 1], [2, 2], [3, 3]], 4: [[1, 1], [3, 1], [1, 3], [3, 3]], 5: [[1, 1], [3, 1], [2, 2], [1, 3], [3, 3]], 6: [[1, 1], [3, 1], [1, 2], [3, 2], [1, 3], [3, 3]] };
  return `<svg viewBox="0 0 100 100" width="${s}" height="${s}"><rect x="6" y="6" width="88" height="88" rx="16" fill="#fff" stroke="${NAVY}" stroke-width="6"/>${P[n].map(([x, y]) => `<circle cx="${x * 25}" cy="${y * 25}" r="8.5" fill="${NAVY}"/>`).join("")}</svg>`; };

function bingo(u: U) {
  seed = 100 + u.unit;
  let h = sec(1, "Your teacher reads a word. Cover it!", "Cards are on the next page.", 232, ACC[0]);
  const tints = [ACC[0], ACC[1], ACC[2], ACC[3]];
  for (let b = 0; b < 4; b++) {
    const ws = shuffle(u.words).slice(0, 8); ws.splice(4, 0, "★");
    const x0 = 40 + (b % 2) * 364, y0 = 292 + Math.floor(b / 2) * 350;
    h += ab(x0, y0 - 6, 350, 36, `font:700 24px var(--font-heading);color:${tints[b]}`, `Board ${"ABCD"[b]}`);
    ws.forEach((w, i) => {
      const x = x0 + (i % 3) * 116, y = y0 + 32 + Math.floor(i / 3) * 96;
      h += ab(x, y, 114, 94, `background:${w === "★" ? "#FFE9A8" : "#fff"};border:4px solid ${tints[b]};border-radius:18px;display:flex;align-items:center;justify-content:center;font:700 ${w === "★" ? 40 : w.length > 5 ? 26 : 32}px var(--font-heading);color:${NAVY}`, w === "★" ? "FREE" : esc(w));
    });
  }
  return h;
}
function callCards(u: U) {
  let h = sec(1, "Cut out the call cards.", "Pick one at a time.", 232, ACC[1]);
  const cols = 4, w = 170, hh = Math.min(150, Math.floor(700 / Math.ceil(u.words.length / 4)) - 8);
  u.words.forEach((word, i) => { h += ab(40 + (i % cols) * (w + 8), 290 + Math.floor(i / cols) * (hh + 8), w, hh, `${cut};border-radius:14px;background:#fff;display:flex;align-items:center;justify-content:center;font:700 46px var(--font-heading);color:${NAVY}`, esc(word)); });
  return h;
}
function dominoes(u: U) {
  seed = 200 + u.unit;
  const ws = shuffle(u.words).slice(0, 12);
  let h = sec(1, "Cut out. Join matching words in a loop!", "The last meets the first.", 232, ACC[2]);
  ws.forEach((w, i) => {
    const nx = ws[(i + 1) % ws.length], x = 40 + (i % 2) * 364, y = 292 + Math.floor(i / 2) * 112;
    h += ab(x, y, 350, 98, `${cut};border-radius:16px;background:#fff`);
    h += ab(x + 175, y + 12, 0, 74, `border-left:4px solid ${NAVY}`);
    h += ab(x, y, 175, 98, `display:flex;align-items:center;justify-content:center;font:700 40px var(--font-heading);color:${NAVY}`, esc(w));
    h += ab(x + 175, y, 175, 98, `display:flex;align-items:center;justify-content:center;font:700 40px var(--font-heading);color:${ACC[i % 4]}`, esc(nx));
  });
  return h;
}
function diceGrid(u: U) {
  seed = 300 + u.unit;
  const cells = Array.from({ length: 36 }, (_, i) => i < u.words.length * Math.floor(36 / u.words.length) ? u.words[i % u.words.length] : u.words[Math.floor(rnd() * u.words.length)]);
  const sh = shuffle(cells);
  let h = sec(1, "Roll two dice. Read it. Colour it!", "Four in a row wins.", 232, ACC[3]);
  const x0 = 100, y0 = 322, cs = 100;
  for (let i = 0; i < 6; i++) {
    h += ab(x0 + 8 + i * cs, 280, cs - 16, 40, `display:flex;justify-content:center`, die(i + 1, 40));
    h += ab(40, y0 + 8 + i * cs, 50, cs - 16, `display:flex;align-items:center;justify-content:center`, die(i + 1, 44));
  }
  sh.forEach((w, i) => { h += ab(x0 + (i % 6) * cs, y0 + Math.floor(i / 6) * cs, cs, cs, `background:#fff;border:3px solid ${NAVY};box-sizing:border-box;display:flex;align-items:center;justify-content:center;font:700 ${w.length > 4 ? 25 : 30}px var(--font-heading);color:${NAVY}`, esc(w)); });
  return h;
}
const SHAPES: Record<number, string[]> = {
  2: ["0110000110", "1111001111", "1111111111", "1111111111", "0111111110", "0011111100", "0001111000", "0000110000"],
  3: ["0000110000", "0000110000", "1111111111", "0111111110", "0011111100", "0011111100", "0111001110", "0110000110"],
  4: ["0000110000", "0001111000", "0011111100", "0111111110", "1111111111", "0111111110", "0111001110", "0111001110"],
  5: ["0000110000", "0001111000", "0001111000", "0001111000", "0011111100", "0111111110", "0101111010", "0000110000"],
  1: ["0000110000", "0000110000", "1111111111", "0111111110", "0011111100", "0111111110", "0110000110", "1100000011"],
  6: ["0000110000", "0011111001", "0111111111", "1111111111", "0111111111", "0011111001", "0000110000", "0000000000"],
  7: ["0000110000", "0001111000", "0001111000", "0011111100", "0011111100", "0111111110", "0101111010", "0001001000"],
};
function colourByWord(u: U) {
  seed = 400 + u.unit;
  // Groups to colour: word families when three exist (Units 2-5), otherwise the short vowel in each word.
  const famList = [...new Set(u.fams.filter(Boolean))].filter((f) => u.words.filter((w) => w.endsWith(f)).length >= 2).slice(0, 3);
  const vowelOf = (w: string) => (/[aeiou]/.exec(w) ?? [""])[0];
  const vowels = ["a", "e", "i", "o", "u"].filter((v) => u.words.filter((w) => vowelOf(w) === v && !/oo|ee|ue/.test(w)).length >= 2).slice(0, 3);
  const byFam = famList.length >= 3, labels = byFam ? famList.map((f) => `-${f}`) : vowels.map((v) => `short ${v}`);
  const famWords = byFam ? famList.map((f) => u.words.filter((w) => w.endsWith(f))) : vowels.map((v) => u.words.filter((w) => vowelOf(w) === v && !/oo|ee|ue/.test(w)));
  const fams = labels, nG = labels.length;
  const STOP = ["the", "and", "was", "see", "you", "we", "my", "go", "to", "is"].filter((w) => !u.words.includes(w));
  const names = ["red", "green", "purple"], cols = ["#E8453C", "#1FA08A", "#7B5FE0"];
  let h = sec(1, "Colour by word. Find the picture!", "Leave other words white.", 232, ACC[0]), k = 0;
  SHAPES[u.unit].forEach((row, r) => [...row].forEach((c, ci) => {
    let w: string;
    if (c === "1") { const f = shuffle(Array.from({ length: nG }, (_, i) => i))[k++ % nG]; w = famWords[f][Math.floor(rnd() * famWords[f].length)]; } else w = STOP[Math.floor(rnd() * STOP.length)];
    h += ab(47 + ci * 70, 290 + r * 64, 70, 64, `border:2px solid ${NAVY};background:#fff;box-sizing:border-box;display:flex;align-items:center;justify-content:center;font:700 ${w.length > 4 ? 17 : 21}px var(--font-heading);color:${NAVY}`, esc(w));
  }));
  fams.forEach((f, i) => { h += ab(40 + i * 242, 826, 230, 70, `border:4px solid ${NAVY};border-radius:18px;background:#fff;display:flex;align-items:center;gap:12px;padding:0 14px;font:700 21px var(--font-heading);white-space:nowrap;color:${NAVY}`, `<span style="width:36px;height:36px;border-radius:10px;background:${cols[i]};display:inline-block;flex:none"></span>${f} = ${names[i]}`); });
  return h;
}
function spinner(u: U) {
  seed = 500 + u.unit;
  const ws = shuffle(u.words).slice(0, 8), cx = 397, cy = 530, R = 205;
  const pt = (a: number, r: number) => [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  let svg = "";
  ws.forEach((w, i) => {
    const a0 = (i / 8) * 2 * Math.PI - Math.PI / 2, a1 = ((i + 1) / 8) * 2 * Math.PI - Math.PI / 2, [x0, y0] = pt(a0, R), [x1, y1] = pt(a1, R), [tx, ty] = pt((a0 + a1) / 2, 138);
    svg += `<path d="M${cx} ${cy} L${x0} ${y0} A${R} ${R} 0 0 1 ${x1} ${y1} Z" fill="${["#FFE9A8", "#C8EDE3", "#DDD2FA", "#FFD5CD"][i % 4]}" stroke="${NAVY}" stroke-width="4"/><text x="${tx}" y="${ty + 11}" text-anchor="middle" font-family="var(--font-heading)" font-weight="700" font-size="34" fill="${NAVY}">${esc(w)}</text>`;
  });
  svg += `<circle cx="${cx}" cy="${cy}" r="14" fill="${NAVY}"/>`;
  let h = sec(1, "Make a spinner and flick it!", "Pencil and paperclip.", 232, ACC[0]);
  h += `<svg style="position:absolute;left:0;top:0" width="794" height="1123" viewBox="0 0 794 1123">${svg}</svg>`;
  h += ab(40, 756, 714, 30, `font:600 18px var(--font-student);color:#6A5E8F;text-align:center`, "Pencil in the middle, paperclip on top. Flick it!");
  h += sec(2, "Spin 6 times. Write the words.", "", 800, ACC[1]);
  for (let i = 0; i < 6; i++) h += ab(60 + (i % 2) * 360, 872 + Math.floor(i / 2) * 50, 300, 0, `border-top:4px solid ${ACC[i % 4]}`);
  return h;
}
function buildIt(u: U) {
  seed = 600 + u.unit;
  const ss = u.sentences.slice(0, 4);
  let h = sec(1, "Cut the tiles. Put them in order!", "Glue each sentence.", 232, ACC[2]);
  ss.forEach((s, r) => {
    const toks = s.split(" ").map((t, k) => (k === 0 ? t : lowTok(t))), y = 290 + r * 170;
    const order = shuffled(toks.map((t, i) => `${i}|${t}`)), w = Math.min(112, Math.floor(714 / toks.length) - 6);
    h += ab(40, y - 2, 30, 30, `border-radius:50%;background:${ACC[r]};color:#fff;font:700 18px/30px var(--font-heading);text-align:center`, String(r + 1));
    order.forEach((o, i) => { h += ab(40 + i * (w + 6), y + 34, w, 56, `${cut};border-radius:12px;background:#fff;display:flex;align-items:center;justify-content:center;font:700 ${toks.length > 6 ? 24 : 28}px var(--font-heading);color:${NAVY}`, esc(o.split("|")[1])); });
    h += ab(40, y + 130, 714, 0, `border-top:4px solid ${ACC[r]}`);
    h += ab(40, y + 100, 200, 24, `font:italic 14px var(--font-student);color:#6A5E8F`, "Glue here");
  });
  return h;
}
const GAMES: [string, (u: U) => string, string][] = [
  ["Bingo!", bingo, "Cover a word. Get a full line and shout BINGO!"],
  ["Bingo call cards", callCards, "Keep these in an envelope."],
  ["Word dominoes", dominoes, "Make a loop. Read every word."],
  ["Roll and read", diceGrid, "Roll, read, colour. Take turns!"],
  ["Mystery picture", colourByWord, "What is the picture? Tell a friend."],
  ["Spin and read", spinner, "Spin ten more times with a friend."],
  ["Build the sentence", buildIt, "Read your sentences to the class."],
];

const CSS = `*{box-sizing:border-box}@page{size:A4;margin:0}html,body{margin:0}body{font-family:var(--font-student);-webkit-print-color-adjust:exact;print-color-adjust:exact}
.pg{position:relative;width:794px;height:1123px;overflow:hidden;page-break-after:always;background:#fff}
.eyebrow{position:absolute;left:44px;top:40px;font:700 14px var(--font-heading);letter-spacing:.14em}
.pg h1{position:absolute;left:44px;top:62px;margin:0;font:800 42px/1.08 var(--font-heading);color:${NAVY};width:392px;letter-spacing:-.01em;text-wrap:balance}
.nd{position:absolute;left:44px;top:192px;display:flex;align-items:flex-end;font:700 16px var(--font-student);color:${NAVY}}.nd i{display:inline-block;width:230px;border-bottom:2px solid ${NAVY};margin-left:8px;height:18px}
.sec{position:absolute;left:40px;width:714px;height:40px}.sec span{position:absolute;left:0;top:0;width:36px;height:36px;border-radius:50%;color:#fff;font:700 19px/36px var(--font-heading);text-align:center}
.sec h2{position:absolute;left:48px;top:4px;margin:0;font:700 23px/1.1 var(--font-heading);color:${NAVY}}.sec em{position:absolute;right:0;top:11px;font:600 15px var(--font-student);color:#5B5F86;font-style:normal}
.fit{width:100%;height:100%;object-fit:contain;display:block}
.foot{position:absolute;left:40px;right:40px;top:1018px;height:48px;display:flex;align-items:center;gap:8px;font:700 17px var(--font-student);color:${NAVY};border-top:3px solid ${NAVY};padding-top:6px}.foot span{margin-right:10px}.foot em{margin-left:auto;font:800 22px var(--font-heading);font-style:normal;color:${NAVY}}.foot em b{color:#5A31D6}
.copy{position:absolute;left:0;right:0;top:1084px;text-align:center;font:12px var(--font-student);color:#5B5F86}`;
const doc = (pages: string[]) => `<!DOCTYPE html><html><head><meta charset="utf-8"><style>${fontFaceCss()}${cssVariables()}${CSS}</style></head><body>${pages.join("")}</body></html>`;

const browser = await playwright.chromium.launch();
const page = await browser.newPage();
await page.setViewportSize({ width: 794, height: 1123 });
/** Layout linter: flags anything that overlaps, overflows, runs into the header or footer, or leaves the page. Zero issues is the bar. */
const lintPages = async (label: string) => {
  await page.evaluate("window.__name = (f) => f"); // esbuild keepNames helper, needed inside page.evaluate
  const issues: string[] = await page.evaluate(() => {
    const out: string[] = [];
    document.querySelectorAll<HTMLElement>(".pg").forEach((pg, pi) => {
      const pr = pg.getBoundingClientRect();
      const R = (e: Element) => { const r = e.getBoundingClientRect(); return { x: r.left - pr.left, y: r.top - pr.top, w: r.width, h: r.height }; };
      const name = (e: Element) => ((e.textContent || "").trim().replace(/\s+/g, " ").slice(0, 22) || `${e.tagName.toLowerCase()}.${(e as HTMLElement).className || ""}`.slice(0, 22));
      const at = `p${pi + 1}`;
      const kids = [...pg.children].filter((e): e is HTMLElement => e instanceof HTMLElement && getComputedStyle(e).position === "absolute" && !e.matches(".foot,.copy,.eyebrow,h1,.nd,.scene"));
      pg.querySelectorAll<HTMLElement>("*").forEach((e) => { const r = R(e); if (r.w > 0 && (r.x < -1 || r.y < -1 || r.x + r.w > 795 || r.y + r.h > 1124)) out.push(`${at} off-page: ${name(e)}`); });
      for (const k of kids) { const r = R(k); if (!k.matches(".sec") && r.y < 226) out.push(`${at} into header: ${name(k)}`); if (r.y + r.h > 1008) out.push(`${at} into footer: ${name(k)} (bottom ${Math.round(r.y + r.h)})`); }
      for (let i = 0; i < kids.length; i++) for (let j = i + 1; j < kids.length; j++) {
        const a = R(kids[i]), b = R(kids[j]), ox = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x), oy = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
        if (ox > 3 && oy > 3) { const inA = b.x >= a.x - 2 && b.y >= a.y - 2 && b.x + b.w <= a.x + a.w + 2 && b.y + b.h <= a.y + a.h + 2, inB = a.x >= b.x - 2 && a.y >= b.y - 2 && a.x + a.w <= b.x + b.w + 2 && a.y + a.h <= b.y + b.h + 2; if (!inA && !inB && !getComputedStyle(kids[i]).getPropertyValue("--ov") && !getComputedStyle(kids[j]).getPropertyValue("--ov")) out.push(`${at} overlap: "${name(kids[i])}" x "${name(kids[j])}"`); }
      }
      pg.querySelectorAll<HTMLElement>("*").forEach((e) => { if (e.matches("svg,svg *,img,.fit,h1")) return; if (e.scrollWidth > e.clientWidth + 1 && e.clientWidth > 0 && getComputedStyle(e).display !== "inline") out.push(`${at} text wider than box: ${name(e)}`); if (e.scrollHeight > e.clientHeight + 2 && e.clientHeight > 0 && e.children.length === 0 && e.textContent && !e.hasAttribute("data-trace")) out.push(`${at} text taller than box: ${name(e)}`); });
      pg.querySelectorAll<HTMLElement>("*").forEach((e) => { const tn = [...e.childNodes].find((n) => n.nodeType === 3 && (n.textContent || "").trim()); if (!tn || e.matches("h1,svg *")) return; const rg = document.createRange(); rg.selectNodeContents(tn); const tw = rg.getBoundingClientRect().width, bw = e.getBoundingClientRect().width; if (bw > 30 && tw > bw - 10 && getComputedStyle(e).display.includes("flex")) out.push(`${at} text too tight in box: ${name(e)} (${Math.round(tw)}/${Math.round(bw)})`); });
      const h1 = pg.querySelector("h1"); if (h1 && R(h1).y + R(h1).h > 190) out.push(`${at} title too tall (${Math.round(R(h1).y + R(h1).h)})`);
      pg.querySelectorAll<HTMLElement>(".sec").forEach((sc) => { const h2 = sc.querySelector("h2"), em = sc.querySelector("em"); if (h2 && em) { const a = R(h2), b = R(em); if (a.x + a.w > b.x - 8) out.push(`${at} heading hits hint: ${name(h2)}`); } });
      const f = pg.querySelector<HTMLElement>(".foot"); if (f) [...f.children].forEach((c, i, arr) => { if (i) { const a = R(arr[i - 1]), b = R(c); if (a.x + a.w > b.x + 1) out.push(`${at} footer items overlap`); } });
    });
    return out;
  });
  if (issues.length) console.log(`  ⚠ ${label}: ${issues.length} layout issue(s)\n    ` + issues.join("\n    "));
  return issues.length;
};
let lintTotal = 0;
const renderPdf = async (html: string, label = "") => { await page.setContent(html, { waitUntil: "load" }); await page.evaluate(() => (document as Document & { fonts: { ready: Promise<unknown> } }).fonts.ready); lintTotal += await lintPages(label); return Buffer.from(await page.pdf({ format: "A4", printBackground: true, preferCSSPageSize: true })); };
const mode = process.argv[2] ?? "";
const only = /^\d$/.test(mode) ? +mode : 0;
for (const unit of mode === "fun" || mode === "cut" ? [] : [1, 2, 3, 4, 5, 6, 7].filter((u) => !only || u === only)) {
  const zip = new JSZip();
  for (const l of LS.filter((x) => x.unit === unit)) {
    seed = 7 + l.n; useUnit(l.unit);
    const fmt = FORMATS[l.ti];
    const buf = await renderPdf(doc([shell(l, fmt(l))]), `U${unit} L${l.n} ${fmt.name}`);
    const name = wsFile(l);
    writeFileSync(`${OUT}/${name}`, buf); zip.file(name, buf);
    console.log(`✓ ${name} (${fmt.name}, ${(await PDFDocument.load(buf)).getPageCount()} page, ${Math.round(buf.length / 1024)} KB)`);
  }
  const keyFile = `KayClass-Game-Worksheets-Answer-Key-Unit-${unit}.pdf`;
  const keyBuf = await renderPdf(doc([keyShell(unit, LS.filter((x) => x.unit === unit).map((l, i) => ansCard(l, 232 + i * 154)).join(""))]), `Answer key U${unit}`);
  writeFileSync(`${OUT}/${keyFile}`, keyBuf); zip.file(keyFile, keyBuf);
  console.log(`✓ ${keyFile} (${Math.round(keyBuf.length / 1024)} KB)`);
  writeFileSync(`${OUT}/KayClass-Unit-${unit}-Game-Worksheets.zip`, await zip.generateAsync({ type: "nodebuffer", compression: "DEFLATE" }));
}
// Handwriting Practice Pack: one multi-page PDF per unit (a page for each lesson)
if (!only && mode !== "fun" && mode !== "cut") {
  const hwZip = new JSZip(), hwMan: { unit: number; file: string; pages: number }[] = [];
  for (const unit of [1, 2, 3, 4, 5, 6, 7]) {
    useUnit(unit);
    const ls = LS.filter((x) => x.unit === unit);
    const buf = await renderPdf(doc(ls.map((l) => shell(l, writePage(l)))), `Handwriting U${unit}`);
    const file = `KayClass-Handwriting-Unit-${unit}.pdf`;
    writeFileSync(`${OUT}/${file}`, buf); hwZip.file(file, buf); hwMan.push({ unit, file, pages: ls.length });
    console.log(`✓ ${file} (${ls.length} pages, ${Math.round(buf.length / 1024)} KB)`);
  }
  writeFileSync(`${OUT}/KayClass-Handwriting-Practice-Pack.zip`, await hwZip.generateAsync({ type: "nodebuffer", compression: "DEFLATE" }));
  mkdirSync("apps/web/src/generated", { recursive: true });
  writeFileSync("apps/web/src/generated/handwriting.json", JSON.stringify(hwMan, null, 1));
}
// Cut & Paste Pack: one multi-page PDF per unit (a page for each lesson, then a teacher key page)
if (!only && mode !== "fun") {
  const cpZip = new JSZip(), cpMan: { unit: number; file: string; pages: number }[] = [];
  for (const unit of [1, 2, 3, 4, 5, 6, 7]) {
    useUnit(unit);
    const ls = LS.filter((x) => x.unit === unit);
    const pages = ls.map((l) => shell(l, cutPage(l)));
    pages.push(keyShell(unit, ls.map((l, i) => cpCard(l, 232 + i * 154)).join(""), "Cut & Paste answers", "For the teacher. Print the activity pages without this last page."));
    const buf = await renderPdf(doc(pages), `Cut and paste U${unit}`);
    const file = `KayClass-Cut-and-Paste-Unit-${unit}.pdf`;
    writeFileSync(`${OUT}/${file}`, buf); cpZip.file(file, buf); cpMan.push({ unit, file, pages: ls.length });
    console.log(`\u2713 ${file} (${ls.length} pages + key, ${Math.round(buf.length / 1024)} KB)`);
  }
  writeFileSync(`${OUT}/KayClass-Cut-and-Paste-Pack.zip`, await cpZip.generateAsync({ type: "nodebuffer", compression: "DEFLATE" }));
  mkdirSync("apps/web/src/generated", { recursive: true });
  writeFileSync("apps/web/src/generated/cut-paste.json", JSON.stringify(cpMan, null, 1));
}
// Play packs: one multi-page PDF per unit, all unit-level games (run with no argument or "fun")
if (!only && mode !== "cut") {
  const funZip = new JSZip(), funMan: { unit: number; file: string; games: string[] }[] = [];
  for (const u of UNITS) {
    useUnit(u.unit);
    const pages = GAMES.map(([title, fn, foot], i) => funShell(u, i + 1, title, fn(u), foot));
    const buf = await renderPdf(doc(pages), `Play pack U${u.unit}`);
    const file = `KayClass-Play-Pack-Unit-${u.unit}.pdf`;
    writeFileSync(`${OUT}/${file}`, buf); funZip.file(file, buf); funMan.push({ unit: u.unit, file, games: GAMES.map((g) => g[0]) });
    console.log(`✓ ${file} (${(await PDFDocument.load(buf)).getPageCount()} pages, ${Math.round(buf.length / 1024)} KB)`);
  }
  writeFileSync(`${OUT}/KayClass-Fun-and-Games-Pack.zip`, await funZip.generateAsync({ type: "nodebuffer", compression: "DEFLATE" }));
  mkdirSync("apps/web/src/generated", { recursive: true });
  writeFileSync("apps/web/src/generated/play-packs.json", JSON.stringify(funMan, null, 1));
}
await browser.close();
console.log(lintTotal ? `LAYOUT ISSUES: ${lintTotal}` : "layout lint: clean");
// Manifest read by the /bundles page: every game worksheet that exists on disk, grouped by unit.
const manifest: Record<number, { label: string; file: string }[]> = {};
for (const l of LS) {
  const file = wsFile(l);
  if (existsSync(`${OUT}/${file}`)) (manifest[l.unit] ??= []).push({ label: l.fam ? `-${l.fam} ${l.title}` : l.title, file });
}
mkdirSync("apps/web/src/generated", { recursive: true });
writeFileSync("apps/web/src/generated/game-worksheets.json", JSON.stringify(manifest, null, 1));
const keys: Record<number, string> = {};
for (const u of [1, 2, 3, 4, 5, 6, 7]) { const f = `KayClass-Game-Worksheets-Answer-Key-Unit-${u}.pdf`; if (existsSync(`${OUT}/${f}`)) keys[u] = f; }
writeFileSync("apps/web/src/generated/game-answer-keys.json", JSON.stringify(keys, null, 1));
