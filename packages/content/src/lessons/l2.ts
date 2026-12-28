import { build, pic, txt, PROVENANCE, UNREVIEWED } from "../author";
import type { Lesson } from "../schema";

const o1 = "g1.u1.l2.o1", o2 = "g1.u1.l2.o2", o3 = "g1.u1.l2.o3";

export const lesson2: Lesson = {
  schemaVersion: 1,
  id: "g1.u1.l2", version: "1.0.0", sequence: 2,
  curriculumId: "kc-english", levelId: "grade-1", unitId: "g1.u1",
  title: "The Cat Is on the Mat",
  description: "Learners meet short /a/ and the -at word family (cat, hat, bat, mat) and build \"The cat is on the mat.\"",
  subject: "english", grade: 1, ageRange: [6, 7], proficiency: ["pre-A1", "A1"], durationMinutes: 40,
  objectives: [
    { id: o1, text: "Name and recognise cat, hat, bat and mat.", studentText: "I can say cat, hat, bat and mat.", skillIds: ["phonics.short-a"] },
    { id: o2, text: "Hear short /æ/ and recognise that cat, hat, bat and mat rhyme (the -at family).", studentText: "I can hear words that rhyme with cat.", skillIds: ["phonics.short-a", "phonics.family-at"] },
    { id: o3, text: "Read and build \"The cat is on the mat.\"", studentText: "I can read \"The cat is on the mat.\"", skillIds: ["grammar.the-noun-is-on", "writing.sentence-order"] },
  ],
  prerequisiteSkillIds: ["phonics.initial-b-p-d", "grammar.this-is-a", "writing.sentence-order"],
  skillsTaught: ["phonics.short-a", "phonics.family-at", "grammar.the-noun-is-on"],
  vocabulary: [
    { id: "cat", word: "cat", image: "cat", partOfSpeech: "noun", example: "The cat is on the mat.", phonicsPatternIds: ["g1.u1.l2.p-at"], glosses: {} },
    { id: "hat", word: "hat", image: "hat", partOfSpeech: "noun", example: "The hat is on the mat.", phonicsPatternIds: ["g1.u1.l2.p-at"], glosses: {} },
    { id: "bat", word: "bat", image: "bat", partOfSpeech: "noun", example: "The bat is on the hat.", phonicsPatternIds: ["g1.u1.l2.p-at"], glosses: {} },
    { id: "mat", word: "mat", image: "mat", partOfSpeech: "noun", example: "The cat is on the mat.", phonicsPatternIds: ["g1.u1.l2.p-at"], glosses: {} },
  ],
  phonics: [
    { id: "g1.u1.l2.p-short-a", grapheme: "a", sound: "/æ/", description: "Mouth open wide, like a doctor looking at your throat: aaa.", exampleWords: ["cat", "hat", "bat", "mat"] },
    { id: "g1.u1.l2.p-at", grapheme: "-at", sound: "/æt/", description: "Words that end with -at rhyme: cat, hat, bat, mat.", exampleWords: ["cat", "hat", "bat", "mat"] },
  ],
  grammar: [{ id: "g1.u1.l2.g-on", target: "The ___ is on the ___.", frame: "The [noun] is on the [noun].", note: "\"on\" is taught by demonstration with real objects. \"the\" is a sight word." }],
  reading: {
    title: "On the Mat",
    sentences: ["The cat is on the mat.", "The hat is on the mat.", "The bat is on the hat."],
    sightWords: ["the", "is", "on"],
    images: ["cat", "hat", "bat"],
  },
  comprehension: [],
  practice: [
    pic({ id: "l2.p01", level: "support", obj: o1, prompt: "Point to the cat.", answer: "cat", options: ["hat", "cat"], why: "This is a cat. Cat has the sound /a/ in the middle.", tags: ["vocabulary"], speak: "cat" }),
    pic({ id: "l2.p02", level: "support", obj: o1, prompt: "Point to the mat.", answer: "mat", options: ["mat", "pen", "bat"], why: "This is a mat. We sit or stand on a mat.", tags: ["vocabulary"], speak: "mat" }),
    pic({ id: "l2.p03", level: "support", obj: o2, prompt: "Which picture rhymes with cat? Listen: cat.", answer: "hat", options: ["desk", "hat"], why: "Cat and hat rhyme: they both end with -at.", tags: ["phonics"], speak: "hat" }),
    pic({ id: "l2.p04", level: "support", obj: o1, prompt: "Point to the bat.", answer: "bat", options: ["cat", "bat"], why: "This is a bat, the animal that flies at night.", tags: ["vocabulary"], speak: "bat" }),
    txt({ id: "l2.p05", level: "core", obj: o2, prompt: "Which word rhymes with mat? Listen: mat.", answer: "bat", options: ["pen", "bat", "desk"], why: "Mat and bat rhyme: both end with -at.", tags: ["phonics"], speak: "bat" }),
    txt({ id: "l2.p06", level: "core", obj: o1, prompt: "Look at the picture. Choose the word.", image: "hat", answer: "hat", options: ["cat", "hat", "mat"], why: "The picture shows a hat. Look at the first letter: h.", tags: ["vocabulary"], speak: "hat" }),
    txt({ id: "l2.p07", level: "core", obj: o2, prompt: "Which word is in the -at family?", answer: "mat", options: ["pen", "mat", "book"], why: "Mat ends with -at. Pen and book do not.", tags: ["phonics"], speak: "mat" }),
    txt({ id: "l2.p08", level: "core", obj: o3, prompt: "The ___ is on the mat.", image: "cat", answer: "cat", options: ["cat", "hat", "bat"], why: "The picture shows a cat, so: The cat is on the mat.", tags: ["grammar"], speak: "The cat is on the mat." }),
    build({ id: "l2.p09", level: "challenge", obj: o3, sentence: "The cat is on the mat.", image: "cat", distractors: ["hat"], why: "The cat is on the mat. Start with a capital T and finish with a full stop." }),
    build({ id: "l2.p10", level: "challenge", obj: o3, sentence: "The hat is on the cat.", image: "hat", distractors: ["mat"], why: "The hat is on the cat." }),
    build({ id: "l2.p11", level: "challenge", obj: o3, sentence: "The bat is on the mat.", image: "bat", distractors: ["cat"], why: "The bat is on the mat." }),
    txt({ id: "l2.p12", level: "challenge", obj: o2, prompt: "Which word rhymes with hat and starts with /b/?", answer: "bat", options: ["bag", "bat", "hat"], why: "Bat rhymes with hat and starts with /b/. Bag starts with /b/ but does not rhyme.", tags: ["phonics"], speak: "bat" }),
  ],
  assessment: [
    pic({ id: "l2.a01", level: "core", obj: o1, prompt: "Point to the cat.", answer: "cat", options: ["bat", "cat", "hat"], why: "This is a cat.", tags: ["vocabulary"], speak: "cat" }),
    pic({ id: "l2.a02", level: "core", obj: o2, prompt: "Which picture rhymes with mat? Listen: mat.", answer: "hat", options: ["hat", "pen", "desk"], why: "Mat and hat both end with -at.", tags: ["phonics"], speak: "hat" }),
    txt({ id: "l2.a03", level: "core", obj: o1, prompt: "Look at the picture. Choose the word.", image: "bat", answer: "bat", options: ["bag", "bat", "cat"], why: "The picture shows a bat.", tags: ["vocabulary"], speak: "bat" }),
    txt({ id: "l2.a04", level: "core", obj: o3, prompt: "The ___ is on the mat.", image: "hat", answer: "hat", options: ["cat", "bat", "hat"], why: "The picture shows a hat.", tags: ["grammar"], speak: "The hat is on the mat." }),
    build({ id: "l2.a05", level: "core", obj: o3, sentence: "The hat is on the mat.", image: "hat", why: "The hat is on the mat." }),
  ],
  teacher: {
    summary: "Short /a/ through a rhyming family. Children hear, say and see the pattern -at before reading their first full sentence.",
    materials: ["Real hat and mat if possible, plus a soft toy cat and bat", "Slides or printed flashcards", "Worksheet at support, core or challenge level", "Pencils"],
    steps: [
      { phase: "warm-up", minutes: 4, instruction: "Review This is a ___ with real objects from lesson 1. Then show a toy cat on a mat and say \"The cat is on the mat.\" Let children repeat.", uses: ["flashcards"] },
      { phase: "present", minutes: 8, instruction: "Show the four -at words on the slides. Say each slowly (c-a-t), then blend. Point out that the ending -at is the same in every word.", uses: ["slides"] },
      { phase: "practise", minutes: 7, instruction: "Rhyme game: say a word from the -at family and children give a rhyming word. Use the hat, mat and cat for the 'on' demonstration: put the hat on the cat.", uses: ["slides"] },
      { phase: "play", minutes: 8, instruction: "Launch the game: Phonics Sound Selection first, then Sentence Builder as a whole-class challenge on the projector.", uses: ["game"] },
      { phase: "produce", minutes: 10, instruction: "Hand out the worksheet at the right level. Learners at challenge level build the three sentences and read them aloud to a partner.", uses: ["worksheet"] },
      { phase: "review", minutes: 3, instruction: "Read the three reading sentences together, pointing under each word.", uses: ["reading"] },
    ],
    misconceptions: [
      { issue: "Learners say \"bat\" and \"bad\" the same way, or confuse bat with bag.", response: "Compare the final sound explicitly: /t/ is a quick tap of the tongue, /g/ is made at the back of the throat. Use the picture of the flying animal so bat is not mistaken for a cricket bat." },
      { issue: "Learners do not hear the vowel in the middle.", response: "Stretch it: c-aaa-t. Tap three fingers for three sounds." },
    ],
    assessmentCriteria: ["Names cat, hat, bat and mat (at least 3 of 4).", "Identifies a rhyming word in the -at family.", "Builds \"The ___ is on the mat.\" with correct word order."],
  },
  games: ["quiz", "vocab-match", "phonics", "memory", "sentence-builder"],
  localization: { spellingVariants: {}, bilingualSupport: false },
  accessibility: { altTextRequired: true, notes: ["Rhyme prompts are text plus optional read-aloud; no answer depends on hearing alone.", "Reduced-motion preference is respected."] },
  provenance: PROVENANCE,
  editorial: UNREVIEWED,
  changelog: [{ version: "1.0.0", date: "2026-12-08", summary: "First pilot draft." }],
};
