import { build, pic, txt, PROVENANCE, UNREVIEWED, COLOUR_VARIANTS } from "../author";
import type { Lesson } from "../schema";

const o1 = "g1.u1.l4.o1", o2 = "g1.u1.l4.o2";

export const lesson4: Lesson = {
  schemaVersion: 1,
  id: "g1.u1.l4", version: "1.0.0", sequence: 4,
  curriculumId: "kc-english", levelId: "grade-1", unitId: "g1.u1",
  title: "A Red Hat",
  description: "Learners name red, blue, green and yellow and put a colour word before a noun: \"I see a red hat.\"",
  subject: "english", grade: 1, ageRange: [6, 7], proficiency: ["pre-A1", "A1"], durationMinutes: 40,
  objectives: [
    { id: o1, text: "Name the colours red, blue, green and yellow.", studentText: "I can say red, blue, green and yellow.", skillIds: ["vocab.colours"] },
    { id: o2, text: "Say and build a sentence with a colour word before a noun: \"I see a red hat.\"", studentText: "I can say \"I see a red hat.\"", skillIds: ["grammar.adjective-noun", "writing.sentence-order"] },
  ],
  prerequisiteSkillIds: ["grammar.i-see-a", "vocab.classroom-objects", "writing.sentence-order"],
  skillsTaught: ["vocab.colours", "grammar.adjective-noun"],
  vocabulary: [
    { id: "red", word: "red", image: "swatch:red", partOfSpeech: "adjective", example: "I see a red hat.", phonicsPatternIds: [], glosses: {} },
    { id: "blue", word: "blue", image: "swatch:blue", partOfSpeech: "adjective", example: "I see a blue cap.", phonicsPatternIds: [], glosses: {} },
    { id: "green", word: "green", image: "swatch:green", partOfSpeech: "adjective", example: "I see a green mat.", phonicsPatternIds: [], glosses: {} },
    { id: "yellow", word: "yellow", image: "swatch:yellow", partOfSpeech: "adjective", example: "I see a yellow fan.", phonicsPatternIds: [], glosses: {} },
  ],
  phonics: [],
  grammar: [{ id: "g1.u1.l4.g-adj", target: "I see a [colour] [noun].", frame: "I see a [colour] [noun].", note: "In English the colour comes before the noun. Learners whose first language puts adjectives after the noun need extra practice." }],
  reading: {
    title: "Colours Everywhere",
    sentences: ["I see a red hat.", "I see a blue cap.", "I see a green mat.", "I see a yellow fan."],
    sightWords: ["I", "see", "a"],
    images: ["hat:red", "cap:blue", "mat:green", "fan:yellow"],
  },
  comprehension: [],
  practice: [
    pic({ id: "l4.p01", level: "support", obj: o1, prompt: "Point to red.", answer: "swatch:red", options: ["swatch:blue", "swatch:red"], why: "This colour is red.", tags: ["vocabulary"], speak: "red" }),
    pic({ id: "l4.p02", level: "support", obj: o1, prompt: "Point to blue.", answer: "swatch:blue", options: ["swatch:blue", "swatch:green", "swatch:yellow"], why: "This colour is blue.", tags: ["vocabulary"], speak: "blue" }),
    pic({ id: "l4.p03", level: "support", obj: o1, prompt: "Point to green.", answer: "swatch:green", options: ["swatch:red", "swatch:green"], why: "This colour is green.", tags: ["vocabulary"], speak: "green" }),
    pic({ id: "l4.p04", level: "support", obj: o1, prompt: "Point to yellow.", answer: "swatch:yellow", options: ["swatch:green", "swatch:red", "swatch:yellow"], why: "This colour is yellow.", tags: ["vocabulary"], speak: "yellow" }),
    pic({ id: "l4.p05", level: "core", obj: o2, prompt: "Which hat is red?", answer: "hat:red", options: ["hat:blue", "hat:red", "hat:green"], why: "The red hat is the one coloured red.", tags: ["grammar"], speak: "a red hat" }),
    pic({ id: "l4.p06", level: "core", obj: o2, prompt: "Which cap is blue?", answer: "cap:blue", options: ["cap:yellow", "cap:red", "cap:blue"], why: "The blue cap is the one coloured blue.", tags: ["grammar"], speak: "a blue cap" }),
    txt({ id: "l4.p07", level: "core", obj: o1, prompt: "What colour is the mat?", image: "mat:green", answer: "green", options: ["red", "green", "blue"], why: "The mat is green.", tags: ["vocabulary"], speak: "green" }),
    txt({ id: "l4.p08", level: "core", obj: o2, prompt: "Which sentence matches the picture?", image: "fan:yellow", answer: "I see a yellow fan.", options: ["I see a yellow fan.", "I see a green fan.", "I see a yellow cap."], why: "The picture shows a yellow fan.", tags: ["grammar"], speak: "I see a yellow fan." }),
    build({ id: "l4.p09", level: "challenge", obj: o2, sentence: "I see a red hat.", image: "hat:red", distractors: ["blue"], why: "The colour word goes before the noun: a red hat." }),
    build({ id: "l4.p10", level: "challenge", obj: o2, sentence: "I see a blue cap.", image: "cap:blue", distractors: ["red"], why: "I see a blue cap." }),
    build({ id: "l4.p11", level: "challenge", obj: o2, sentence: "I see a green mat.", image: "mat:green", distractors: ["yellow"], why: "I see a green mat." }),
    pic({ id: "l4.p12", level: "challenge", obj: o2, prompt: "Which bag is yellow?", answer: "bag:yellow", options: ["bag:red", "bag:yellow", "bag:blue"], why: "The yellow bag is the one coloured yellow.", tags: ["grammar"], speak: "a yellow bag" }),
  ],
  assessment: [
    pic({ id: "l4.a01", level: "core", obj: o1, prompt: "Point to green.", answer: "swatch:green", options: ["swatch:yellow", "swatch:green", "swatch:red"], why: "This colour is green.", tags: ["vocabulary"], speak: "green" }),
    pic({ id: "l4.a02", level: "core", obj: o2, prompt: "Which pen is blue?", answer: "pen:blue", options: ["pen:red", "pen:green", "pen:blue"], why: "The blue pen is the one coloured blue.", tags: ["grammar"], speak: "a blue pen" }),
    txt({ id: "l4.a03", level: "core", obj: o1, prompt: "What colour is the hat?", image: "hat:red", answer: "red", options: ["red", "yellow", "green"], why: "The hat is red.", tags: ["vocabulary"], speak: "red" }),
    txt({ id: "l4.a04", level: "core", obj: o2, prompt: "Which sentence matches the picture?", image: "book:blue", answer: "I see a blue book.", options: ["I see a red book.", "I see a blue book.", "I see a blue bag."], why: "The picture shows a blue book.", tags: ["grammar"], speak: "I see a blue book." }),
    build({ id: "l4.a05", level: "core", obj: o2, sentence: "I see a yellow hat.", image: "hat:yellow", why: "I see a yellow hat." }),
  ],
  teacher: {
    summary: "Colour words are vocabulary-heavy and not decodable at this stage, so this lesson is oral and visual first. The new grammar is only the position of the colour word: before the noun.",
    materials: ["Coloured paper or crayons in red, blue, green and yellow", "Objects from earlier lessons in different colours (hat, cap, mat, fan, bag)", "Slides", "Worksheet at the right level"],
    steps: [
      { phase: "warm-up", minutes: 4, instruction: "Hold up coloured paper one sheet at a time. Say the colour, children repeat. Then hold up a hat and ask \"What is this?\" to review.", uses: ["flashcards"] },
      { phase: "present", minutes: 8, instruction: "Show the four colour slides, then the coloured-object slides. Model the pattern aloud: a red hat. Colour first, object second.", uses: ["slides"] },
      { phase: "practise", minutes: 7, instruction: "Colour hunt: say \"Find something red.\" Children point or fetch. Then they say \"I see a red ___.\" with support from the frame on the board.", uses: ["slides"] },
      { phase: "play", minutes: 8, instruction: "Launch the game: Vocabulary Matching with colours, then Sentence Builder.", uses: ["game"] },
      { phase: "produce", minutes: 10, instruction: "Hand out the worksheet at the right level. Support learners colour and circle; challenge learners build the colour sentences.", uses: ["worksheet"] },
      { phase: "review", minutes: 3, instruction: "Each child finishes the sentence \"I see a ___ ___.\" using something they can see right now.", uses: [] },
    ],
    misconceptions: [
      { issue: "Learners put the colour after the noun (\"a hat red\").", response: "Use two colours of tape on the floor: stand on the colour first, then the noun. Repeat \"colour first\" as a chant." },
      { issue: "Learners say \"a yellow\" without a noun.", response: "Always ask \"A yellow what?\" and hold up the object." },
    ],
    assessmentCriteria: ["Names red, blue, green and yellow (at least 3 of 4).", "Selects a coloured object from a spoken description.", "Builds a sentence with the colour word before the noun."],
  },
  games: ["quiz", "vocab-match", "memory", "sentence-builder"],
  localization: { spellingVariants: COLOUR_VARIANTS, bilingualSupport: false },
  accessibility: { altTextRequired: true, notes: ["Colours are always named in alt text, so no answer depends on colour perception alone.", "For learners with colour-vision differences, the teacher can pair each colour card with the written colour word.", "Reduced-motion preference is respected."] },
  provenance: PROVENANCE,
  editorial: UNREVIEWED,
  changelog: [{ version: "1.0.0", date: "2026-12-08", summary: "First pilot draft." }],
};
