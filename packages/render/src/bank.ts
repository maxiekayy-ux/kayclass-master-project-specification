import { altText, svg } from "@kayclass/art";
import { localizeLesson, reviewLabel, stamp, type Lesson, type Variant } from "@kayclass/content";
import type { Bank } from "@kayclass/game-runtime/types";

/** Every image key a lesson uses (vocabulary, items, reading). */
export function artKeys(lesson: Lesson): string[] {
  const keys = new Set<string>();
  lesson.vocabulary.forEach((v) => keys.add(v.image));
  lesson.reading.images.forEach((k) => keys.add(k));
  for (const it of [...lesson.practice, ...lesson.assessment]) {
    if (it.kind === "choice") { it.choices.forEach((c) => c.image && keys.add(c.image)); if (it.promptImage) keys.add(it.promptImage); }
    else if (it.kind === "build") { if (it.image) keys.add(it.image); }
    else it.steps.forEach((s) => s.image && keys.add(s.image));
  }
  return [...keys].sort();
}

/** Build the serialisable game bank from ONE lesson definition. Assessment items are never put in games. */
export function buildBank(source: Lesson, spelling: Variant["spelling"] = "en-GB"): Bank {
  const lesson = localizeLesson(source, spelling);
  const keys = artKeys(lesson);
  return {
    lessonId: lesson.id,
    lessonTitle: lesson.title,
    stamp: `${stamp(source)}${spelling === "en-US" ? " en-US" : ""}`,
    reviewLabel: reviewLabel(source),
    locale: spelling,
    modes: lesson.games,
    vocab: lesson.vocabulary.map((v) => ({ id: v.id, word: v.word, image: v.image })),
    objectives: lesson.objectives.map((o) => ({ id: o.id, studentText: o.studentText })),
    items: lesson.practice,
    art: Object.fromEntries(keys.map((k) => [k, svg(k)])),
    alt: Object.fromEntries(keys.map((k) => [k, altText(k)])),
  };
}
