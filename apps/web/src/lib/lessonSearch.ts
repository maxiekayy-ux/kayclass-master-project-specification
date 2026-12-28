import type { LessonIdx } from "./lessonIndex";

const STOP = new Set(["for", "the", "me", "build", "make", "monday", "lesson", "lessons", "a", "an", "to", "of", "and", "words", "word", "i", "need", "want", "some", "with", "about"]);
const norm = (s: string) => s.toLowerCase().replace(/[/\-–]/g, " ").replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim();
const SYN: Record<string, string> = { colours: "colour", colors: "colour", color: "colour", rhymes: "rhyme", rhyming: "rhyme", sentences: "sentence", prepositions: "on in", sight: "sight" };

/** Rank lessons for a plain-English query. Pure text matching on our own lesson data; nothing leaves the device. */
export function searchLessons(all: LessonIdx[], query: string, limit = 6): LessonIdx[] {
  const q = norm(query);
  if (!q) return [];
  const toks = q.split(" ").flatMap((t) => (SYN[t] ?? t).split(" ")).filter((t) => t && !STOP.has(t));
  const phrase = q.replace(/\b(words?|lessons?|for|me|build|make)\b/g, "").replace(/\s+/g, " ").trim();
  const scored = all.map((l) => {
    const title = norm(l.title), blurb = norm(l.blurb), words = l.words.map(norm);
    let s = 0;
    if (phrase && (blurb.includes(phrase) || title.includes(phrase))) s += 6;
    for (const t of toks) {
      if (words.includes(t)) s += 5; else if (words.some((w) => w.includes(t))) s += 2;
      if (title.split(" ").includes(t)) s += 4;
      if (blurb.split(" ").includes(t)) s += 2; else if (blurb.includes(t)) s += 1;
    }
    return { l, s };
  }).filter((x) => x.s > 0).sort((a, b) => b.s - a.s || a.l.title.localeCompare(b.l.title));
  return scored.slice(0, limit).map((x) => x.l);
}
