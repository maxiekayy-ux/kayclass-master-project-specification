import type { Item } from "@kayclass/content";

/** Plain data for the browser worksheet editor. Built from a lesson's own practice items so the editor can never drift from the lesson. */
export type EChoice = { id: string; text?: string; image?: string; correct: boolean };
export type EItem = {
  uid: string; kind: "choice" | "build" | "sequence" | "text"; prompt: string; image?: string; on: boolean;
  choices?: EChoice[]; tiles?: string[]; answer?: string; steps?: { text: string; image?: string }[];
};
export type Doc = { title: string; subtitle: string; teacher: string; cls: string; paper: "a4" | "letter"; lowInk: boolean; answers: boolean; items: EItem[] };

/** Small deterministic shuffle so the preview is stable between renders. */
export function seeded<T>(arr: T[], seed: string): T[] {
  let h = 2166136261; for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  const rnd = () => { h = Math.imul(h ^ (h >>> 15), 2246822519); h ^= h >>> 13; return ((h >>> 0) % 100000) / 100000; };
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

export function toEItem(it: Item): EItem {
  if (it.kind === "choice") return { uid: it.id, kind: "choice", prompt: it.prompt, image: it.promptImage, on: true, choices: it.choices.map((c) => ({ id: c.id, text: c.text, image: c.image, correct: c.id === it.answerId })) };
  if (it.kind === "build") {
    const tiles = seeded([...it.words, ...it.distractors], it.id);
    return { uid: it.id, kind: "build", prompt: it.prompt, image: it.image, on: true, tiles, answer: it.words.reduce((s, w) => (/^[.?!,]$/.test(w) ? s + w : s ? `${s} ${w}` : w), "") };
  }
  return { uid: it.id, kind: "sequence", prompt: it.prompt, on: true, steps: seeded(it.steps.map((s) => ({ text: s.text, image: s.image })), it.id), answer: it.steps.map((s) => s.text).join(" / ") };
}

export function docFromItems(title: string, items: Item[]): Doc {
  return { title, subtitle: "Name: ______________________   Date: ____________", teacher: "", cls: "", paper: "a4", lowInk: false, answers: false, items: items.map(toEItem) };
}

export function move<T>(arr: T[], i: number, dir: -1 | 1): T[] {
  const j = i + dir; if (j < 0 || j >= arr.length) return arr;
  const a = [...arr]; [a[i], a[j]] = [a[j], a[i]]; return a;
}

export const addTextQuestion = (items: EItem[], prompt: string): EItem[] =>
  prompt.trim() ? [...items, { uid: `own-${items.length}-${prompt.length}`, kind: "text", prompt: prompt.trim().slice(0, 200), on: true }] : items;

export const activeItems = (d: Doc) => d.items.filter((i) => i.on);

/** Every art key a doc can show, so the server can pre-render them once. */
export function artKeys(items: Item[]): string[] {
  const k = new Set<string>();
  for (const it of items) {
    if (it.kind === "choice") { if (it.promptImage) k.add(it.promptImage); it.choices.forEach((c) => c.image && k.add(c.image)); }
    else if (it.kind === "build") { if (it.image) k.add(it.image); }
    else it.steps.forEach((s) => s.image && k.add(s.image));
  }
  return [...k];
}

/** "a school bag" -> "school bag", "ten yellow dots and the number 10" stays as it is. */
export const wordOf = (alt: string) => alt.replace(/^(a|an|the) /i, "").replace(/ \(.*\)$/, "");

/** A "Point to the ___" picture question: the first key is the correct picture, the rest are wrong answers (2 to 4 pictures in all). */
export function pictureQuestion(items: EItem[], keys: string[], alts: Record<string, string>): EItem[] {
  const uniq = [...new Set(keys)].slice(0, 4);
  if (uniq.length < 2) return items;
  const shuffled = seeded(uniq, uniq.join("|"));
  return [...items, {
    uid: `own-pic-${items.length}-${uniq[0]}`, kind: "choice", on: true,
    prompt: `Point to the ${wordOf(alts[uniq[0]] ?? uniq[0])}.`,
    choices: shuffled.map((k) => ({ id: k, image: k, correct: k === uniq[0] })),
  }];
}
