import { createHash } from "node:crypto";
import { hasArt } from "@kayclass/art";
import { curriculum, units } from "./curriculum";
import { lesson1 } from "./lessons/l1";
import { lesson2 } from "./lessons/l2";
import { lesson3 } from "./lessons/l3";
import { lesson4 } from "./lessons/l4";
import { lesson5 } from "./lessons/l5";
import { unit2Lessons } from "./lessons/u2";
import { unit3Lessons } from "./lessons/u3";
import { unit4Lessons } from "./lessons/u4";
import { unit5Lessons } from "./lessons/u5";
import { unit6Lessons, unit7Lessons } from "./lessons/u6";
import { Lesson, Unit, Curriculum, Skill, type Item, type Level, REVIEW_STAGES } from "./schema";
import { skillIndex, skills } from "./skills";

export * from "./schema";
export { curriculum, units, skills, skillIndex };

/** Master British→American list. Variants are auto-detected per lesson, so a lesson only carries words it really uses. */
export const BRITISH_TO_AMERICAN: Record<string, string> = {
  colour: "color", Colour: "Color", colours: "colors", Colours: "Colors", coloured: "colored", Coloured: "Colored",
  recognise: "recognize", Recognise: "Recognize", emphasise: "emphasize", Emphasise: "Emphasize",
  "full stop": "period", "Full stop": "Period", organise: "organize", favourite: "favorite", centre: "center", grey: "gray",
};

/** Free-text fields only. Ids, enums, skill ids and art keys are never localised. */
const TEXT_KEYS = new Set(["title", "description", "text", "studentText", "prompt", "speak", "explanation", "example", "word", "words", "distractors", "sentences", "instruction", "summary", "materials", "issue", "response", "assessmentCriteria", "notes", "target", "frame", "note", "alt", "acceptedAlternatives"]);

function textOf(v: unknown, key = "", inText = false): string[] {
  const here = inText || TEXT_KEYS.has(key);
  if (typeof v === "string") return here ? [v] : [];
  if (Array.isArray(v)) return v.flatMap((x) => textOf(x, key, here));
  if (v && typeof v === "object") return Object.entries(v as Record<string, unknown>).flatMap(([k, x]) => (k === "spellingVariants" ? [] : textOf(x, k, false)));
  return [];
}
export function autoVariants(l: Lesson): Record<string, string> {
  const text = textOf(l).join("\n");
  return Object.fromEntries(Object.entries(BRITISH_TO_AMERICAN).filter(([gb]) => new RegExp(`\\b${gb}\\b`).test(text)));
}
const withVariants = (l: Lesson): Lesson => ({ ...l, localization: { ...l.localization, spellingVariants: { ...autoVariants(l), ...l.localization.spellingVariants } } });

export const lessons: Lesson[] = [lesson1, lesson2, lesson3, lesson4, lesson5, ...unit2Lessons, ...unit3Lessons, ...unit4Lessons, ...unit5Lessons, ...unit6Lessons, ...unit7Lessons].map(withVariants);

export type Variant = {
  /** "en-GB" (default) or "en-US" spelling. */
  spelling: "en-GB" | "en-US";
};

/** Stable content hash: every generated output is stamped with lessonId@version#hash so outputs can never silently drift from the source. */
export function contentHash(lesson: Lesson): string {
  return createHash("sha256").update(stableStringify(lesson)).digest("hex").slice(0, 8);
}
function stableStringify(v: unknown): string {
  if (Array.isArray(v)) return `[${v.map(stableStringify).join(",")}]`;
  if (v && typeof v === "object") {
    const o = v as Record<string, unknown>;
    return `{${Object.keys(o).sort().map((k) => `${JSON.stringify(k)}:${stableStringify(o[k])}`).join(",")}}`;
  }
  return JSON.stringify(v);
}
export function stamp(lesson: Lesson): string {
  return `${lesson.id}@${lesson.version}#${contentHash(lesson)}`;
}

/** Apply British→American (or leave as-is) using the lesson's declared spelling variants. */
export function localize(text: string, lesson: Lesson, variant: Variant["spelling"] = "en-GB"): string {
  if (variant === "en-GB") return text;
  let out = text;
  for (const [gb, us] of Object.entries(lesson.localization.spellingVariants)) {
    out = out.replace(new RegExp(`\\b${gb}\\b`, "g"), us);
  }
  return out;
}
/** Deep-localise human-readable text only (never ids, enums, skill ids or art keys). */
export function localizeLesson(lesson: Lesson, variant: Variant["spelling"]): Lesson {
  if (variant === "en-GB" || !hasVariants(lesson)) return lesson;
  const walk = (v: unknown, key = "", inText = false): unknown => {
    const here = inText || TEXT_KEYS.has(key);
    if (typeof v === "string") return here ? localize(v, lesson, variant) : v;
    if (Array.isArray(v)) return v.map((x) => walk(x, key, here));
    if (v && typeof v === "object") return Object.fromEntries(Object.entries(v as Record<string, unknown>).map(([k, x]) => [k, k === "spellingVariants" ? x : walk(x, k, false)]));
    return v;
  };
  return walk(lesson) as Lesson;
}
export function hasVariants(lesson: Lesson): boolean {
  return Object.keys(lesson.localization.spellingVariants).length > 0;
}

export function lessonById(id: string): Lesson | undefined {
  return lessons.find((l) => l.id === id);
}
export function lessonsInUnit(unitId: string): Lesson[] {
  const u = units.find((x) => x.id === unitId);
  return u ? u.lessonIds.map((id) => lessonById(id)).filter((l): l is Lesson => !!l) : [];
}

export { LEVEL_ORDER, levelsForDifficulty } from "./levels";
import { LEVEL_ORDER } from "./levels";

/** Join tiles into display text: no space before punctuation. */
export function joinTiles(tiles: string[]): string {
  return tiles.join(" ").replace(/ ([.?!])/g, "$1");
}

export function itemWords(item: Item): string[] {
  if (item.kind === "choice") return [item.prompt, ...item.choices.map((c) => c.text ?? "")];
  if (item.kind === "build") return [item.prompt, ...item.words, ...item.distractors];
  return [item.prompt, ...item.steps.map((s) => s.text)];
}

// ---------------------------------------------------------------------------------------------
// Automated validation (gate 2 of the editorial workflow). Returns human-readable problems.
// Passing this gate NEVER implies educational, rights, or visual review.
// ---------------------------------------------------------------------------------------------
export interface Problem { lessonId: string; where: string; message: string }

export function validateAll(): Problem[] {
  const problems: Problem[] = [];
  const add = (lessonId: string, where: string, message: string) => problems.push({ lessonId, where, message });

  const c = Curriculum.safeParse(curriculum);
  if (!c.success) add("-", "curriculum", c.error.message);
  for (const u of units) { const r = Unit.safeParse(u); if (!r.success) add("-", `unit ${u.id}`, r.error.message); }
  for (const s of skills) { const r = Skill.safeParse(s); if (!r.success) add("-", `skill ${s.id}`, r.error.message); }

  // skill graph: prerequisites exist and are acyclic
  for (const s of skills) for (const p of s.prerequisites) if (!skillIndex.has(p)) add("-", `skill ${s.id}`, `unknown prerequisite ${p}`);
  const visiting = new Set<string>(), done = new Set<string>();
  const dfs = (id: string): boolean => {
    if (done.has(id)) return false;
    if (visiting.has(id)) return true;
    visiting.add(id);
    for (const p of skillIndex.get(id)?.prerequisites ?? []) if (dfs(p)) return true;
    visiting.delete(id); done.add(id); return false;
  };
  for (const s of skills) if (dfs(s.id)) add("-", "skills", `prerequisite cycle involving ${s.id}`);

  const seenIds = new Set<string>();
  const taught = new Set<string>(["phonics.letter-names"]); // assumed entry skill
  for (const u of units) {
    for (const lid of u.lessonIds) if (!lessonById(lid)) add("-", `unit ${u.id}`, `lesson ${lid} not found`);
  }

  const ordered = [...lessons].sort((a, b) => a.sequence - b.sequence);
  for (const l of ordered) {
    const r = Lesson.safeParse(l);
    if (!r.success) {
      for (const issue of r.error.issues) add(l.id, issue.path.join("."), issue.message);
      continue;
    }
    if (seenIds.has(l.id)) add(l.id, "id", "duplicate lesson id");
    seenIds.add(l.id);

    const unit = units.find((u) => u.id === l.unitId);
    if (!unit) add(l.id, "unitId", `unknown unit ${l.unitId}`);
    else if (!unit.lessonIds.includes(l.id)) add(l.id, "unitId", "lesson is not listed in its unit");
    if (l.curriculumId !== curriculum.id) add(l.id, "curriculumId", "unknown curriculum");
    if (!curriculum.levels.some((lv) => lv.id === l.levelId)) add(l.id, "levelId", "unknown level");

    // skills & prerequisites must be taught earlier in the unit (or be an assumed entry skill)
    for (const sid of [...l.skillsTaught, ...l.prerequisiteSkillIds, ...l.objectives.flatMap((o) => o.skillIds)])
      if (!skillIndex.has(sid)) add(l.id, "skills", `unknown skill ${sid}`);
    for (const sid of l.prerequisiteSkillIds) if (!taught.has(sid)) add(l.id, "prerequisiteSkillIds", `prerequisite ${sid} is not taught in an earlier lesson`);
    for (const sid of l.skillsTaught) for (const p of skillIndex.get(sid)?.prerequisites ?? []) if (!taught.has(p) && !l.skillsTaught.includes(p)) add(l.id, "skillsTaught", `${sid} needs ${p}, which is not taught earlier`);
    l.skillsTaught.forEach((s) => taught.add(s));

    const objectiveIds = new Set(l.objectives.map((o) => o.id));
    for (const o of l.objectives) for (const sid of o.skillIds) if (![...l.skillsTaught, ...l.prerequisiteSkillIds].includes(sid)) add(l.id, `objective ${o.id}`, `skill ${sid} is neither taught nor a prerequisite`);

    // vocabulary art
    for (const v of l.vocabulary) if (!hasArt(v.image)) add(l.id, `vocab ${v.id}`, `no art for "${v.image}"`);
    const patternIds = new Set(l.phonics.map((p) => p.id));
    for (const v of l.vocabulary) for (const p of v.phonicsPatternIds) if (!patternIds.has(p)) add(l.id, `vocab ${v.id}`, `unknown phonics pattern ${p}`);

    // items
    const itemIds = new Set<string>();
    const all: Item[] = [...l.practice, ...l.assessment];
    for (const it of all) {
      if (itemIds.has(it.id)) add(l.id, `item ${it.id}`, "duplicate item id");
      itemIds.add(it.id);
      if (!objectiveIds.has(it.objectiveId)) add(l.id, `item ${it.id}`, `unknown objective ${it.objectiveId}`);
      if (it.kind === "choice") {
        const ids = it.choices.map((x) => x.id);
        if (new Set(ids).size !== ids.length) add(l.id, `item ${it.id}`, "duplicate choice ids");
        if (!ids.includes(it.answerId)) add(l.id, `item ${it.id}`, "answerId is not one of the choices");
        for (const a of it.acceptedIds) if (!ids.includes(a)) add(l.id, `item ${it.id}`, `acceptedId ${a} is not a choice`);
        for (const ch of it.choices) if (ch.image && !hasArt(ch.image)) add(l.id, `item ${it.id}`, `no art for "${ch.image}"`);
        if (it.promptImage && !hasArt(it.promptImage)) add(l.id, `item ${it.id}`, `no art for "${it.promptImage}"`);
        // no two choices may be identical text/image
        const keys = it.choices.map((x) => x.text ?? x.image);
        if (new Set(keys).size !== keys.length) add(l.id, `item ${it.id}`, "two choices are identical");
      } else if (it.kind === "build") {
        if (!/^[A-Z]/.test(it.words[0]) ) add(l.id, `item ${it.id}`, "sentence must start with a capital letter");
        if (!/^[.?!]$/.test(it.words[it.words.length - 1])) add(l.id, `item ${it.id}`, "final tile must be punctuation");
        if (it.image && !hasArt(it.image)) add(l.id, `item ${it.id}`, `no art for "${it.image}"`);
        const canon = [...it.words].sort().join("|");
        for (const alt of it.acceptedAlternatives) if ([...alt].sort().join("|") !== canon) add(l.id, `item ${it.id}`, "an accepted alternative uses different words");
        for (const d of it.distractors) if (it.words.includes(d)) add(l.id, `item ${it.id}`, `distractor "${d}" is also a correct word (ambiguous)`);
      } else {
        for (const s of it.steps) if (s.image && !hasArt(s.image)) add(l.id, `item ${it.id}`, `no art for "${s.image}"`);
      }
    }
    for (const lv of LEVEL_ORDER) {
      const n = l.practice.filter((i) => i.level === lv).length;
      if (n < (lv === "challenge" ? 3 : 4)) add(l.id, "practice", `needs more ${lv} items (has ${n})`);
    }
    // answer-position variety (avoid "always the first option")
    const positions = new Set(l.practice.filter((i): i is Extract<Item, { kind: "choice" }> => i.kind === "choice").map((i) => i.choices.findIndex((c) => c.id === i.answerId)));
    if (positions.size < 2) add(l.id, "practice", "correct answer is always in the same position");

    // reading
    if (l.reading.images.length && l.reading.images.length !== l.reading.sentences.length) add(l.id, "reading", "images and sentences must align one-to-one");
    for (const img of l.reading.images) if (!hasArt(img)) add(l.id, "reading", `no art for "${img}"`);

    // games must be supportable by the content
    const choiceItems = l.practice.filter((i) => i.kind === "choice");
    const support: Record<string, number> = {
      quiz: choiceItems.length,
      phonics: choiceItems.filter((i) => i.kind === "choice" && i.tags.includes("phonics")).length,
      "sentence-builder": l.practice.filter((i) => i.kind === "build").length,
      "story-sequence": l.practice.filter((i) => i.kind === "sequence").length,
      "vocab-match": l.vocabulary.length,
      memory: l.vocabulary.length,
    };
    for (const m of l.games) if (support[m] < 3 && !(m === "story-sequence" && support[m] >= 1)) add(l.id, "games", `mode ${m} listed but only ${support[m]} supporting items`);

    // localisation: every variant key must actually occur, otherwise it is dead weight
    const blob = textOf(l).join("\n");
    for (const gb of Object.keys(l.localization.spellingVariants)) if (!new RegExp(`\\b${gb}\\b`).test(blob)) add(l.id, "localization", `variant "${gb}" never appears in the lesson text`);

    // editorial integrity: a stage beyond automation must carry named human sign-offs
    const stageIdx = REVIEW_STAGES.indexOf(l.editorial.stage);
    const need = REVIEW_STAGES.slice(2, stageIdx + 1); // every human gate up to the current stage
    for (const st of need) if (!l.editorial.signoffs.some((s) => s.stage === st)) add(l.id, "editorial", `stage ${l.editorial.stage} requires a named sign-off for ${st}`);
    if (l.provenance.commercialUse !== "owned" && l.editorial.stage === "published") add(l.id, "provenance", "cannot publish without owned/licensed commercial rights");
  }
  return problems;
}

export function isReviewed(l: Lesson): boolean {
  return REVIEW_STAGES.indexOf(l.editorial.stage) >= REVIEW_STAGES.indexOf("approved");
}
export function reviewLabel(l: Lesson): string {
  return isReviewed(l) ? "Reviewed" : "Pilot draft: awaiting educational and rights review";
}
