import { build, pic, txt, PROVENANCE, UNREVIEWED } from "../author";
import type { Lesson } from "../schema";

const o1 = "g1.u1.l1.o1", o2 = "g1.u1.l1.o2", o3 = "g1.u1.l1.o3";

export const lesson1: Lesson = {
  schemaVersion: 1,
  id: "g1.u1.l1", version: "1.0.0", sequence: 1,
  curriculumId: "kc-english", levelId: "grade-1", unitId: "g1.u1",
  title: "This Is My Bag",
  description: "Learners name four classroom objects, hear the first sounds /b/, /p/ and /d/, and say \"This is a ___.\"",
  subject: "english", grade: 1, ageRange: [6, 7], proficiency: ["pre-A1", "A1"], durationMinutes: 40,
  objectives: [
    { id: o1, text: "Name four classroom objects: bag, book, pen, desk.", studentText: "I can say bag, book, pen and desk.", skillIds: ["vocab.classroom-objects"] },
    { id: o2, text: "Identify the initial sounds /b/, /p/ and /d/ in classroom words.", studentText: "I can hear the first sound in a word.", skillIds: ["phonics.initial-b-p-d"] },
    { id: o3, text: "Use the sentence frame \"This is a ___.\" to name an object.", studentText: "I can say \"This is a bag.\"", skillIds: ["grammar.this-is-a", "writing.sentence-order"] },
  ],
  prerequisiteSkillIds: ["phonics.letter-names"],
  skillsTaught: ["vocab.classroom-objects", "phonics.initial-b-p-d", "grammar.this-is-a", "writing.sentence-order"],
  vocabulary: [
    { id: "bag", word: "bag", image: "bag", partOfSpeech: "noun", example: "This is a bag.", phonicsPatternIds: ["g1.u1.l1.p-b"], glosses: {} },
    { id: "book", word: "book", image: "book", partOfSpeech: "noun", example: "This is a book.", phonicsPatternIds: ["g1.u1.l1.p-b"], glosses: {} },
    { id: "pen", word: "pen", image: "pen", partOfSpeech: "noun", example: "This is a pen.", phonicsPatternIds: ["g1.u1.l1.p-p"], glosses: {} },
    { id: "desk", word: "desk", image: "desk", partOfSpeech: "noun", example: "This is a desk.", phonicsPatternIds: ["g1.u1.l1.p-d"], glosses: {} },
  ],
  phonics: [
    { id: "g1.u1.l1.p-b", grapheme: "b", sound: "/b/", description: "Lips together, then pop them apart with voice on.", exampleWords: ["bag", "book"] },
    { id: "g1.u1.l1.p-p", grapheme: "p", sound: "/p/", description: "Lips together, then pop them apart with a puff of air and no voice.", exampleWords: ["pen"] },
    { id: "g1.u1.l1.p-d", grapheme: "d", sound: "/d/", description: "Tongue taps the ridge behind the top teeth, voice on.", exampleWords: ["desk"] },
  ],
  grammar: [{ id: "g1.u1.l1.g-this", target: "This is a ___.", frame: "This is a [noun].", note: "All four nouns begin with consonant sounds, so only \"a\" is needed; \"an\" is introduced later." }],
  reading: {
    title: "My Things",
    sentences: ["This is a bag.", "This is a book.", "This is a pen.", "This is a desk."],
    sightWords: ["this", "is", "a"],
    images: ["bag", "book", "pen", "desk"],
  },
  comprehension: [],
  practice: [
    pic({ id: "l1.p01", level: "support", obj: o1, prompt: "Point to the pen.", answer: "pen", options: ["bag", "pen"], why: "This is a pen. A pen is what we write with.", tags: ["vocabulary"], speak: "pen" }),
    pic({ id: "l1.p02", level: "support", obj: o1, prompt: "Point to the desk.", answer: "desk", options: ["desk", "book"], why: "This is a desk. We sit at a desk.", tags: ["vocabulary"], speak: "desk" }),
    pic({ id: "l1.p03", level: "support", obj: o2, prompt: "Which picture starts with /b/? Listen: bag.", answer: "bag", options: ["pen", "bag"], why: "Bag starts with /b/. Bag, bag, /b/.", tags: ["phonics"], speak: "bag" }),
    pic({ id: "l1.p04", level: "support", obj: o1, prompt: "Which picture is a book?", answer: "book", options: ["pen", "desk", "book"], why: "This is a book. We read a book.", tags: ["vocabulary"], speak: "book" }),
    pic({ id: "l1.p05", level: "core", obj: o2, prompt: "Which picture starts with /d/? Listen: desk.", answer: "desk", options: ["bag", "desk", "pen"], why: "Desk starts with /d/.", tags: ["phonics"], speak: "desk" }),
    pic({ id: "l1.p06", level: "core", obj: o2, prompt: "Which picture starts with /p/? Listen: pen.", answer: "pen", options: ["book", "pen", "desk"], why: "Pen starts with /p/. Push out a little puff of air.", tags: ["phonics"], speak: "pen" }),
    txt({ id: "l1.p07", level: "core", obj: o1, prompt: "Look at the picture. Choose the word.", image: "book", answer: "book", options: ["bag", "desk", "book"], why: "The picture shows a book, so the word is book.", tags: ["vocabulary"], speak: "book" }),
    txt({ id: "l1.p08", level: "core", obj: o3, prompt: "Which sentence matches the picture?", image: "desk", answer: "This is a desk.", options: ["This is a pen.", "This is a bag.", "This is a desk."], why: "The picture shows a desk, so: This is a desk.", tags: ["grammar"], speak: "This is a desk." }),
    build({ id: "l1.p09", level: "challenge", obj: o3, sentence: "This is a bag.", image: "bag", distractors: ["pen"], why: "A sentence starts with a capital letter and ends with a full stop: This is a bag." }),
    build({ id: "l1.p10", level: "challenge", obj: o3, sentence: "This is a desk.", image: "desk", distractors: ["book"], why: "This is a desk. We say This, then is, then a, then the noun." }),
    build({ id: "l1.p11", level: "challenge", obj: o3, sentence: "This is a pen.", image: "pen", distractors: ["bag"], why: "This is a pen." }),
    txt({ id: "l1.p12", level: "challenge", obj: o2, prompt: "Which word starts with /b/? Listen: book.", answer: "book", options: ["desk", "pen", "book"], why: "Book starts with the letter b and the sound /b/.", tags: ["phonics"], speak: "book" }),
  ],
  assessment: [
    pic({ id: "l1.a01", level: "core", obj: o1, prompt: "Point to the bag.", answer: "bag", options: ["desk", "bag", "pen"], why: "This is a bag.", tags: ["vocabulary"], speak: "bag" }),
    pic({ id: "l1.a02", level: "core", obj: o2, prompt: "Which picture starts with /p/? Listen: pen.", answer: "pen", options: ["pen", "book", "desk"], why: "Pen starts with /p/.", tags: ["phonics"], speak: "pen" }),
    txt({ id: "l1.a03", level: "core", obj: o1, prompt: "Look at the picture. Choose the word.", image: "desk", answer: "desk", options: ["bag", "desk", "pen"], why: "The picture shows a desk.", tags: ["vocabulary"], speak: "desk" }),
    txt({ id: "l1.a04", level: "core", obj: o3, prompt: "Which sentence matches the picture?", image: "pen", answer: "This is a pen.", options: ["This is a book.", "This is a pen.", "This is a bag."], why: "The picture shows a pen.", tags: ["grammar"], speak: "This is a pen." }),
    build({ id: "l1.a05", level: "core", obj: o3, sentence: "This is a book.", image: "book", why: "This is a book." }),
  ],
  teacher: {
    summary: "A gentle first lesson: objects the children can hold, first sounds they can feel, and one sentence frame they can use immediately.",
    materials: ["Real bag, book, pen and a desk or table (or use the flashcards)", "Projector for the slides, or printed flashcards", "Printed worksheet at the right level for each learner", "Pencils or crayons"],
    steps: [
      { phase: "warm-up", minutes: 4, instruction: "Greet the class. Hold up a real bag and say \"This is a bag.\" Let children touch and repeat. Do the same with a book, pen and desk.", uses: ["flashcards"] },
      { phase: "present", minutes: 8, instruction: "Show slides 2 to 5 one at a time. Say the word, children repeat it three ways: whisper, normal, loud. Emphasise the first sound of each word.", uses: ["slides"] },
      { phase: "practise", minutes: 7, instruction: "Sound hunt: say a sound (/b/, /p/ or /d/). Children point to the object that starts with that sound. Use the phonics slide for support.", uses: ["slides", "flashcards"] },
      { phase: "play", minutes: 8, instruction: "Launch the game. Start with Vocabulary Matching, then Quiz Adventure. Run it on the projector in two teams; turn the public scoreboard off if any child is anxious about being compared.", uses: ["game"] },
      { phase: "produce", minutes: 10, instruction: "Hand out the worksheet at support, core or challenge level. Challenge learners build \"This is a ___.\" sentences; support learners circle pictures.", uses: ["worksheet"] },
      { phase: "review", minutes: 3, instruction: "Hold up each real object. Children say the full sentence together. Praise effort, not speed.", uses: [] },
    ],
    misconceptions: [
      { issue: "Children reverse b and d.", response: "Teach b as \"bat first, then ball\" (draw the stick, then the circle on the right). Teach d as \"drum\": draw the circle first, then the stick on the right. Do not teach both in the same five minutes." },
      { issue: "Children say \"This is bag\" without \"a\".", response: "Clap the rhythm: This-is-a-bag. Hold up one finger for \"a\" and keep it in every sentence." },
    ],
    assessmentCriteria: ["Names bag, book, pen and desk from pictures (at least 3 of 4).", "Chooses the correct initial sound picture for /b/, /p/ or /d/ (at least 2 of 3).", "Says or builds \"This is a ___.\" with a capital letter and full stop."],
  },
  games: ["quiz", "vocab-match", "phonics", "memory", "sentence-builder"],
  localization: { spellingVariants: {}, bilingualSupport: false },
  accessibility: { altTextRequired: true, notes: ["Every picture has alt text derived from its art key.", "Game answers are keyboard-selectable (keys 1-4) and never depend on colour alone.", "Reduced-motion preference is respected."] },
  provenance: PROVENANCE,
  editorial: UNREVIEWED,
  changelog: [{ version: "1.0.0", date: "2026-12-08", summary: "First pilot draft." }],
};
