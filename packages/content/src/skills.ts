import type { Skill } from "./schema";

/** Curriculum graph: skills and their prerequisites (edges). */
export const skills: Skill[] = [
  { id: "phonics.letter-names", name: "Recognise upper- and lower-case letters (assumed entry skill)", domain: "phonics", prerequisites: [] },
  { id: "vocab.classroom-objects", name: "Name common classroom objects", domain: "vocabulary", prerequisites: [] },
  { id: "phonics.initial-b-p-d", name: "Hear and say initial sounds /b/, /p/, /d/", domain: "phonics", prerequisites: ["phonics.letter-names"] },
  { id: "grammar.this-is-a", name: "Use 'This is a ___.' to name an object", domain: "grammar", prerequisites: ["vocab.classroom-objects"] },
  { id: "phonics.short-a", name: "Hear and say short /æ/ in CVC words", domain: "phonics", prerequisites: ["phonics.initial-b-p-d"] },
  { id: "phonics.family-at", name: "Read and rhyme the -at word family", domain: "phonics", prerequisites: ["phonics.short-a"] },
  { id: "grammar.the-noun-is-on", name: "Use 'The ___ is on the ___.'", domain: "grammar", prerequisites: ["grammar.this-is-a"] },
  { id: "writing.sentence-order", name: "Order words to build a sentence", domain: "writing", prerequisites: ["grammar.this-is-a"] },
  { id: "phonics.family-ap-an", name: "Read and rhyme the -ap and -an word families", domain: "phonics", prerequisites: ["phonics.family-at"] },
  { id: "grammar.i-see-a", name: "Use 'I see a ___.'", domain: "grammar", prerequisites: ["grammar.this-is-a"] },
  { id: "vocab.colours", name: "Name the colours red, blue, green and yellow", domain: "vocabulary", prerequisites: [] },
  { id: "grammar.adjective-noun", name: "Put a colour word before a noun ('a red hat')", domain: "grammar", prerequisites: ["vocab.colours", "grammar.i-see-a"] },
  { id: "reading.decode-short-a", name: "Read short sentences with short-a words", domain: "reading", prerequisites: ["phonics.family-at", "phonics.family-ap-an"] },
  { id: "reading.literal-comprehension", name: "Answer who/what questions about a short text", domain: "reading", prerequisites: ["reading.decode-short-a"] },
  { id: "reading.story-sequence", name: "Retell a short story in order", domain: "reading", prerequisites: ["reading.literal-comprehension"] },
  // Unit 2: Sounds at Home and on the Farm
  { id: "phonics.short-u", name: "Hear and say short /ʌ/ in CVC words", domain: "phonics", prerequisites: ["phonics.family-at"] },
  { id: "phonics.family-ug", name: "Read and rhyme the -ug word family", domain: "phonics", prerequisites: ["phonics.short-u"] },
  { id: "phonics.short-o", name: "Hear and say short /ɒ/ in CVC words", domain: "phonics", prerequisites: ["phonics.family-ug"] },
  { id: "phonics.family-og", name: "Read and rhyme the -og word family", domain: "phonics", prerequisites: ["phonics.short-o"] },
  { id: "phonics.short-i", name: "Hear and say short /ɪ/ in CVC words", domain: "phonics", prerequisites: ["phonics.family-og"] },
  { id: "phonics.family-ig", name: "Read and rhyme the -ig word family", domain: "phonics", prerequisites: ["phonics.short-i"] },
  { id: "phonics.family-in", name: "Read and rhyme the -in word family", domain: "phonics", prerequisites: ["phonics.family-ig"] },
  { id: "grammar.the-noun-is-in", name: "Use 'The ___ is in the ___.'", domain: "grammar", prerequisites: ["grammar.the-noun-is-on"] },
  { id: "phonics.short-e", name: "Hear and say short /e/ in CVC words", domain: "phonics", prerequisites: ["phonics.family-in"] },
  { id: "phonics.family-en", name: "Read and rhyme the -en word family", domain: "phonics", prerequisites: ["phonics.short-e"] },
  // Unit 3: Sounds Around Town (revisits short vowels with new families)
  { id: "phonics.family-ot", name: "Read and rhyme the -ot word family", domain: "phonics", prerequisites: ["phonics.short-o"] },
  { id: "phonics.family-et", name: "Read and rhyme the -et word family", domain: "phonics", prerequisites: ["phonics.short-e"] },
  { id: "phonics.family-un", name: "Read and rhyme the -un word family", domain: "phonics", prerequisites: ["phonics.short-u"] },
  { id: "phonics.family-ag", name: "Read and rhyme the -ag word family", domain: "phonics", prerequisites: ["phonics.short-a"] },
  // Unit 4: Playtime Sounds
  { id: "phonics.family-ock", name: "Read and rhyme the -ock word family", domain: "phonics", prerequisites: ["phonics.short-o"] },
  { id: "phonics.family-op", name: "Read and rhyme the -op word family", domain: "phonics", prerequisites: ["phonics.short-o"] },
  { id: "phonics.family-ed", name: "Read and rhyme the -ed word family", domain: "phonics", prerequisites: ["phonics.short-e"] },
  { id: "phonics.family-ap", name: "Read and rhyme the -ap word family", domain: "phonics", prerequisites: ["phonics.short-a"] },
  // Unit 5: Silly Sentences
  { id: "phonics.family-ill", name: "Read and rhyme the -ill word family", domain: "phonics", prerequisites: ["phonics.short-i"] },
  { id: "phonics.family-ack", name: "Read and rhyme the -ack word family", domain: "phonics", prerequisites: ["phonics.short-a"] },
  { id: "phonics.family-ing", name: "Read and rhyme the -ing word family", domain: "phonics", prerequisites: ["phonics.short-i"] },
  // Unit 6: Sight Word Stars
  { id: "grammar.i-have-a", name: "Use 'I have a ___.'", domain: "grammar", prerequisites: ["grammar.i-see-a"] },
  { id: "grammar.i-can-see-my", name: "Use 'I can see my ___.'", domain: "grammar", prerequisites: ["grammar.i-have-a"] },
  // Unit 7: More Star Words
  { id: "grammar.i-like-my", name: "Use 'I like my ___.'", domain: "grammar", prerequisites: ["grammar.i-can-see-my"] },
  { id: "grammar.we-have-a", name: "Use 'We have a ___.'", domain: "grammar", prerequisites: ["grammar.i-have-a"] },
  { id: "grammar.look-at-the", name: "Use 'Look at the ___.'", domain: "grammar", prerequisites: ["grammar.i-see-a"] },
  { id: "grammar.he-has-a", name: "Use 'He has a ___.'", domain: "grammar", prerequisites: ["grammar.we-have-a"] },
];

export const skillIndex = new Map(skills.map((s) => [s.id, s]));
