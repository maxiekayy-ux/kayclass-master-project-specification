import { z } from "zod";

/**
 * KayClass canonical content schema (v1).
 * One reviewed Lesson definition is the single source for worksheets, slides, flashcards,
 * games, assessments and answer keys. See CONTENT_SCHEMA.md.
 */
export const SCHEMA_VERSION = 1 as const;

const id = z.string().regex(/^[a-z0-9][a-z0-9._-]*$/, "ids are lowercase kebab/dot");
const semver = z.string().regex(/^\d+\.\d+\.\d+$/);

export const Level = z.enum(["support", "core", "challenge"]);
export type Level = z.infer<typeof Level>;

export const Proficiency = z.enum(["pre-A1", "A1", "A2"]);

export const Provenance = z.object({
  creator: z.string().min(1),
  createdOn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  source: z.string().min(1), // e.g. "original, authored for KayClass"
  license: z.string().min(1), // licence of the material itself
  commercialUse: z.enum(["owned", "licensed", "not-permitted", "unknown"]),
  attribution: z.string().nullable(),
  aiGenerated: z.enum(["none", "assisted", "generated"]),
});
export type Provenance = z.infer<typeof Provenance>;

export const REVIEW_STAGES = [
  "draft",
  "automated-validation",
  "educational-review",
  "rights-review",
  "visual-review",
  "testing",
  "approved",
  "published",
] as const;
export const ReviewStage = z.enum(REVIEW_STAGES);

export const EditorialStatus = z.object({
  stage: ReviewStage,
  /** Each completed gate must name a human reviewer. Automation never counts as a reviewer. */
  signoffs: z.array(
    z.object({
      stage: ReviewStage,
      reviewer: z.string().min(1),
      date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
      notes: z.string().optional(),
    }),
  ),
});

export const Objective = z.object({
  id,
  text: z.string().min(3), // "I can ..." style, child-friendly phrasing lives in studentText
  studentText: z.string().min(3),
  skillIds: z.array(id).min(1),
});

export const VocabItem = z.object({
  id,
  word: z.string().min(1),
  image: z.string().min(1), // key into @kayclass/art
  partOfSpeech: z.enum(["noun", "adjective", "verb", "other"]),
  example: z.string().min(3),
  phonicsPatternIds: z.array(id).default([]),
  /** Optional bilingual support. English-only is the default; these are reviewed by a native speaker before release. */
  glosses: z.record(z.string(), z.string()).default({}),
});

export const PhonicsPattern = z.object({
  id,
  grapheme: z.string(),
  sound: z.string(), // phoneme notation as taught, e.g. "/æ/"
  description: z.string(),
  exampleWords: z.array(z.string()).min(1),
});

export const GrammarTarget = z.object({ id, target: z.string(), frame: z.string(), note: z.string().optional() });

const base = {
  id,
  level: Level,
  objectiveId: id,
  explanation: z.string().min(3), // why the answer is right; shown after answering, never shames
};

export const Choice = z.object({
  id,
  text: z.string().optional(),
  image: z.string().optional(),
  alt: z.string().optional(),
}).refine((c) => c.text || c.image, "choice needs text or image");

export const ChoiceItem = z.object({
  ...base,
  kind: z.literal("choice"),
  prompt: z.string().min(2),
  promptImage: z.string().optional(),
  /** Text read aloud when speech is enabled (the target word/sentence); defaults to prompt. */
  speak: z.string().optional(),
  choices: z.array(Choice).min(2).max(4),
  answerId: id,
  acceptedIds: z.array(id).default([]),
  tags: z.array(z.enum(["phonics", "vocabulary", "grammar", "reading"])).default([]),
});

export const BuildItem = z.object({
  ...base,
  kind: z.literal("build"),
  prompt: z.string().min(2),
  image: z.string().optional(),
  words: z.array(z.string().min(1)).min(4).max(10), // canonical tile order; first word capitalised; final tile is punctuation
  distractors: z.array(z.string()).default([]),
  /** Other full sentences that are also correct (e.g. adjective order alternatives). */
  acceptedAlternatives: z.array(z.array(z.string())).default([]),
});

export const SequenceItem = z.object({
  ...base,
  kind: z.literal("sequence"),
  prompt: z.string().min(2),
  steps: z.array(z.object({ id, text: z.string(), image: z.string().optional() })).min(3).max(6),
});

export const Item = z.discriminatedUnion("kind", [ChoiceItem, BuildItem, SequenceItem]);
export type Item = z.infer<typeof Item>;
export type ChoiceItem = z.infer<typeof ChoiceItem>;
export type BuildItem = z.infer<typeof BuildItem>;
export type SequenceItem = z.infer<typeof SequenceItem>;

export const TeacherStep = z.object({
  phase: z.enum(["warm-up", "present", "practise", "play", "produce", "review"]),
  minutes: z.number().int().positive(),
  instruction: z.string().min(10),
  /** Which generated output supports this step. */
  uses: z.array(z.enum(["slides", "flashcards", "game", "worksheet", "reading", "assessment"])).default([]),
});

export const GameMode = z.enum(["quiz", "vocab-match", "phonics", "sentence-builder", "memory", "story-sequence"]);
export type GameMode = z.infer<typeof GameMode>;

export const Reading = z.object({
  title: z.string(),
  sentences: z.array(z.string().min(2)).min(3),
  /** High-frequency words taught as whole words rather than decoded. */
  sightWords: z.array(z.string()).default([]),
  /** Illustrated for each sentence, in order (optional). */
  images: z.array(z.string()).default([]),
});

export const Lesson = z.object({
  schemaVersion: z.literal(SCHEMA_VERSION),
  id,
  version: semver,
  sequence: z.number().int().positive(),
  curriculumId: id,
  levelId: id,
  unitId: id,
  title: z.string().min(3),
  description: z.string().min(10),
  subject: z.literal("english"),
  grade: z.number().int().min(0).max(6),
  ageRange: z.tuple([z.number().int(), z.number().int()]),
  proficiency: z.array(Proficiency).min(1),
  durationMinutes: z.number().int().positive(),
  objectives: z.array(Objective).min(1),
  prerequisiteSkillIds: z.array(id).default([]),
  skillsTaught: z.array(id).min(1),
  vocabulary: z.array(VocabItem).min(4),
  phonics: z.array(PhonicsPattern).default([]),
  grammar: z.array(GrammarTarget).default([]),
  reading: Reading,
  comprehension: z.array(ChoiceItem).default([]), // subset view; also present in practice
  practice: z.array(Item).min(8),
  assessment: z.array(Item).min(4),
  teacher: z.object({
    summary: z.string().min(10),
    materials: z.array(z.string()),
    steps: z.array(TeacherStep).min(4),
    misconceptions: z.array(z.object({ issue: z.string(), response: z.string() })).default([]),
    assessmentCriteria: z.array(z.string()).min(1),
  }),
  games: z.array(GameMode).min(3),
  localization: z.object({
    /** British spellings → American. Used to generate en-US variants of every output. */
    spellingVariants: z.record(z.string(), z.string()).default({}),
    bilingualSupport: z.boolean().default(false),
  }),
  accessibility: z.object({
    altTextRequired: z.literal(true),
    notes: z.array(z.string()),
  }),
  provenance: Provenance,
  editorial: EditorialStatus,
  changelog: z.array(z.object({ version: semver, date: z.string(), summary: z.string() })).min(1),
});
export type Lesson = z.infer<typeof Lesson>;

export const Skill = z.object({
  id,
  name: z.string(),
  domain: z.enum(["vocabulary", "phonics", "grammar", "reading", "writing", "listening-speaking"]),
  prerequisites: z.array(id).default([]),
});
export type Skill = z.infer<typeof Skill>;

export const Unit = z.object({
  id,
  curriculumId: id,
  levelId: id,
  sequence: z.number().int().positive(),
  title: z.string(),
  summary: z.string(),
  bigIdea: z.string(),
  lessonIds: z.array(id).min(1),
  weeks: z.number().positive(),
  free: z.boolean(),
});
export type Unit = z.infer<typeof Unit>;

export const Curriculum = z.object({
  id,
  title: z.string(),
  description: z.string(),
  /** Never set to claim official alignment unless independently checked and documented. */
  externalAlignment: z.literal("none-claimed"),
  levels: z.array(z.object({ id, title: z.string(), grade: z.number(), ageRange: z.tuple([z.number(), z.number()]) })),
});
export type Curriculum = z.infer<typeof Curriculum>;
