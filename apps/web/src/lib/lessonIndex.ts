import { lessons, units } from "@kayclass/content";
import { resources, slug } from "./data";

export interface LessonIdx {
  id: string; href: string; title: string; unit: string; blurb: string; words: string[]; minutes: number;
  files: { type: string; label: string; preview: string; id: string }[];
}
const LABEL: Record<string, string> = { worksheet: "Worksheet", slides: "Slides", flashcards: "Flashcards", game: "Class game", assessment: "Quick check", "answer-key": "Answer key", reading: "Reading page" };
const SHOW = ["worksheet", "slides", "flashcards", "game", "assessment", "answer-key"];

/** Small, serialisable index of every lesson, built at build time and searched on the device. */
export function buildLessonIndex(withFiles: boolean): LessonIdx[] {
  return lessons.map((l) => ({
    id: l.id, href: `/learning/${slug(l.unitId)}/${slug(l.id)}`, title: l.title,
    unit: units.find((u) => u.id === l.unitId)?.title ?? "", blurb: l.description,
    words: l.vocabulary.map((v) => v.word), minutes: l.durationMinutes,
    files: withFiles ? SHOW.map((t) => resources.find((r) => r.lessonId === l.id && r.type === t)).filter((r): r is NonNullable<typeof r> => !!r).map((r) => ({ type: r.type, label: LABEL[r.type], preview: r.preview, id: r.id })) : [],
  }));
}
