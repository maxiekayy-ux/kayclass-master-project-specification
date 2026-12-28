import { build, pic, txt, PROVENANCE, UNREVIEWED } from "../author";
import type { Lesson } from "../schema";

/**
 * Unit 6 "Sight Word Stars": lessons that teach the little words children cannot sound out
 * (I, have, can, see, my, a). The pictures are existing library art for nouns children already know,
 * so every lesson reuses pictures instead of adding new ones. Template mirrors u2.ts `make`.
 */
type Sight = {
  n: number; title: string; blurb: string; key: string[]; frame: string;
  words: [string, string, string, string]; review: [string, string];
  sentences: [string, string, string]; subjects: [string, string, string];
  distractor: string; demo: string; trap: { issue: string; response: string };
  taught: string; grammarId: string; prereq: string[];
  /** Unit number (default 6) and its first lesson's overall sequence minus one (default 21). */
  unit?: number; base?: number;
};
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

function makeSight(s: Sight): Lesson {
  const u = s.unit ?? 6, seq = (s.base ?? 21) + s.n, id = `g1.u${u}.l${s.n}`, k = `l${seq}`;
  const [w0, w1, w2, w3] = s.words; const [r0, r1] = s.review;
  const [s0, s1, s2] = s.sentences; const [b0, b1, b2] = s.subjects;
  const o1 = `${id}.o1`, o2 = `${id}.o2`;
  const list = `${w0}, ${w1}, ${w2} and ${w3}`;
  const keys = s.key.join(", ");
  return {
    schemaVersion: 1, id, version: "1.0.0", sequence: seq,
    curriculumId: "kc-english", levelId: "grade-1", unitId: `g1.u${u}`,
    title: s.title, description: s.blurb,
    subject: "english", grade: 1, ageRange: [6, 7], proficiency: ["pre-A1", "A1"], durationMinutes: 40,
    objectives: [
      { id: o1, text: `Read the sight words ${keys} on sight and name ${list}.`, studentText: `I can read ${keys}.`, skillIds: [s.taught] },
      { id: o2, text: `Read and build "${s0}"`, studentText: `I can read "${s0}"`, skillIds: [s.grammarId, "writing.sentence-order"] },
    ],
    prerequisiteSkillIds: s.prereq,
    skillsTaught: [s.taught],
    vocabulary: s.words.map((w) => ({
      id: w, word: w, image: w, partOfSpeech: "noun" as const,
      example: [s0, s1, s2].find((x) => x.endsWith(` ${w}.`)) ?? s0, phonicsPatternIds: [], glosses: {},
    })),
    phonics: [],
    grammar: [{ id: `${id}.g-1`, target: s.frame, frame: s.frame.replace(/(\w+)\./, "[noun]."), note: `${keys} are sight words: learners remember the shape of the word, they do not sound it out.` }],
    reading: { title: s.title, sentences: [s0, s1, s2], sightWords: s.key, images: [b0, b1, b2] },
    comprehension: [],
    practice: [
      pic({ id: `${k}.p01`, level: "support", obj: o1, prompt: `Point to the ${w0}.`, answer: w0, options: [r0, w0], why: `This is a ${w0}.`, tags: ["vocabulary"], speak: w0 }),
      pic({ id: `${k}.p02`, level: "support", obj: o1, prompt: `Point to the ${w1}.`, answer: w1, options: [w1, r1, w2], why: `This is a ${w1}.`, tags: ["vocabulary"], speak: w1 }),
      pic({ id: `${k}.p03`, level: "support", obj: o2, prompt: `Listen: ${s2} Point to the picture.`, answer: b2, options: [r0, b2], why: s2, tags: ["reading"], speak: s2 }),
      pic({ id: `${k}.p04`, level: "support", obj: o1, prompt: `Point to the ${w3}.`, answer: w3, options: [w0, w3], why: `This is a ${w3}.`, tags: ["vocabulary"], speak: w3 }),
      txt({ id: `${k}.p05`, level: "core", obj: o1, prompt: `Find the sight word "${s.key[0]}".`, answer: s.key[0], options: [s.key[0], w0, w1], why: `The word is ${s.key[0]}. It is a sight word: remember its shape.`, tags: ["reading"], speak: s.key[0] }),
      txt({ id: `${k}.p06`, level: "core", obj: o1, prompt: "Look at the picture. Choose the word.", image: w2, answer: w2, options: [w0, w2, w3], why: `The picture shows a ${w2}.`, tags: ["vocabulary"], speak: w2 }),
      txt({ id: `${k}.p07`, level: "core", obj: o2, prompt: s.frame, image: b0, answer: b0, options: [...new Set([b0, b1, w3])].slice(0, 3), why: `The picture shows a ${b0}, so: ${s0}`, tags: ["grammar"], speak: s0 }),
      txt({ id: `${k}.p08`, level: "core", obj: o2, prompt: s.frame, image: b1, answer: b1, options: [...new Set([b1, b0, w3])].slice(0, 3), why: `The picture shows a ${b1}, so: ${s1}`, tags: ["grammar"], speak: s1 }),
      build({ id: `${k}.p09`, level: "challenge", obj: o2, sentence: s0, image: b0, distractors: [s.distractor], why: `${s0} Start with a capital letter and finish with a full stop.` }),
      build({ id: `${k}.p10`, level: "challenge", obj: o2, sentence: s1, image: b1, distractors: [s.distractor], why: s1 }),
      build({ id: `${k}.p11`, level: "challenge", obj: o2, sentence: s2, image: b2, distractors: [s.distractor], why: s2 }),
      txt({ id: `${k}.p12`, level: "challenge", obj: o1, prompt: `Which sentence is right?`, answer: s0, options: [s0, s0.split(" ").reverse().join(" "), s1.replace(/\.$/, "")], why: `${s0} The words are in order and it ends with a full stop.`, tags: ["reading"], speak: s0 }),
    ],
    assessment: [
      pic({ id: `${k}.a01`, level: "core", obj: o1, prompt: `Point to the ${w1}.`, answer: w1, options: [w0, w1, w3], why: `This is a ${w1}.`, tags: ["vocabulary"], speak: w1 }),
      txt({ id: `${k}.a02`, level: "core", obj: o1, prompt: `Find the sight word "${s.key[s.key.length - 1]}".`, answer: s.key[s.key.length - 1], options: [s.key[s.key.length - 1], w0, w2], why: `The word is ${s.key[s.key.length - 1]}.`, tags: ["reading"], speak: s.key[s.key.length - 1] }),
      txt({ id: `${k}.a03`, level: "core", obj: o1, prompt: "Look at the picture. Choose the word.", image: w3, answer: w3, options: [w1, w3, w2], why: `The picture shows a ${w3}.`, tags: ["vocabulary"], speak: w3 }),
      txt({ id: `${k}.a04`, level: "core", obj: o2, prompt: s.frame, image: b2, answer: b2, options: [...new Set([b2, w0, w3])].slice(0, 3), why: `The picture shows a ${b2}, so: ${s2}`, tags: ["grammar"], speak: s2 }),
      build({ id: `${k}.a05`, level: "core", obj: o2, sentence: s1, image: b1, why: s1 }),
    ],
    teacher: {
      summary: `Sight words ${keys} through a simple sentence. Children learn to recognise the little words on sight, then read and build three short sentences with pictures they already know.`,
      materials: [s.demo, "Sight word cards for " + keys, "Slides or printed flashcards", "Worksheet at support, core or challenge level", "Pencils"],
      steps: [
        { phase: "warm-up", minutes: 4, instruction: `Show the real objects (${s.demo.toLowerCase()}) and say "${s0}" while you act it out. Let children repeat.`, uses: ["flashcards"] },
        { phase: "present", minutes: 8, instruction: `Show each sight word card (${keys}) and say it. Do not sound it out: ask children to look at the shape, clap the word, then find it on the slide.`, uses: ["slides"] },
        { phase: "practise", minutes: 7, instruction: `Play "Flash and say": hold up a sight word card for two seconds. Children say it as fast as they can. Then say the full sentence with a picture.`, uses: ["slides"] },
        { phase: "play", minutes: 8, instruction: "Launch the game: Picture Match first, then Sentence Builder as a whole-class challenge on the projector.", uses: ["game"] },
        { phase: "produce", minutes: 10, instruction: "Hand out the worksheet at the right level. Learners at challenge level build the three sentences and read them aloud to a partner.", uses: ["worksheet"] },
        { phase: "review", minutes: 3, instruction: "Read the three reading sentences together, pointing under each word.", uses: ["reading"] },
      ],
      misconceptions: [s.trap, { issue: "Learners try to sound out every little word.", response: "Say: some words are star words, we just know them. Cover the word, flash it, and let them say it from memory." }],
      assessmentCriteria: [`Reads ${keys} on sight (most of the time).`, `Names ${list} (at least 3 of 4).`, `Builds "${s.frame}" with correct word order.`],
    },
    games: ["quiz", "vocab-match", "memory", "sentence-builder"],
    localization: { spellingVariants: {}, bilingualSupport: false },
    accessibility: { altTextRequired: true, notes: ["Every prompt is text plus optional read-aloud.", "Reduced-motion preference is respected."] },
    provenance: { ...PROVENANCE, createdOn: "2026-12-14" },
    editorial: UNREVIEWED,
    changelog: [{ version: "1.0.0", date: "2026-12-14", summary: "First pilot draft." }],
  };
}

export const unit6Lessons: Lesson[] = [
  makeSight({
    n: 1, title: "I Have a Pet", blurb: "Learners read the sight words I, have and a, and build \"I have a cat.\"",
    key: ["I", "have", "a"], frame: "I have a ___.", words: ["cat", "dog", "pig", "hen"], review: ["pen", "desk"],
    sentences: ["I have a cat.", "I have a dog.", "I have a pig."], subjects: ["cat", "dog", "pig"], distractor: "see",
    demo: "Toy animals or the animal flashcards, one for each child to hold", trap: { issue: "Learners say \"I has a cat\".", response: "Say \"I have\" and \"he has\" side by side with objects; this lesson only uses \"I have\", so drill it until it is automatic." },
    taught: "grammar.i-have-a", grammarId: "grammar.i-have-a", prereq: ["grammar.i-see-a", "writing.sentence-order"],
  }),
  makeSight({
    n: 2, title: "I Can See My Bag", blurb: "Learners read the sight words I, can, see and my, and build \"I can see my bag.\"",
    key: ["I", "can", "see", "my"], frame: "I can see my ___.", words: ["bag", "book", "pen", "cap"], review: ["cat", "dog"],
    sentences: ["I can see my bag.", "I can see my pen.", "I can see my cap."], subjects: ["bag", "pen", "cap"], distractor: "a",
    demo: "Each child's own bag, book, pen and cap", trap: { issue: "Learners say \"I can see me bag\" or leave out \"my\".", response: "Have each child hold up their own bag and say \"my bag\"; the word \"my\" always goes with something that belongs to you." },
    taught: "grammar.i-can-see-my", grammarId: "grammar.i-can-see-my", prereq: ["grammar.i-have-a", "writing.sentence-order"],
  }),
];

const U7 = { unit: 7, base: 23 } as const;
export const unit7Lessons: Lesson[] = [
  makeSight({
    ...U7, n: 1, title: "I Like My Top", blurb: "Learners read the sight words I, like and my, and build \"I like my top.\"",
    key: ["I", "like", "my"], frame: "I like my ___.", words: ["top", "sock", "mop", "bed"], review: ["pot", "hen"],
    sentences: ["I like my top.", "I like my bed.", "I like my sock."], subjects: ["top", "bed", "sock"], distractor: "can",
    demo: "A toy top, a sock, a mop and a doll's bed, or the picture cards", trap: { issue: "Learners say \"I like me top\" or \"I like top\".", response: "Hold up your own object and say \"my top\"; have each child hold something of theirs and say \"I like my ...\" before they read." },
    taught: "grammar.i-like-my", grammarId: "grammar.i-like-my", prereq: ["grammar.i-can-see-my", "writing.sentence-order"],
  }),
  makeSight({
    ...U7, n: 2, title: "We Have a Pot", blurb: "Learners read the sight words we, have and a, and build \"We have a pot.\"",
    key: ["We", "have", "a"], frame: "We have a ___.", words: ["pot", "pan", "mug", "jug"], review: ["hen", "wig"],
    sentences: ["We have a pot.", "We have a pan.", "We have a mug."], subjects: ["pot", "pan", "mug"], distractor: "my",
    demo: "A pot, a pan, a mug and a jug from the role-play kitchen", trap: { issue: "Learners say \"We has a pot\".", response: "Say \"I have\" and \"we have\" together with a partner holding objects: when it is more than one person, it is always \"have\"." },
    taught: "grammar.we-have-a", grammarId: "grammar.we-have-a", prereq: ["grammar.i-have-a", "writing.sentence-order"],
  }),
  makeSight({
    ...U7, n: 3, title: "Look at the Sun", blurb: "Learners read the sight words look, at and the, and build \"Look at the sun.\"",
    key: ["Look", "at", "the"], frame: "Look at the ___.", words: ["sun", "bug", "frog", "net"], review: ["cat", "pin"],
    sentences: ["Look at the sun.", "Look at the bug.", "Look at the frog."], subjects: ["sun", "bug", "frog"], distractor: "I",
    demo: "Picture cards of a sun, a bug, a frog and a net on the board", trap: { issue: "Learners read \"at\" as \"it\" or skip \"the\".", response: "Point under every word as you read, slowly. Cover the picture, flash \"at\" and \"the\" on cards, and let children say them before reading the whole sentence." },
    taught: "grammar.look-at-the", grammarId: "grammar.look-at-the", prereq: ["grammar.i-see-a", "writing.sentence-order"],
  }),
  makeSight({
    ...U7, n: 4, title: "He Has a Hat", blurb: "Learners read the sight words he, has and a, and build \"He has a hat.\"",
    key: ["He", "has", "a"], frame: "He has a ___.", words: ["hat", "cap", "bat", "map"], review: ["pig", "pen"],
    sentences: ["He has a hat.", "He has a cap.", "He has a bat."], subjects: ["hat", "cap", "bat"], distractor: "have",
    demo: "A hat, a cap, a toy bat and a map, and a boy puppet", trap: { issue: "Learners say \"He have a hat\".", response: "Put \"I have\" and \"he has\" on two cards. Act out with a puppet: when it is one other person (he), we say \"has\"." },
    taught: "grammar.he-has-a", grammarId: "grammar.he-has-a", prereq: ["grammar.we-have-a", "writing.sentence-order"],
  }),
];
