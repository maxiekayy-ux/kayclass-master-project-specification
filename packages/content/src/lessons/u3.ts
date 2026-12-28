import { make } from "./u2";
import type { Lesson } from "../schema";

/** Unit 3 "Sounds Around Town": four more word-family lessons on the shared lesson structure (see u2.ts). */
export const unit3Lessons: Lesson[] = [
  make({
    unit: 3, n: 1, title: "The Pot Is on the Cot", blurb: "Learners revisit short /o/ with the -ot word family (pot, dot, cot, hot) and build \"The pot is on the cot.\"",
    vowel: "o", ipa: "/ɒ/", mouth: "Mouth round, like holding a small ball: ooo.", fam: "ot", famIpa: "/ɒt/",
    words: ["pot", "dot", "cot", "hot"], review: ["pen", "desk"], reviewText: ["pen", "desk"], prep: "on", place: "cot",
    sentences: ["The pot is on the cot.", "The dot is on the pot.", "The dot is on the cot."], subjects: ["pot", "dot", "dot"],
    rhymeTrap: { word: "pot", startsWith: "/d/", answer: "dot", other: "dog" },
    demo: "A real pot, a sticker or counter as the dot, a soft blanket as the cot; a picture of steaming soup for hot", trap: { issue: "Learners say \"hot\" as \"hat\" (the vowel they learned first).", response: "Contrast the mouths: /æ/ is wide, /ɒ/ is round. Say hat and hot and let children point to the matching picture." },
    taught: ["phonics.family-ot"], o1skills: ["phonics.short-o"], prereq: ["phonics.short-o", "grammar.the-noun-is-on", "writing.sentence-order"], grammarId: "grammar.the-noun-is-on",
  }),
  make({
    unit: 3, n: 2, title: "The Pet Is in the Net", blurb: "Learners revisit short /e/ with the -et word family (pet, net, jet, vet) and build \"The pet is in the net.\"",
    vowel: "e", ipa: "/e/", mouth: "Mouth a little open and the corners of the lips pulled wide: eh.", fam: "et", famIpa: "/et/",
    words: ["pet", "net", "jet", "vet"], review: ["pen", "desk"], reviewText: ["pen", "desk"], prep: "in", place: "net",
    sentences: ["The pet is in the net.", "The vet is in the jet.", "The pet is in the jet."], subjects: ["pet", "vet", "pet"],
    rhymeTrap: { word: "pet", startsWith: "/n/", answer: "net", other: "nut" },
    demo: "A soft toy pet, a net bag or scarf as the net, a toy plane, a doctor's coat or picture of a vet", trap: { issue: "Learners say \"pet\" as \"pat\" or \"pit\".", response: "Show /e/ with spread lips in a mirror and let children feel the jaw: smaller than /æ/, wider than /ɪ/." },
    taught: ["phonics.family-et"], o1skills: ["phonics.short-e"], prereq: ["phonics.short-e", "grammar.the-noun-is-in", "writing.sentence-order"], grammarId: "grammar.the-noun-is-in",
  }),
  make({
    unit: 3, n: 3, title: "The Bun Is in the Sun", blurb: "Learners revisit short /u/ with the -un word family (sun, bun, run, fun) and build \"The bun is in the sun.\"",
    vowel: "u", ipa: "/ʌ/", mouth: "Mouth relaxed and open a little, like a small surprise: uh.", fam: "un", famIpa: "/ʌn/",
    words: ["sun", "bun", "run", "fun"], review: ["pen", "desk"], reviewText: ["pen", "desk"], prep: "in", place: "sun",
    sentences: ["The bun is in the sun.", "The sun is in the pan.", "The bun is in the pan."], subjects: ["bun", "sun", "bun"],
    rhymeTrap: { word: "bun", startsWith: "/s/", answer: "sun", other: "sit" },
    demo: "A real bun or a bread roll, a yellow paper sun, a pan; space to act out run", trap: { issue: "Learners say \"sun\" as \"son\" spelled differently, or mix up \"run\" and \"ran\".", response: "Stay with the base words today: sun and son sound the same, which is fine for speaking. Act out run, run, run for the verb and keep past tenses for a later unit." },
    taught: ["phonics.family-un"], o1skills: ["phonics.short-u"], prereq: ["phonics.short-u", "grammar.the-noun-is-in", "writing.sentence-order"], grammarId: "grammar.the-noun-is-in",
  }),
  make({
    unit: 3, n: 4, title: "The Tag Is on the Bag", blurb: "Learners revisit short /a/ with the -ag word family (bag, tag, rag, wag) and build \"The tag is on the bag.\"",
    vowel: "a", ipa: "/æ/", mouth: "Mouth open wide, like a doctor looking at your throat: aaa.", fam: "ag", famIpa: "/æɡ/",
    words: ["bag", "tag", "rag", "wag"], review: ["pen", "desk"], reviewText: ["pen", "desk"], prep: "on", place: "bag",
    sentences: ["The tag is on the bag.", "The rag is on the bag.", "The tag is on the rag."], subjects: ["tag", "rag", "tag"],
    rhymeTrap: { word: "bag", startsWith: "/t/", answer: "tag", other: "tap" },
    demo: "A real bag, a paper tag on string, a cloth rag, a toy dog to wag its tail", trap: { issue: "Learners say \"bag\" as \"beg\".", response: "Remind them of the wide /æ/ mouth from Unit 1 and let them copy the doctor's \"aaa\" before saying the word." },
    taught: ["phonics.family-ag"], o1skills: ["phonics.short-a"], prereq: ["phonics.short-a", "grammar.the-noun-is-on", "writing.sentence-order"], grammarId: "grammar.the-noun-is-on",
  }),
];
