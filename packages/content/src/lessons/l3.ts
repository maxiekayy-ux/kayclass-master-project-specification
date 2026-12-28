import { build, pic, txt, PROVENANCE, UNREVIEWED } from "../author";
import type { Lesson } from "../schema";

const o1 = "g1.u1.l3.o1", o2 = "g1.u1.l3.o2", o3 = "g1.u1.l3.o3";

export const lesson3: Lesson = {
  schemaVersion: 1,
  id: "g1.u1.l3", version: "1.0.0", sequence: 3,
  curriculumId: "kc-english", levelId: "grade-1", unitId: "g1.u1",
  title: "A Cap, a Map, a Pan",
  description: "Learners extend short /a/ to the -ap and -an families (cap, map, pan, fan) and say and build \"I see a ___.\"",
  subject: "english", grade: 1, ageRange: [6, 7], proficiency: ["pre-A1", "A1"], durationMinutes: 40,
  objectives: [
    { id: o1, text: "Name and recognise cap, map, pan and fan.", studentText: "I can say cap, map, pan and fan.", skillIds: ["phonics.family-ap-an"] },
    { id: o2, text: "Hear and match rhymes in the -ap and -an families.", studentText: "I can hear words that rhyme with cap and pan.", skillIds: ["phonics.family-ap-an", "phonics.short-a"] },
    { id: o3, text: "Say and build \"I see a ___.\"", studentText: "I can say \"I see a cap.\"", skillIds: ["grammar.i-see-a", "writing.sentence-order"] },
  ],
  prerequisiteSkillIds: ["phonics.family-at", "phonics.short-a", "grammar.this-is-a", "writing.sentence-order"],
  skillsTaught: ["phonics.family-ap-an", "grammar.i-see-a"],
  vocabulary: [
    { id: "cap", word: "cap", image: "cap", partOfSpeech: "noun", example: "I see a cap.", phonicsPatternIds: ["g1.u1.l3.p-ap"], glosses: {} },
    { id: "map", word: "map", image: "map", partOfSpeech: "noun", example: "I see a map.", phonicsPatternIds: ["g1.u1.l3.p-ap"], glosses: {} },
    { id: "pan", word: "pan", image: "pan", partOfSpeech: "noun", example: "I see a pan.", phonicsPatternIds: ["g1.u1.l3.p-an"], glosses: {} },
    { id: "fan", word: "fan", image: "fan", partOfSpeech: "noun", example: "I see a fan.", phonicsPatternIds: ["g1.u1.l3.p-an"], glosses: {} },
  ],
  phonics: [
    { id: "g1.u1.l3.p-ap", grapheme: "-ap", sound: "/æp/", description: "cap and map end with -ap and rhyme.", exampleWords: ["cap", "map"] },
    { id: "g1.u1.l3.p-an", grapheme: "-an", sound: "/æn/", description: "pan and fan end with -an and rhyme.", exampleWords: ["pan", "fan"] },
  ],
  grammar: [{ id: "g1.u1.l3.g-see", target: "I see a ___.", frame: "I see a [noun].", note: "Connects naturally to a picture walk or a classroom treasure hunt." }],
  reading: {
    title: "I See",
    sentences: ["I see a cap.", "I see a map.", "I see a pan.", "I see a fan."],
    sightWords: ["I", "see", "a"],
    images: ["cap", "map", "pan", "fan"],
  },
  comprehension: [],
  practice: [
    pic({ id: "l3.p01", level: "support", obj: o1, prompt: "Point to the cap.", answer: "cap", options: ["pen", "cap"], why: "This is a cap. A cap goes on your head.", tags: ["vocabulary"], speak: "cap" }),
    pic({ id: "l3.p02", level: "support", obj: o1, prompt: "Point to the map.", answer: "map", options: ["map", "bag", "cap"], why: "This is a map. A map shows us where to go.", tags: ["vocabulary"], speak: "map" }),
    pic({ id: "l3.p03", level: "support", obj: o2, prompt: "Which picture rhymes with cap? Listen: cap.", answer: "map", options: ["fan", "map"], why: "Cap and map both end with -ap.", tags: ["phonics"], speak: "map" }),
    pic({ id: "l3.p04", level: "support", obj: o1, prompt: "Point to the fan.", answer: "fan", options: ["fan", "desk"], why: "This is a fan. A fan makes cool air.", tags: ["vocabulary"], speak: "fan" }),
    txt({ id: "l3.p05", level: "core", obj: o2, prompt: "Which word rhymes with pan? Listen: pan.", answer: "fan", options: ["fan", "cap", "map"], why: "Pan and fan both end with -an.", tags: ["phonics"], speak: "fan" }),
    txt({ id: "l3.p06", level: "core", obj: o1, prompt: "Look at the picture. Choose the word.", image: "map", answer: "map", options: ["cap", "map", "mat"], why: "The picture shows a map. Check the last letter: p.", tags: ["vocabulary"], speak: "map" }),
    txt({ id: "l3.p07", level: "core", obj: o3, prompt: "I see a ___.", image: "pan", answer: "pan", options: ["pan", "pen", "fan"], why: "The picture shows a pan. Pan has an a in the middle; pen has an e.", tags: ["grammar"], speak: "I see a pan." }),
    txt({ id: "l3.p08", level: "core", obj: o2, prompt: "Which word is in the -ap family?", answer: "cap", options: ["pan", "cap", "hat"], why: "Cap ends with -ap.", tags: ["phonics"], speak: "cap" }),
    build({ id: "l3.p09", level: "challenge", obj: o3, sentence: "I see a cap.", image: "cap", distractors: ["map"], why: "I see a cap. Capital I, full stop at the end." }),
    build({ id: "l3.p10", level: "challenge", obj: o3, sentence: "I see a fan.", image: "fan", distractors: ["pan"], why: "I see a fan." }),
    build({ id: "l3.p11", level: "challenge", obj: o3, sentence: "I see a map and a cap.", distractors: [], alt: ["I see a cap and a map."], why: "Both orders are correct: I see a map and a cap. I see a cap and a map." }),
    pic({ id: "l3.p12", level: "challenge", obj: o2, prompt: "Which picture rhymes with man? Listen: man.", answer: "pan", options: ["pan", "cap", "desk"], why: "Man and pan both end with -an.", tags: ["phonics"], speak: "man" }),
  ],
  assessment: [
    pic({ id: "l3.a01", level: "core", obj: o1, prompt: "Point to the pan.", answer: "pan", options: ["fan", "cap", "pan"], why: "This is a pan.", tags: ["vocabulary"], speak: "pan" }),
    pic({ id: "l3.a02", level: "core", obj: o2, prompt: "Which picture rhymes with tap? Listen: tap.", answer: "cap", options: ["pan", "cap", "bag"], why: "Tap and cap both end with -ap.", tags: ["phonics"], speak: "cap" }),
    txt({ id: "l3.a03", level: "core", obj: o1, prompt: "Look at the picture. Choose the word.", image: "fan", answer: "fan", options: ["pan", "pen", "fan"], why: "The picture shows a fan.", tags: ["vocabulary"], speak: "fan" }),
    txt({ id: "l3.a04", level: "core", obj: o3, prompt: "I see a ___.", image: "cap", answer: "cap", options: ["cap", "map", "mat"], why: "The picture shows a cap.", tags: ["grammar"], speak: "I see a cap." }),
    build({ id: "l3.a05", level: "core", obj: o3, sentence: "I see a pan.", image: "pan", why: "I see a pan." }),
  ],
  teacher: {
    summary: "Extends the rhyming-family idea to -ap and -an and introduces a second sentence frame, \"I see a ___.\", ready for a classroom treasure hunt.",
    materials: ["Real or toy cap, map, pan and fan (or flashcards)", "Slides", "Worksheet at the right level", "Optional: sticky notes for a classroom treasure hunt"],
    steps: [
      { phase: "warm-up", minutes: 4, instruction: "Play a quick rhyme echo with the -at family from lesson 2: say cat, children answer with a rhyming word.", uses: ["flashcards"] },
      { phase: "present", minutes: 8, instruction: "Show cap, map, pan and fan on the slides. Say each word, tap out the three sounds, and blend. Highlight the endings -ap and -an in two colours.", uses: ["slides"] },
      { phase: "practise", minutes: 7, instruction: "Treasure hunt: hide the four objects (or flashcards) around the room. Children find one and say \"I see a ___.\"", uses: ["flashcards"] },
      { phase: "play", minutes: 8, instruction: "Launch the game: Memory Cards, then Phonics Sound Selection. Team play works well on the projector.", uses: ["game"] },
      { phase: "produce", minutes: 10, instruction: "Hand out the worksheet at the right level. Challenge learners build \"I see a map and a cap.\" and notice that either order is correct.", uses: ["worksheet"] },
      { phase: "review", minutes: 3, instruction: "Read the four reading sentences together as a chant.", uses: ["reading"] },
    ],
    misconceptions: [
      { issue: "Learners confuse pan with pen.", response: "Contrast the vowels aloud: pan /æ/ (mouth wide) versus pen /ɛ/ (mouth half open). Use the pictures side by side." },
      { issue: "Learners say \"I see cap\" without \"a\".", response: "Keep the finger for \"a\" from lesson 1: I-see-a-cap." },
    ],
    assessmentCriteria: ["Names cap, map, pan and fan (at least 3 of 4).", "Matches a rhyme in the -ap or -an family.", "Says or builds \"I see a ___.\" correctly."],
  },
  games: ["quiz", "vocab-match", "phonics", "memory", "sentence-builder"],
  localization: { spellingVariants: {}, bilingualSupport: false },
  accessibility: { altTextRequired: true, notes: ["Rhymes are always shown in text as well as optionally spoken.", "Reduced-motion preference is respected."] },
  provenance: PROVENANCE,
  editorial: UNREVIEWED,
  changelog: [{ version: "1.0.0", date: "2026-12-08", summary: "First pilot draft." }],
};
