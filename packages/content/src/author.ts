import type { BuildItem, ChoiceItem, Level, SequenceItem } from "./schema";

/** Authoring helpers. They only build plain, schema-validated data; nothing here runs at render time. */
export const cid = (key: string) => key.replace(/[^a-z0-9]+/gi, "-").toLowerCase();

/** Split a sentence into word tiles; final punctuation is its own tile ("cat", "."). */
export const tokens = (sentence: string): string[] => sentence.match(/[A-Za-z']+|[.?!]/g) ?? [];

type Common = { id: string; level: Level; obj: string; why: string };

/** Choose a picture. `options` are art keys; the answer is one of them. */
export function pic(c: Common & { prompt: string; answer: string; options: string[]; tags?: ChoiceItem["tags"]; speak?: string }): ChoiceItem {
  return {
    kind: "choice", id: c.id, level: c.level, objectiveId: c.obj, explanation: c.why,
    prompt: c.prompt, speak: c.speak,
    choices: c.options.map((o) => ({ id: cid(o), image: o })),
    answerId: cid(c.answer), acceptedIds: [], tags: c.tags ?? [],
  };
}

/** Choose a word or sentence (text choices), optionally with a picture prompt. */
export function txt(c: Common & { prompt: string; image?: string; answer: string; options: string[]; tags?: ChoiceItem["tags"]; speak?: string }): ChoiceItem {
  return {
    kind: "choice", id: c.id, level: c.level, objectiveId: c.obj, explanation: c.why,
    prompt: c.prompt, promptImage: c.image, speak: c.speak,
    choices: c.options.map((o) => ({ id: cid(o), text: o })),
    answerId: cid(c.answer), acceptedIds: [], tags: c.tags ?? [],
  };
}

/** Build a sentence from tiles. */
export function build(c: Common & { sentence: string; image?: string; distractors?: string[]; alt?: string[]; prompt?: string }): BuildItem {
  return {
    kind: "build", id: c.id, level: c.level, objectiveId: c.obj, explanation: c.why,
    prompt: c.prompt ?? "Put the words in order to make a sentence.",
    image: c.image, words: tokens(c.sentence), distractors: c.distractors ?? [],
    acceptedAlternatives: (c.alt ?? []).map(tokens),
  };
}

/** Put pictured sentences in story order. Steps are given in the correct order. */
export function seq(c: Common & { prompt: string; steps: { text: string; image?: string }[] }): SequenceItem {
  return {
    kind: "sequence", id: c.id, level: c.level, objectiveId: c.obj, explanation: c.why, prompt: c.prompt,
    steps: c.steps.map((s, i) => ({ id: `step-${i + 1}`, text: s.text, image: s.image })),
  };
}

export const PROVENANCE = {
  creator: "KayClass (founder: Maxine Kok)",
  createdOn: "2026-12-08",
  source: "Original lesson content authored for KayClass. Drafted with AI assistance; requires human educational and rights review before publication.",
  license: "All rights reserved by KayClass. Free-sample lessons may be used by the downloading teacher in their own classroom.",
  commercialUse: "owned" as const,
  attribution: null,
  aiGenerated: "assisted" as const,
};

export const UNREVIEWED = {
  // No human sign-off yet. Automation never counts as a reviewer (see CONTENT_RIGHTS.md).
  stage: "automated-validation" as const,
  signoffs: [] as never[],
};

export const COLOUR_VARIANTS = { colour: "color", Colour: "Color", colours: "colors", Colours: "Colors" };
