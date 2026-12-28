import { build, pic, seq, txt, PROVENANCE, UNREVIEWED } from "../author";
import type { Lesson } from "../schema";

const o1 = "g1.u1.l5.o1", o2 = "g1.u1.l5.o2", o3 = "g1.u1.l5.o3";

const story = [
  { text: "Pat is a cat.", image: "cat" },
  { text: "Pat has a hat.", image: "hat" },
  { text: "Pat has a map.", image: "map" },
  { text: "Pat has a pan.", image: "pan" },
  { text: "Pat sat on a mat.", image: "mat" },
];

export const lesson5: Lesson = {
  schemaVersion: 1,
  id: "g1.u1.l5", version: "1.0.0", sequence: 5,
  curriculumId: "kc-english", levelId: "grade-1", unitId: "g1.u1",
  title: "Pat the Cat",
  description: "Learners read their first mini-story, answer who and what questions, put the story in order and complete the unit check.",
  subject: "english", grade: 1, ageRange: [6, 7], proficiency: ["pre-A1", "A1"], durationMinutes: 45,
  objectives: [
    { id: o1, text: "Read the short-a story \"Pat the Cat\" with support.", studentText: "I can read a little story.", skillIds: ["reading.decode-short-a"] },
    { id: o2, text: "Answer who and what questions about the story.", studentText: "I can tell who and what in a story.", skillIds: ["reading.literal-comprehension"] },
    { id: o3, text: "Put the events of the story in order.", studentText: "I can put a story in order.", skillIds: ["reading.story-sequence", "writing.sentence-order"] },
  ],
  prerequisiteSkillIds: ["phonics.family-at", "phonics.family-ap-an", "grammar.this-is-a", "writing.sentence-order"],
  skillsTaught: ["reading.decode-short-a", "reading.literal-comprehension", "reading.story-sequence"],
  vocabulary: [
    { id: "cat", word: "cat", image: "cat", partOfSpeech: "noun", example: "Pat is a cat.", phonicsPatternIds: [], glosses: {} },
    { id: "hat", word: "hat", image: "hat", partOfSpeech: "noun", example: "Pat has a hat.", phonicsPatternIds: [], glosses: {} },
    { id: "map", word: "map", image: "map", partOfSpeech: "noun", example: "Pat has a map.", phonicsPatternIds: [], glosses: {} },
    { id: "pan", word: "pan", image: "pan", partOfSpeech: "noun", example: "Pat has a pan.", phonicsPatternIds: [], glosses: {} },
    { id: "mat", word: "mat", image: "mat", partOfSpeech: "noun", example: "Pat sat on a mat.", phonicsPatternIds: [], glosses: {} },
  ],
  phonics: [{ id: "g1.u1.l5.p-review", grapheme: "a", sound: "/æ/", description: "Review: short a in every word of the story.", exampleWords: ["Pat", "cat", "hat", "map", "pan", "sat", "mat"] }],
  grammar: [{ id: "g1.u1.l5.g-has", target: "Pat has a ___.", frame: "[Name] has a [noun].", note: "\"has\" is taught as a sight word in this unit." }],
  reading: {
    title: "Pat the Cat",
    sentences: story.map((s) => s.text),
    sightWords: ["is", "a", "has", "on"],
    images: story.map((s) => s.image),
  },
  comprehension: [],
  practice: [
    pic({ id: "l5.p01", level: "support", obj: o2, prompt: "Who is Pat?", answer: "cat", options: ["bat", "cat"], why: "Pat is a cat. The story says: Pat is a cat.", tags: ["reading"], speak: "Who is Pat?" }),
    pic({ id: "l5.p02", level: "support", obj: o2, prompt: "Pat has a hat. Point to the hat.", answer: "hat", options: ["hat", "cap"], why: "Pat has a hat.", tags: ["reading"], speak: "Pat has a hat." }),
    pic({ id: "l5.p03", level: "support", obj: o2, prompt: "What did Pat sit on?", answer: "mat", options: ["pan", "mat"], why: "Pat sat on a mat.", tags: ["reading"], speak: "What did Pat sit on?" }),
    pic({ id: "l5.p04", level: "support", obj: o2, prompt: "Which picture is the map?", answer: "map", options: ["pan", "mat", "map"], why: "Pat has a map.", tags: ["reading"], speak: "map" }),
    pic({ id: "l5.p13", level: "core", obj: o1, prompt: "Which picture rhymes with sat? Listen: sat.", answer: "cat", options: ["map", "cat"], why: "Sat and cat both end with -at.", tags: ["phonics"], speak: "cat" }),
    seq({ id: "l5.p14", level: "support", obj: o3, prompt: "Put the story in order.", steps: [story[0], story[1], story[4]], why: "First we meet Pat, then Pat has a hat, then Pat sat on the mat." }),
    txt({ id: "l5.p05", level: "core", obj: o2, prompt: "Who is Pat?", answer: "a cat", options: ["a cat", "a bat", "a pan"], why: "The story says: Pat is a cat.", tags: ["reading"], speak: "Who is Pat?" }),
    txt({ id: "l5.p06", level: "core", obj: o1, prompt: "Which sentence is in the story?", answer: "Pat has a map.", options: ["Pat has a fan.", "Pat has a map.", "Pat has a cap."], why: "The story says: Pat has a map.", tags: ["reading"], speak: "Pat has a map." }),
    seq({ id: "l5.p07", level: "core", obj: o3, prompt: "Put the story in order.", steps: story, why: "The story starts with who Pat is, then what Pat has, and ends with Pat sitting on the mat." }),
    txt({ id: "l5.p08", level: "core", obj: o1, prompt: "Which word rhymes with Pat?", answer: "mat", options: ["map", "mat", "pan"], why: "Pat and mat both end with -at.", tags: ["phonics"], speak: "mat" }),
    build({ id: "l5.p09", level: "challenge", obj: o1, sentence: "Pat sat on a mat.", image: "mat", distractors: ["hat"], why: "Pat sat on a mat. Pat has a capital P because it is a name." }),
    build({ id: "l5.p10", level: "challenge", obj: o1, sentence: "Pat has a hat.", image: "hat", distractors: ["cat"], why: "Pat has a hat." }),
    build({ id: "l5.p11", level: "challenge", obj: o1, sentence: "Pat has a map and a pan.", alt: ["Pat has a pan and a map."], why: "Either order is correct: Pat has a map and a pan." }),
    txt({ id: "l5.p12", level: "challenge", obj: o1, prompt: "Which word starts with /p/ and ends with -at?", answer: "Pat", options: ["cat", "Pat", "hat"], why: "Pat starts with /p/ and ends with -at.", tags: ["phonics"], speak: "Pat" }),
  ],
  assessment: [
    pic({ id: "l5.a01", level: "core", obj: o1, prompt: "Point to the desk.", answer: "desk", options: ["desk", "bag", "book"], why: "This is a desk. (Lesson 1)", tags: ["vocabulary"], speak: "desk" }),
    txt({ id: "l5.a02", level: "core", obj: o1, prompt: "Which word rhymes with cat? Listen: cat.", answer: "mat", options: ["mat", "pen", "map"], why: "Cat and mat both end with -at. (Lesson 2)", tags: ["phonics"], speak: "mat" }),
    pic({ id: "l5.a03", level: "core", obj: o1, prompt: "Point to the pan.", answer: "pan", options: ["pan", "fan", "cap"], why: "This is a pan. (Lesson 3)", tags: ["vocabulary"], speak: "pan" }),
    pic({ id: "l5.a04", level: "core", obj: o1, prompt: "Which hat is blue?", answer: "hat:blue", options: ["hat:green", "hat:blue", "hat:red"], why: "The blue hat is the one coloured blue. (Lesson 4)", tags: ["grammar"], speak: "a blue hat" }),
    txt({ id: "l5.a05", level: "core", obj: o2, prompt: "Who is Pat?", answer: "a cat", options: ["a bat", "a cat", "a pan"], why: "The story says: Pat is a cat. (Lesson 5)", tags: ["reading"], speak: "Who is Pat?" }),
    build({ id: "l5.a06", level: "core", obj: o1, sentence: "Pat sat on a mat.", image: "mat", why: "Pat sat on a mat. (Lesson 5)" }),
  ],
  teacher: {
    summary: "The unit's payoff: a fully decodable mini-story built only from words and patterns children already know, plus a short unit check that revisits all five lessons.",
    materials: ["Slides with the story, one sentence per slide", "Story page and worksheet at the right level", "Unit check (assessment) printed at A4 or Letter", "Answer key for teacher marking"],
    steps: [
      { phase: "warm-up", minutes: 4, instruction: "Quick review of the four word families (-at, -ap, -an). Say a word, children give a rhyme.", uses: ["flashcards"] },
      { phase: "present", minutes: 8, instruction: "Read Pat the Cat on the slides, pointing to each word. Read it again, with children echoing each sentence. Third time, children read with you.", uses: ["slides", "reading"] },
      { phase: "practise", minutes: 8, instruction: "Ask who and what questions aloud: Who is Pat? What does Pat have? Where did Pat sit? Then put the five sentence cards in order on the board.", uses: ["slides"] },
      { phase: "play", minutes: 8, instruction: "Launch the game: Story Sequencing, then Sentence Builder.", uses: ["game"] },
      { phase: "produce", minutes: 10, instruction: "Hand out the worksheet at the right level. Support learners match sentence to picture; challenge learners build the sentences.", uses: ["worksheet"] },
      { phase: "review", minutes: 7, instruction: "Unit check: give the assessment as a quiet individual task or with a teaching assistant reading the prompts aloud. Mark with the answer key and record which objectives need revisiting.", uses: ["assessment"] },
    ],
    misconceptions: [
      { issue: "Learners guess from the pictures rather than decoding.", response: "Cover the picture and ask them to point to the word they are reading. Sound out Pat: P-a-t." },
      { issue: "Learners read \"has\" as /hæs/ rather than /hæz/.", response: "Treat \"has\" as a sight word and say it naturally; do not over-correct." },
    ],
    assessmentCriteria: ["Reads the story with support and understands who Pat is.", "Answers two of three literal questions correctly.", "Orders at least four of five story sentences correctly.", "Scores at least 4 of 6 on the unit check."],
  },
  games: ["quiz", "vocab-match", "phonics", "memory", "sentence-builder", "story-sequence"],
  localization: { spellingVariants: {}, bilingualSupport: false },
  accessibility: { altTextRequired: true, notes: ["The story is short, decodable and presented one sentence at a time.", "Reduced-motion preference is respected."] },
  provenance: PROVENANCE,
  editorial: UNREVIEWED,
  changelog: [{ version: "1.0.0", date: "2026-12-08", summary: "First pilot draft." }],
};
