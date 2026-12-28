import { build, pic, txt, PROVENANCE, UNREVIEWED } from "../author";
import type { Lesson } from "../schema";

/**
 * Unit 2 "Sounds at Home and on the Farm": five word-family lessons on one shared structure.
 * Every field below is plain authored content (words, sentences, teacher notes); the helper only
 * removes the copy-paste so the five lessons cannot drift apart structurally.
 */
export type Spec = {
  unit?: number; n: number; title: string; blurb: string;
  vowel: string; ipa: string; mouth: string; fam: string; famIpa: string;
  words: [string, string, string, string];
  /** extra pictures (existing art) used as wrong answers; `text` = their words for text choices */
  review: [string, string]; reviewText: [string, string];
  prep: "on" | "in"; place: string; placeKey?: string;
  sentences: [string, string, string]; subjects: [string, string, string];
  rhymeTrap: { word: string; startsWith: string; answer: string; other: string };
  demo: string; trap: { issue: string; response: string };
  taught: string[]; o1skills: string[]; prereq: string[]; grammarId: string;
};

const art = (w: string) => w;
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

const BASE: Record<number, number> = { 2: 5, 3: 10, 4: 14, 5: 18 };
export function make(s: Spec): Lesson {
  const u = s.unit ?? 2; const seq = BASE[u] + s.n;
  const id = `g1.u${u}.l${s.n}`; const k = `l${seq}`;
  const [w0, w1, w2, w3] = s.words;
  const o1 = `${id}.o1`, o2 = `${id}.o2`, o3 = `${id}.o3`;
  const list = `${w0}, ${w1}, ${w2} and ${w3}`;
  const [r0, r1] = s.review; const [t0, t1] = s.reviewText;
  const frame = `The ___ is ${s.prep} the ${s.place}.`;
  const [s0, s1, s2] = s.sentences; const [b0, b1, b2] = s.subjects;
  const fam = `-${s.fam}`;
  return {
    schemaVersion: 1,
    id, version: "1.0.0", sequence: seq,
    curriculumId: "kc-english", levelId: "grade-1", unitId: `g1.u${u}`,
    title: s.title,
    description: s.blurb,
    subject: "english", grade: 1, ageRange: [6, 7], proficiency: ["pre-A1", "A1"], durationMinutes: 40,
    objectives: [
      { id: o1, text: `Name and recognise ${list}.`, studentText: `I can say ${list}.`, skillIds: s.o1skills },
      { id: o2, text: `Hear short ${s.ipa} and recognise that ${list} rhyme (the ${fam} family).`, studentText: `I can hear words that rhyme with ${w0}.`, skillIds: [...new Set([...s.o1skills, ...s.taught.filter((x) => x.startsWith("phonics.family"))])] },
      { id: o3, text: `Read and build "${s0}"`, studentText: `I can read "${s0}"`, skillIds: [s.grammarId, "writing.sentence-order"] },
    ],
    prerequisiteSkillIds: s.prereq,
    skillsTaught: s.taught,
    vocabulary: s.words.map((w) => ({
      id: w, word: w, image: art(w), partOfSpeech: "noun" as const,
      example: [s0, s1, s2].find((x) => x.includes(` ${w} `) || x.includes(` ${w}.`)) ?? s0, phonicsPatternIds: [`${id}.p-${s.fam}`], glosses: {},
    })),
    phonics: [
      { id: `${id}.p-short-${s.vowel}`, grapheme: s.vowel, sound: s.ipa, description: s.mouth, exampleWords: [...s.words] },
      { id: `${id}.p-${s.fam}`, grapheme: fam, sound: s.famIpa, description: `Words that end with ${fam} rhyme: ${s.words.join(", ")}.`, exampleWords: [...s.words] },
    ],
    grammar: [{ id: `${id}.g-${s.prep}`, target: frame, frame: `The [noun] is ${s.prep} the [noun].`, note: `"${s.prep}" is taught by demonstration with real objects. "the" is a sight word.` }],
    reading: { title: cap(s.place) + " story", sentences: [s0, s1, s2], sightWords: ["the", "is", s.prep], images: [art(b0), art(b1), art(b2)] },
    comprehension: [],
    practice: [
      pic({ id: `${k}.p01`, level: "support", obj: o1, prompt: `Point to the ${w0}.`, answer: w0, options: [r0, w0], why: `This is a ${w0}. It has the sound ${s.ipa} in the middle.`, tags: ["vocabulary"], speak: w0 }),
      pic({ id: `${k}.p02`, level: "support", obj: o1, prompt: `Point to the ${w1}.`, answer: w1, options: [w1, r1, w2], why: `This is a ${w1}.`, tags: ["vocabulary"], speak: w1 }),
      pic({ id: `${k}.p03`, level: "support", obj: o2, prompt: `Which picture rhymes with ${w0}? Listen: ${w0}.`, answer: w2, options: [r0, w2], why: `${cap(w0)} and ${w2} rhyme: they both end with ${fam}.`, tags: ["phonics"], speak: w2 }),
      pic({ id: `${k}.p04`, level: "support", obj: o1, prompt: `Point to the ${w3}.`, answer: w3, options: [w0, w3], why: `This is a ${w3}.`, tags: ["vocabulary"], speak: w3 }),
      txt({ id: `${k}.p05`, level: "core", obj: o2, prompt: `Which word rhymes with ${w1}? Listen: ${w1}.`, answer: w2, options: [t0, w2, t1], why: `${cap(w1)} and ${w2} rhyme: both end with ${fam}.`, tags: ["phonics"], speak: w2 }),
      txt({ id: `${k}.p06`, level: "core", obj: o1, prompt: "Look at the picture. Choose the word.", image: w2, answer: w2, options: [w0, w2, w3], why: `The picture shows a ${w2}. Check the first letter: ${w2[0]}.`, tags: ["vocabulary"], speak: w2 }),
      txt({ id: `${k}.p07`, level: "core", obj: o2, prompt: `Which word is in the ${fam} family?`, answer: w3, options: [t0, w3, t1], why: `${cap(w3)} ends with ${fam}. ${cap(t0)} and ${t1} do not.`, tags: ["phonics"], speak: w3 }),
      txt({ id: `${k}.p08`, level: "core", obj: o3, prompt: frame.replace("___", "___"), image: b0, answer: b0, options: [...new Set([b0, b1, b2, w3])].slice(0, 3), why: `The picture shows a ${b0}, so: ${s0}`, tags: ["grammar"], speak: s0 }),
      build({ id: `${k}.p09`, level: "challenge", obj: o3, sentence: s0, image: b0, distractors: [s.prep === "on" ? "in" : "on"], why: `${s0} Start with a capital T and finish with a full stop.` }),
      build({ id: `${k}.p10`, level: "challenge", obj: o3, sentence: s1, image: b1, distractors: ["a"], why: s1 }),
      build({ id: `${k}.p11`, level: "challenge", obj: o3, sentence: s2, image: b2, distractors: [s.prep === "on" ? "in" : "on"], why: s2 }),
      txt({ id: `${k}.p12`, level: "challenge", obj: o2, prompt: `Which word rhymes with ${s.rhymeTrap.word} and starts with ${s.rhymeTrap.startsWith}?`, answer: s.rhymeTrap.answer, options: [s.rhymeTrap.answer, s.rhymeTrap.other, s.rhymeTrap.word], why: `${cap(s.rhymeTrap.answer)} rhymes with ${s.rhymeTrap.word} and starts with ${s.rhymeTrap.startsWith}. ${cap(s.rhymeTrap.other)} starts the same way but does not rhyme.`, tags: ["phonics"], speak: s.rhymeTrap.answer }),
    ],
    assessment: [
      pic({ id: `${k}.a01`, level: "core", obj: o1, prompt: `Point to the ${w1}.`, answer: w1, options: [w0, w1, w3], why: `This is a ${w1}.`, tags: ["vocabulary"], speak: w1 }),
      pic({ id: `${k}.a02`, level: "core", obj: o2, prompt: `Which picture rhymes with ${w3}? Listen: ${w3}.`, answer: w0, options: [w0, r0, r1], why: `${cap(w3)} and ${w0} both end with ${fam}.`, tags: ["phonics"], speak: w0 }),
      txt({ id: `${k}.a03`, level: "core", obj: o1, prompt: "Look at the picture. Choose the word.", image: w3, answer: w3, options: [w1, w3, w2], why: `The picture shows a ${w3}.`, tags: ["vocabulary"], speak: w3 }),
      txt({ id: `${k}.a04`, level: "core", obj: o3, prompt: frame, image: b1, answer: b1, options: [...new Set([b1, w0, w3])].slice(0, 3), why: `The picture shows a ${b1}, so: ${s1}`, tags: ["grammar"], speak: s1 }),
      build({ id: `${k}.a05`, level: "core", obj: o3, sentence: s2, image: b2, why: s2 }),
    ],
    teacher: {
      summary: `${cap(s.ipa)} through a rhyming family. Children hear, say and see the pattern ${fam} before reading and building a full sentence.`,
      materials: [s.demo, "Slides or printed flashcards", "Worksheet at support, core or challenge level", "Pencils"],
      steps: [
        { phase: "warm-up", minutes: 4, instruction: `Review the last family with the flashcards. Then show the real objects for today (${s.demo.toLowerCase()}) and say "${s0}" while you act it out. Let children repeat.`, uses: ["flashcards"] },
        { phase: "present", minutes: 8, instruction: `Show the four ${fam} words on the slides. Say each slowly, then blend. Point out that the ending ${fam} is the same in every word.`, uses: ["slides"] },
        { phase: "practise", minutes: 7, instruction: `Rhyme game: say one word from the ${fam} family and children give a rhyming word. Then use real objects to show "${s.prep}" again.`, uses: ["slides"] },
        { phase: "play", minutes: 8, instruction: "Launch the game: Phonics Sound Selection first, then Sentence Builder as a whole-class challenge on the projector.", uses: ["game"] },
        { phase: "produce", minutes: 10, instruction: "Hand out the worksheet at the right level. Learners at challenge level build the three sentences and read them aloud to a partner.", uses: ["worksheet"] },
        { phase: "review", minutes: 3, instruction: "Read the three reading sentences together, pointing under each word.", uses: ["reading"] },
      ],
      misconceptions: [
        s.trap,
        { issue: "Learners do not hear the vowel in the middle.", response: "Stretch it and tap one finger per sound: three sounds, three taps." },
      ],
      assessmentCriteria: [`Names ${list} (at least 3 of 4).`, `Identifies a rhyming word in the ${fam} family.`, `Builds "${frame}" with correct word order.`],
    },
    games: ["quiz", "vocab-match", "phonics", "memory", "sentence-builder"],
    localization: { spellingVariants: {}, bilingualSupport: false },
    accessibility: { altTextRequired: true, notes: ["Rhyme prompts are text plus optional read-aloud; no answer depends on hearing alone.", "Reduced-motion preference is respected."] },
    provenance: { ...PROVENANCE, createdOn: "2026-12-14" },
    editorial: UNREVIEWED,
    changelog: [{ version: "1.0.0", date: "2026-12-14", summary: "First pilot draft." }],
  };
}

export const unit2Lessons: Lesson[] = [
  make({
    n: 1, title: "The Bug Is on the Rug", blurb: "Learners meet short /u/ and the -ug word family (bug, rug, mug, jug) and build \"The bug is on the rug.\"",
    vowel: "u", ipa: "/ʌ/", mouth: "Mouth relaxed and open a little, like a small surprise: uh.", fam: "ug", famIpa: "/ʌɡ/",
    words: ["bug", "rug", "mug", "jug"], review: ["pen", "desk"], reviewText: ["pen", "desk"],
    prep: "on", place: "rug",
    sentences: ["The bug is on the rug.", "The mug is on the rug.", "The jug is on the mug."], subjects: ["bug", "mug", "jug"],
    rhymeTrap: { word: "rug", startsWith: "/b/", answer: "bug", other: "bag" },
    demo: "A real mug, a jug and a small rug or cloth; a toy bug", trap: { issue: "Learners say \"bug\" as \"bag\" or \"mug\" as \"mag\".", response: "Contrast the vowels: /æ/ is wide (bag), /ʌ/ is short and relaxed (bug). Say both and let children point to the correct picture." },
    taught: ["phonics.short-u", "phonics.family-ug"], o1skills: ["phonics.short-u"], prereq: ["phonics.family-at", "grammar.the-noun-is-on", "writing.sentence-order"], grammarId: "grammar.the-noun-is-on",
  }),
  make({
    n: 2, title: "The Frog Is on the Log", blurb: "Learners meet short /o/ and the -og word family (dog, log, frog, cog) and build \"The frog is on the log.\"",
    vowel: "o", ipa: "/ɒ/", mouth: "Mouth round, like holding a small ball: ooo.", fam: "og", famIpa: "/ɒɡ/",
    words: ["dog", "log", "frog", "cog"], review: ["cat", "bag"], reviewText: ["cat", "bag"],
    prep: "on", place: "log",
    sentences: ["The frog is on the log.", "The dog is on the log.", "The cog is on the log."], subjects: ["frog", "dog", "cog"],
    rhymeTrap: { word: "dog", startsWith: "/l/", answer: "log", other: "lip" },
    demo: "A toy frog and dog, a twig or block as the log, a real cog or gear if you have one", trap: { issue: "Learners confuse /ɒ/ with /æ/ (dog / dag) or /ʌ/ (dug).", response: "Make the round lips visible: say dog with an exaggerated round mouth and let children copy in a mirror." },
    taught: ["phonics.short-o", "phonics.family-og"], o1skills: ["phonics.short-o"], prereq: ["phonics.family-ug", "grammar.the-noun-is-on", "writing.sentence-order"], grammarId: "grammar.the-noun-is-on",
  }),
  make({
    n: 3, title: "The Wig Is on the Pig", blurb: "Learners meet short /i/ and the -ig word family (pig, wig, fig, twig) and build \"The wig is on the pig.\"",
    vowel: "i", ipa: "/ɪ/", mouth: "Smile a little and keep the tongue high: ih.", fam: "ig", famIpa: "/ɪɡ/",
    words: ["pig", "wig", "fig", "twig"], review: ["map", "cap"], reviewText: ["map", "cap"],
    prep: "on", place: "pig",
    sentences: ["The wig is on the pig.", "The fig is on the twig.", "The twig is on the wig."], subjects: ["wig", "fig", "twig"],
    rhymeTrap: { word: "pig", startsWith: "/w/", answer: "wig", other: "win" },
    demo: "A toy pig, a dress-up wig, a fig or a picture of one, a small twig", trap: { issue: "Learners say \"twig\" as \"tig\" and drop the /w/.", response: "Show tw- as two sounds: /t/ then /w/. Tap two fingers for tw-, then add -ig." },
    taught: ["phonics.short-i", "phonics.family-ig"], o1skills: ["phonics.short-i"], prereq: ["phonics.family-og", "grammar.the-noun-is-on", "writing.sentence-order"], grammarId: "grammar.the-noun-is-on",
  }),
  make({
    n: 4, title: "The Pin Is in the Tin", blurb: "Learners meet the -in word family (pin, bin, fin, tin) and the new word \"in\", and build \"The pin is in the tin.\"",
    vowel: "i", ipa: "/ɪ/", mouth: "Smile a little and keep the tongue high: ih. It is the same sound as in pig.", fam: "in", famIpa: "/ɪn/",
    words: ["pin", "bin", "fin", "tin"], review: ["bag", "book"], reviewText: ["bag", "book"],
    prep: "in", place: "tin", sentences: ["The pin is in the tin.", "The fin is in the bin.", "The pin is in the bin."], subjects: ["pin", "fin", "pin"],
    rhymeTrap: { word: "pin", startsWith: "/b/", answer: "bin", other: "bag" },
    demo: "A tin or small box, a bin, safe large pins or pictures, a paper fin", trap: { issue: "Learners mix up \"in\" and \"on\".", response: "Always demonstrate with two real containers: put the pin IN the tin, then ON the tin, and say the matching sentence each time." },
    taught: ["phonics.family-in", "grammar.the-noun-is-in"], o1skills: ["phonics.short-i"], prereq: ["phonics.short-i", "grammar.the-noun-is-on", "writing.sentence-order"], grammarId: "grammar.the-noun-is-in",
  }),
  make({
    n: 5, title: "The Hen Is in the Den", blurb: "Learners meet short /e/ and the -en word family (hen, ten, men, den) and build \"The hen is in the den.\"",
    vowel: "e", ipa: "/e/", mouth: "Mouth a little open and the corners of the lips pulled wide: eh.", fam: "en", famIpa: "/en/",
    words: ["hen", "ten", "men", "den"], review: ["pen", "desk"], reviewText: ["pen", "desk"],
    prep: "in", place: "den", sentences: ["The hen is in the den.", "The pen is in the den.", "The hen is in the pen."], subjects: ["hen", "pen", "hen"],
    rhymeTrap: { word: "hen", startsWith: "/t/", answer: "ten", other: "tin" },
    demo: "A toy hen, ten counters, a box as the den, a pen", trap: { issue: "Learners say \"men\" as \"man\" (a vowel they already know).", response: "Contrast /e/ (men) with /æ/ (man) using the mouth shapes: /e/ spreads the lips, /æ/ drops the jaw." },
    taught: ["phonics.short-e", "phonics.family-en"], o1skills: ["phonics.short-e"], prereq: ["phonics.family-in", "grammar.the-noun-is-in", "writing.sentence-order"], grammarId: "grammar.the-noun-is-in",
  }),
];
