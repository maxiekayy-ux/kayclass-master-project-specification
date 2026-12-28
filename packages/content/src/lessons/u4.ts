import { make } from "./u2";
import type { Lesson } from "../schema";

/** Unit 4 "Playtime Sounds": four more word-family lessons on the shared lesson structure (see u2.ts). */
export const unit4Lessons: Lesson[] = [
  make({
    unit: 4, n: 1, title: "The Sock Is on the Rock", blurb: "Learners revisit short /o/ with the -ock word family (sock, rock, lock, clock) and build \"The sock is on the rock.\"",
    vowel: "o", ipa: "/ɒ/", mouth: "Mouth round, like holding a small ball: ooo.", fam: "ock", famIpa: "/ɒk/",
    words: ["sock", "rock", "lock", "clock"], review: ["pen", "desk"], reviewText: ["pen", "desk"], prep: "on", place: "rock",
    sentences: ["The sock is on the rock.", "The clock is on the rock.", "The sock is on the clock."], subjects: ["sock", "clock", "sock"],
    rhymeTrap: { word: "sock", startsWith: "/r/", answer: "rock", other: "rat" },
    demo: "A real sock, a smooth stone or rock, a padlock with its key, a toy or wall clock", trap: { issue: "Learners say \"sock\" as \"sack\" or leave off the final /k/.", response: "Exaggerate the round /ɒ/ mouth and a clear /k/ click at the end. Say sock, rock, lock together and clap the final sound." },
    taught: ["phonics.family-ock"], o1skills: ["phonics.short-o"], prereq: ["phonics.short-o", "grammar.the-noun-is-on", "writing.sentence-order"], grammarId: "grammar.the-noun-is-on",
  }),
  make({
    unit: 4, n: 2, title: "The Top Is on the Mop", blurb: "Learners revisit short /o/ with the -op word family (mop, top, hop, pop) and build \"The top is on the mop.\"",
    vowel: "o", ipa: "/ɒ/", mouth: "Mouth round, like holding a small ball: ooo.", fam: "op", famIpa: "/ɒp/",
    words: ["mop", "top", "hop", "pop"], review: ["pen", "desk"], reviewText: ["pen", "desk"], prep: "on", place: "mop",
    sentences: ["The top is on the mop.", "The pop is on the mop.", "The top is on the pop."], subjects: ["top", "pop", "top"],
    rhymeTrap: { word: "top", startsWith: "/m/", answer: "mop", other: "map" },
    demo: "A toy mop or a broom, a spinning top, a drink bottle for pop, and room to hop like a bunny", trap: { issue: "Learners say \"mop\" as \"map\".", response: "Contrast the mouths again: /æ/ is wide, /ɒ/ is round. Say map and mop and let children point to the matching picture." },
    taught: ["phonics.family-op"], o1skills: ["phonics.short-o"], prereq: ["phonics.short-o", "grammar.the-noun-is-on", "writing.sentence-order"], grammarId: "grammar.the-noun-is-on",
  }),
  make({
    unit: 4, n: 3, title: "The Sled Is in the Shed", blurb: "Learners revisit short /e/ with the -ed word family (bed, red, sled, shed) and build \"The sled is in the shed.\"",
    vowel: "e", ipa: "/e/", mouth: "Mouth a little open and the corners of the lips pulled wide: eh.", fam: "ed", famIpa: "/ed/",
    words: ["bed", "red", "sled", "shed"], review: ["pen", "desk"], reviewText: ["pen", "desk"], prep: "in", place: "shed",
    sentences: ["The sled is in the shed.", "The bed is in the shed.", "The sled is in the bed."], subjects: ["sled", "bed", "sled"],
    rhymeTrap: { word: "bed", startsWith: "/r/", answer: "red", other: "rug" },
    demo: "A red card or balloon, a pillow for the bed, a toy sled, a cardboard box as the shed", trap: { issue: "Learners say \"bed\" as \"bad\" or \"bid\".", response: "Show /e/ with spread lips in a mirror and let children feel the jaw: smaller than /æ/, wider than /ɪ/." },
    taught: ["phonics.family-ed"], o1skills: ["phonics.short-e"], prereq: ["phonics.short-e", "grammar.the-noun-is-in", "writing.sentence-order"], grammarId: "grammar.the-noun-is-in",
  }),
  make({
    unit: 4, n: 4, title: "The Cap Is on the Tap", blurb: "Learners revisit short /a/ with the -ap word family (tap, nap, clap, cap) and build \"The cap is on the tap.\"",
    vowel: "a", ipa: "/æ/", mouth: "Mouth open wide, like a doctor looking at your throat: aaa.", fam: "ap", famIpa: "/æp/",
    words: ["tap", "nap", "clap", "cap"], review: ["pen", "desk"], reviewText: ["pen", "desk"], prep: "on", place: "tap",
    sentences: ["The cap is on the tap.", "The map is on the tap.", "The cap is on the map."], subjects: ["cap", "map", "cap"],
    rhymeTrap: { word: "tap", startsWith: "/k/", answer: "cap", other: "cat" },
    demo: "A real cap, a water tap or a picture of one, a pillow for nap, and space to clap", trap: { issue: "Learners say \"tap\" as \"tip\" or \"top\".", response: "Remind them of the wide /æ/ mouth from Unit 1 and let them copy the doctor's \"aaa\" before saying the word." },
    taught: ["phonics.family-ap"], o1skills: ["phonics.short-a"], prereq: ["phonics.short-a", "grammar.the-noun-is-on", "writing.sentence-order"], grammarId: "grammar.the-noun-is-on",
  }),
];
