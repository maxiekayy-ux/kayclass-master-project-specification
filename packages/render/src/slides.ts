import PptxGenJS from "pptxgenjs";
import { altText } from "@kayclass/art";
import { dshuffleNotSame } from "./print";
import { joinTiles, localizeLesson, reviewLabel, stamp, units, type Lesson, type Variant } from "@kayclass/content";

/** Source-of-truth slide specification. Both the .pptx and the HTML preview are rendered from this. */
export interface SlideSpec {
  kind: "title" | "vocab" | "phonics" | "frame" | "read" | "check" | "play" | "review";
  title: string;
  subtitle?: string;
  bigText?: string;
  lines?: string[];
  images?: string[];
  /** For check slides: text choices when there are no pictures. */
  choices?: string[];
  notes: string;
}

const MODE_NAMES: Record<string, string> = { quiz: "Quiz Adventure", "vocab-match": "Word Match", phonics: "Sound Hunt", "sentence-builder": "Sentence Builder", memory: "Memory Cards", "story-sequence": "Story Order" };

export function slideSpecs(source: Lesson, spelling: Variant["spelling"] = "en-GB"): SlideSpec[] {
  const l = localizeLesson(source, spelling);
  const unit = units.find((u) => u.id === l.unitId);
  const step = (phase: string) => l.teacher.steps.find((s) => s.phase === phase)?.instruction ?? "";
  const out: SlideSpec[] = [];
  out.push({ kind: "title", title: l.title, subtitle: `Grade ${l.grade} English, ${unit?.title ?? ""}, Lesson ${(unit?.lessonIds.indexOf(l.id) ?? l.sequence - 1) + 1}`, lines: l.objectives.map((o) => o.studentText), notes: `${l.teacher.summary}\n\nWarm-up: ${step("warm-up")}` });
  for (const v of l.vocabulary) out.push({ kind: "vocab", title: "New word", bigText: v.word, subtitle: v.example, images: [v.image], notes: `${step("present")}\n\nSay "${v.word}". Children repeat it three ways: whisper, normal, loud.` });
  for (const p of l.phonics) {
    const imgs = p.exampleWords.map((w) => l.vocabulary.find((v) => v.word.toLowerCase() === w.toLowerCase())?.image).filter((x): x is string => !!x).slice(0, 4);
    out.push({ kind: "phonics", title: "Listen for the sound", bigText: `${p.grapheme}  ${p.sound}`, subtitle: p.description, lines: p.exampleWords, images: imgs, notes: step("practise") });
  }
  for (const g of l.grammar) out.push({ kind: "frame", title: "Say it", bigText: g.frame.replace(/\[([^\]]+)\]/g, "___"), lines: l.vocabulary.slice(0, 3).map((v) => v.example), notes: `${g.note ?? ""}\n\n${step("practise")}`.trim() });
  l.reading.sentences.forEach((s, i) => out.push({ kind: "read", title: l.reading.title, bigText: s, images: l.reading.images[i] ? [l.reading.images[i]] : [], notes: i === 0 ? `Point to each word as you read. Read it again, children echo. Third time, children read with you.\n\nSight words: ${l.reading.sightWords.join(", ")}` : "Point to each word as you read." }));
  const checks = l.practice.filter((i) => i.kind === "choice" && i.level !== "challenge").slice(0, 4);
  for (const it of checks) if (it.kind === "choice") {
    const answer = it.choices.find((c) => c.id === it.answerId)!;
    out.push({ kind: "check", title: "Your turn", bigText: it.prompt, images: it.promptImage ? [it.promptImage] : it.choices.some((c) => c.image) ? it.choices.map((c) => c.image!) : [], choices: it.choices.every((c) => c.text) ? it.choices.map((c) => c.text!) : undefined,
      notes: `Answer: ${answer.text ?? altText(answer.image!)}. ${it.explanation}` });
  }
  const builds = l.practice.filter((i) => i.kind === "build").slice(0, 2);
  for (const it of builds) if (it.kind === "build") out.push({ kind: "check", title: "Build it", bigText: it.prompt, lines: [dshuffleNotSame([...it.words, ...it.distractors], it.id).join("   ")], images: it.image ? [it.image] : [], notes: `Answer: ${joinTiles(it.words)}${it.acceptedAlternatives.length ? ` (also: ${it.acceptedAlternatives.map(joinTiles).join("; ")})` : ""}. ${it.explanation}` });
  out.push({ kind: "play", title: "Let's play!", bigText: "Open the KayClass game", lines: l.games.map((m) => MODE_NAMES[m]), notes: step("play") });
  out.push({ kind: "review", title: "What can I do now?", lines: l.objectives.map((o) => o.studentText), notes: `${step("review")}\n\nAssessment criteria:\n- ${l.teacher.assessmentCriteria.join("\n- ")}` });
  return out;
}

const C = { cobalt: "5A31D6", navy: "1B1647", muted: "55507A", paper: "FFFFFF", tint: "FAF7F1", line: "D9D0BF", sun: "FFC21A", sunSoft: "FFF3C9", sky: "D8EFDF" };
const palKey = (l: Lesson, shift = 0) => `pal${(l.sequence + shift) % 4}`;

/** Build an editable PowerPoint. `png` maps art keys (and pal0..pal3) to PNG data URIs (rasterised by the build script). */
export async function buildPptx(source: Lesson, png: Record<string, string>, spelling: Variant["spelling"] = "en-GB"): Promise<Buffer> {
  const l = localizeLesson(source, spelling);
  const pptx = new PptxGenJS();
  pptx.layout = "LAYOUT_WIDE"; // 13.33 x 7.5 in
  pptx.title = `${l.title} (KayClass)`; pptx.author = "KayClass"; pptx.company = "KayClass"; pptx.subject = stamp(source);
  const F = "Andika";
  const foot = `${stamp(source)}, ${reviewLabel(source)}`;
  pptx.defineSlideMaster({ title: "KC", background: { color: C.paper }, objects: [
    { text: { text: "KayClass", options: { x: 0.5, y: 6.98, w: 2, h: 0.32, fontFace: F, fontSize: 12, bold: true, color: C.cobalt } } },
    { text: { text: foot, options: { x: 4.3, y: 7.0, w: 8.5, h: 0.3, fontFace: F, fontSize: 8, color: C.muted, align: "right" } } },
  ] });
  pptx.defineSlideMaster({ title: "KC_BLUE", background: { color: C.cobalt }, objects: [
    { text: { text: "KayClass", options: { x: 0.7, y: 0.5, w: 3, h: 0.4, fontFace: F, fontSize: 16, bold: true, color: C.sun } } },
    { text: { text: foot, options: { x: 0.7, y: 7.0, w: 12, h: 0.3, fontFace: F, fontSize: 8, color: C.sky } } },
  ] });
  const RR = pptx.ShapeType.roundRect;
  for (const sp of slideSpecs(source, spelling)) {
    const blue = sp.kind === "title" || sp.kind === "play";
    const s = pptx.addSlide({ masterName: blue ? "KC_BLUE" : "KC" });
    const img = (k: string, x: number, y: number, w: number, h: number, alt?: string) => { if (png[k]) s.addImage({ data: png[k], x, y, w, h, altText: alt ?? altText(k) }); };
    const panel = (x: number, y: number, w: number, h: number, color = C.tint) => s.addShape(RR, { x, y, w, h, fill: { color }, line: { color, width: 0 }, rectRadius: 0.35 });
    const chip = (t: string, x = 0.7, y = 0.5) => s.addText(t, { x, y, w: Math.max(1.8, t.length * 0.17 + 0.6), h: 0.5, shape: RR, rectRadius: 0.25, fill: { color: C.sun }, fontFace: F, fontSize: 16, bold: true, color: C.navy, align: "center", valign: "middle", margin: 0 });
    const tile = (t: string, x: number, y: number, w: number, h: number, size = 34) => s.addText(t, { x, y, w, h, shape: RR, rectRadius: 0.2, fill: { color: C.paper }, line: { color: C.navy, width: 2.25 }, fontFace: F, fontSize: size, bold: true, color: C.navy, align: "center", valign: "middle", margin: 4 });
    if (sp.kind === "title") {
      s.addText(sp.title, { x: 0.7, y: 1.25, w: 8.2, h: 1.9, fontFace: F, fontSize: 60, bold: true, color: C.paper, valign: "top", margin: 0 });
      s.addText(sp.subtitle ?? "", { x: 0.7, y: 3.15, w: 8.2, h: 0.5, fontFace: F, fontSize: 20, color: C.sky, margin: 0 });
      panel(0.7, 4.0, 8.2, 2.7, C.paper);
      s.addText([{ text: "Today I can", options: { bold: true, color: C.cobalt, breakLine: true } }, ...(sp.lines ?? []).map((t) => ({ text: t, options: { bullet: true, breakLine: true } }))], { x: 1.0, y: 4.15, w: 7.6, h: 2.4, fontFace: F, fontSize: 22, color: C.navy, valign: "middle", margin: 0, paraSpaceAfter: 4 });
      img(palKey(l), 9.2, 2.3, 3.9, 3.9, "A KayClass character");
    } else if (sp.kind === "vocab") {
      panel(0.7, 0.5, 5.7, 6.3);
      img(sp.images![0], 1.15, 1.25, 4.8, 4.8);
      chip(sp.title, 7.0, 1.3);
      s.addText(sp.bigText ?? "", { x: 7.0, y: 2.0, w: 5.8, h: 2.0, fontFace: F, fontSize: 110, bold: true, color: C.navy, margin: 0, valign: "middle", fit: "shrink" });
      s.addText(sp.subtitle ?? "", { x: 7.0, y: 4.2, w: 5.8, h: 1.3, fontFace: F, fontSize: 32, color: C.muted, margin: 0, valign: "top" });
    } else if (sp.kind === "phonics") {
      chip(sp.title);
      s.addText(sp.bigText ?? "", { x: 0.7, y: 1.4, w: 5.4, h: 1.7, fontFace: F, fontSize: 88, bold: true, color: C.cobalt, margin: 0 });
      s.addText(sp.subtitle ?? "", { x: 0.7, y: 3.2, w: 5.4, h: 1.6, fontFace: F, fontSize: 24, color: C.muted, valign: "top", margin: 0 });
      const imgs = sp.images ?? [], words = sp.lines ?? [];
      const n = Math.max(1, Math.min(4, imgs.length));
      imgs.slice(0, 4).forEach((k, i) => { const x = 6.5 + (i % 2) * 3.2, y = 0.5 + Math.floor(i / 2) * 3.2; panel(x, y, 3.0, 3.0); img(k, x + 0.35, y + 0.35, 2.3, 2.3); });
      words.slice(0, 5).forEach((w, i) => tile(w, 0.7 + i * 1.12, 5.2, 1.0, 0.85, 24));
      void n;
    } else if (sp.kind === "frame") {
      chip(sp.title);
      s.addText(sp.bigText ?? "", { x: 0.7, y: 1.4, w: 11.9, h: 1.9, fontFace: F, fontSize: 72, bold: true, color: C.navy, margin: 0 });
      (sp.lines ?? []).slice(0, 3).forEach((t, i) => s.addText(t, { x: 0.7, y: 3.6 + i * 1.05, w: 9.5, h: 0.9, shape: RR, rectRadius: 0.2, fill: { color: i % 2 ? C.sunSoft : C.tint }, fontFace: F, fontSize: 32, color: C.navy, valign: "middle", margin: [0, 0, 0, 18] }));
    } else if (sp.kind === "read") {
      chip(sp.title);
      if (sp.images?.[0]) { panel(0.7, 1.4, 5.0, 5.0); img(sp.images[0], 1.1, 1.8, 4.2, 4.2); }
      s.addText(sp.bigText ?? "", { x: sp.images?.[0] ? 6.3 : 0.7, y: 1.4, w: sp.images?.[0] ? 6.4 : 11.9, h: 5.0, fontFace: F, fontSize: 66, bold: true, color: C.navy, valign: "middle", margin: 0 });
    } else if (sp.kind === "check") {
      chip(sp.title);
      const imgs = sp.images ?? [];
      const single = imgs.length === 1 && (!!sp.choices || !!sp.lines?.length);
      s.addText(sp.bigText ?? "", { x: 0.7, y: 1.2, w: 11.9, h: 1.3, fontFace: F, fontSize: 44, bold: true, color: C.navy, margin: 0, valign: "middle" });
      if (single) { panel(0.7, 2.8, 3.7, 3.7); img(imgs[0], 1.0, 3.1, 3.1, 3.1); }
      else if (imgs.length) { const w = 3.3, gap = 0.5, x0 = (13.33 - (imgs.length * w + (imgs.length - 1) * gap)) / 2; imgs.forEach((k, i) => { tile("", x0 + i * (w + gap), 2.9, w, w); img(k, x0 + i * (w + gap) + 0.3, 3.2, w - 0.6, w - 0.6); }); }
      if (sp.choices) { const long = sp.choices.some((t) => t.length > 12);
        sp.choices.forEach((t, i) => long || single ? tile(t, single ? 5.0 : 0.7, 2.8 + i * 1.3, single ? 7.6 : 11.9, 1.1, 34) : tile(t, 0.7 + i * 4.1, 3.3, 3.7, 1.6, 44)); }
      if (sp.lines?.length) (sp.lines[0].split("   ")).forEach((t, i, a) => { const w = Math.min(1.9, (single ? 7.6 : 11.9) / a.length - 0.15); tile(t, (single ? 5.0 : 0.7) + i * (w + 0.15), 3.6, w, 1.0, 26); });
    } else if (sp.kind === "play") {
      s.addText(sp.title, { x: 0.7, y: 1.5, w: 8, h: 1.4, fontFace: F, fontSize: 66, bold: true, color: C.paper, margin: 0 });
      s.addText(sp.bigText ?? "", { x: 0.7, y: 2.9, w: 8, h: 0.6, fontFace: F, fontSize: 26, color: C.sky, margin: 0 });
      (sp.lines ?? []).forEach((t, i) => s.addText(t, { x: 0.7 + (i % 2) * 4.1, y: 3.9 + Math.floor(i / 2) * 0.95, w: 3.9, h: 0.8, shape: RR, rectRadius: 0.25, fill: { color: C.sun }, fontFace: F, fontSize: 24, bold: true, color: C.navy, align: "center", valign: "middle", margin: 0 }));
      img(palKey(l, 1), 9.2, 2.0, 3.9, 3.9, "A KayClass character");
    } else {
      chip("Look back");
      s.addText(sp.title, { x: 0.7, y: 1.2, w: 8.3, h: 1.1, fontFace: F, fontSize: 48, bold: true, color: C.navy, margin: 0 });
      (sp.lines ?? []).slice(0, 4).forEach((t, i) => { s.addShape(RR, { x: 0.7, y: 2.65 + i * 1.05, w: 0.6, h: 0.6, fill: { color: C.paper }, line: { color: C.navy, width: 2.25 }, rectRadius: 0.1 }); s.addText(t, { x: 1.6, y: 2.5 + i * 1.05, w: 7.4, h: 0.9, fontFace: F, fontSize: 30, color: C.navy, valign: "middle", margin: 0 }); });
      img(palKey(l, 2), 9.4, 2.2, 3.6, 3.6, "A KayClass character");
    }
    s.addNotes(sp.notes);
  }
  return (await pptx.write({ outputType: "nodebuffer" })) as Buffer;
}

/** HTML rendering of a slide (16:9, 1280 x 720) used for resource previews; mirrors the PPTX layout. `svgs` maps art keys and pal0..pal3 to inline SVG. */
export function slideThumbHtml(sp: SlideSpec, svgs: Record<string, string>, pal = "pal0"): string {
  const H = "'Bricolage Grotesque Variable',sans-serif", B = "Andika,sans-serif";
  const im = (k: string, s: number) => `<span style="display:block;width:${s}px;height:${s}px;flex:none">${svgs[k] ?? ""}</span>`;
  const esc = (t: string) => t.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]!);
  const chip = (t: string) => `<div style="display:inline-block;background:#FFC21A;border-radius:99px;padding:8px 24px;font:700 22px ${H}">${esc(t)}</div>`;
  const panel = (k: string, box: number, art: number) => `<div style="width:${box}px;height:${box}px;flex:none;background:#FAF7F1;border-radius:34px;display:grid;place-items:center">${im(k, art)}</div>`;
  const tile = (t: string, extra = "") => `<div style="border:3px solid #1B1647;border-radius:20px;padding:14px 34px;font:700 40px ${B};background:#fff;${extra}">${t}</div>`;
  const blue = sp.kind === "title" || sp.kind === "play";
  let inner = "";
  if (sp.kind === "title") inner = `<div style="font:800 22px ${H};color:#FFC21A">KayClass</div><div style="display:flex;gap:30px;align-items:center;flex:1"><div style="flex:1"><h1 style="font:800 78px/1.02 ${H};letter-spacing:-.02em;color:#fff;margin:0">${esc(sp.title)}</h1><p style="font:500 26px ${H};color:#D8EFDF;margin:16px 0 30px">${esc(sp.subtitle ?? "")}</p><div style="background:#fff;border-radius:30px;padding:22px 32px;color:#1B1647"><div style="font:800 24px ${H};color:#5A31D6">Today I can</div><ul style="margin:6px 0 0;padding-left:26px;font:26px/1.35 ${B}">${(sp.lines ?? []).map((t) => `<li>${esc(t)}</li>`).join("")}</ul></div></div>${im(pal, 430)}</div>`;
  else if (sp.kind === "vocab") inner = `<div style="display:flex;align-items:center;gap:60px;height:100%">${panel(sp.images![0], 580, 470)}<div>${chip(sp.title)}<div style="font:700 150px/1.1 ${B}">${esc(sp.bigText ?? "")}</div><div style="font:36px ${B};color:#55507A">${esc(sp.subtitle ?? "")}</div></div></div>`;
  else if (sp.kind === "read") inner = `${chip(sp.title)}<div style="display:flex;align-items:center;gap:60px;margin-top:26px">${sp.images?.[0] ? panel(sp.images[0], 470, 390) : ""}<div style="font:700 84px/1.15 ${B}">${esc(sp.bigText ?? "")}</div></div>`;
  else if (sp.kind === "check") {
    const imgs = sp.images ?? [], single = imgs.length === 1 && (!!sp.choices || !!sp.lines?.length);
    const pics = single ? panel(imgs[0], 340, 280) : imgs.map((k) => tile(im(k, 250), "padding:20px")).join("");
    const words = (sp.choices ?? []).map((t) => tile(esc(t), "min-width:200px;text-align:center")).join("") + (sp.lines?.length ? sp.lines[0].split("   ").map((t) => tile(esc(t), "padding:8px 22px;font-size:32px")).join("") : "");
    inner = `${chip(sp.title)}<div style="font:700 52px/1.15 ${B};margin:20px 0 30px">${esc(sp.bigText ?? "")}</div><div style="display:flex;gap:36px;align-items:center;${single ? "" : "justify-content:center"}">${pics}${words ? `<div style="display:flex;gap:18px;flex-wrap:wrap;${single && sp.choices ? "flex-direction:column;flex:1" : ""}">${words}</div>` : ""}</div>`;
  }
  else if (sp.kind === "play") inner = `<div style="font:800 22px ${H};color:#FFC21A">KayClass</div><div style="display:flex;gap:30px;align-items:center;flex:1"><div style="flex:1"><h1 style="font:800 84px/1 ${H};color:#fff;margin:0">${esc(sp.title)}</h1><p style="font:500 30px ${H};color:#D8EFDF">${esc(sp.bigText ?? "")}</p><div style="display:flex;flex-wrap:wrap;gap:14px">${(sp.lines ?? []).map((t) => `<span style="background:#FFC21A;color:#1B1647;border-radius:99px;padding:12px 28px;font:700 26px ${H}">${esc(t)}</span>`).join("")}</div></div>${im(pal, 430)}</div>`;
  else inner = `${chip(sp.title)}<div style="font:700 96px/1.1 ${B};margin:26px 0;color:${sp.kind === "phonics" ? "#5A31D6" : "#1B1647"}">${esc(sp.bigText ?? "")}</div><div style="display:flex;flex-direction:column;gap:14px;align-items:flex-start">${(sp.lines ?? []).slice(0, 4).map((t, i) => `<div style="background:${i % 2 ? "#FFF3C9" : "#FAF7F1"};border-radius:18px;padding:10px 26px;font:34px ${B}">${esc(t)}</div>`).join("")}</div>`;
  return `<div style="width:1280px;height:720px;background:${blue ? "#5A31D6" : "#FFFFFF"};color:#1B1647;position:relative;padding:54px 70px;overflow:hidden;box-sizing:border-box"><style>.sl svg{display:block;width:100%;height:100%}</style><div class="sl" style="height:100%;${blue ? "display:flex;flex-direction:column" : ""}">${inner}</div></div>`;
}
