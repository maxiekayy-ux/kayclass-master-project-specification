import { make } from "./u2";
import type { Lesson } from "../schema";

/** Unit 5 "Silly Sentences": three more word-family lessons on the shared lesson structure (see u2.ts). */
export const unit5Lessons: Lesson[] = [
  make({
    unit: 5, n: 1, title: "The Pill Is on the Hill", blurb: "Learners revisit short /i/ with the -ill word family (hill, pill, drill, grill) and build \"The pill is on the hill.\"",
    vowel: "i", ipa: "/ɪ/", mouth: "Smile a little and keep the tongue high: ih.", fam: "ill", famIpa: "/ɪl/",
    words: ["hill", "pill", "drill", "grill"], review: ["pen", "desk"], reviewText: ["pen", "desk"], prep: "on", place: "hill",
    sentences: ["The pill is on the hill.", "The drill is on the hill.", "The pill is on the grill."], subjects: ["pill", "drill", "pill"],
    rhymeTrap: { word: "hill", startsWith: "/p/", answer: "pill", other: "pig" },
    demo: "A toy drill or a picture of one, a pretend pill (a button), a pile of cushions as the hill", trap: { issue: "Learners drop the final /l/ and say \"hi\" or \"pi\".", response: "Hold the final /l/ with the tongue tip behind the top teeth: hiiill. Let children feel it with a finger on the throat." },
    taught: ["phonics.family-ill"], o1skills: ["phonics.short-i"], prereq: ["phonics.short-i", "grammar.the-noun-is-on", "writing.sentence-order"], grammarId: "grammar.the-noun-is-on",
  }),
  make({
    unit: 5, n: 2, title: "The Snack Is in the Sack", blurb: "Learners revisit short /a/ with the -ack word family (sack, snack, track, stack) and build \"The snack is in the sack.\"",
    vowel: "a", ipa: "/æ/", mouth: "Mouth open wide, like a doctor looking at your throat: aaa.", fam: "ack", famIpa: "/æk/",
    words: ["sack", "snack", "track", "stack"], review: ["pen", "desk"], reviewText: ["pen", "desk"], prep: "in", place: "sack",
    sentences: ["The snack is in the sack.", "The stack is in the sack.", "The snack is in the stack."], subjects: ["snack", "stack", "snack"],
    rhymeTrap: { word: "sack", startsWith: "/sn/", answer: "snack", other: "snap" },
    demo: "A cloth bag as the sack, a pretend snack, a stack of books, a toy train track if you have one", trap: { issue: "Learners say \"snack\" as \"sack\" and drop the /n/.", response: "Show sn- as two sounds. Say sack, then s-n-ack, and tap two fingers for the sn- start." },
    taught: ["phonics.family-ack"], o1skills: ["phonics.short-a"], prereq: ["phonics.short-a", "grammar.the-noun-is-in", "writing.sentence-order"], grammarId: "grammar.the-noun-is-in",
  }),
  make({
    unit: 5, n: 3, title: "The King Is on the Swing", blurb: "Learners revisit short /i/ with the -ing word family (king, ring, swing, wing) and build \"The king is on the swing.\"",
    vowel: "i", ipa: "/ɪ/", mouth: "Smile a little and keep the tongue high: ih. Before -ng it is held a little longer.", fam: "ing", famIpa: "/ɪŋ/",
    words: ["king", "ring", "swing", "wing"], review: ["pen", "desk"], reviewText: ["pen", "desk"], prep: "on", place: "swing",
    sentences: ["The king is on the swing.", "The ring is on the king.", "The ring is on the swing."], subjects: ["king", "ring", "ring"],
    rhymeTrap: { word: "king", startsWith: "/r/", answer: "ring", other: "rat" },
    demo: "A paper crown, a toy ring, a swing or a picture of one, a feather for the wing", trap: { issue: "Learners end the word with a hard /g/ (\"king-guh\") or with /n/.", response: "The ending -ng is one sound made at the back of the mouth. Hold it: kiiing, and show the tongue staying back." },
    taught: ["phonics.family-ing"], o1skills: ["phonics.short-i"], prereq: ["phonics.short-i", "grammar.the-noun-is-on", "writing.sentence-order"], grammarId: "grammar.the-noun-is-on",
  }),
];
