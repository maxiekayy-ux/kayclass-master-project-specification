import type { Curriculum, Unit } from "./schema";

export const curriculum: Curriculum = {
  id: "kc-english",
  title: "KayClass English",
  description: "A primary English, phonics and EFL/ESL/EAL curriculum built for real, mixed-ability classrooms.",
  externalAlignment: "none-claimed",
  levels: [{ id: "grade-1", title: "Grade 1", grade: 1, ageRange: [6, 7] }],
};

export const units: Unit[] = [
  {
    id: "g1.u1",
    curriculumId: "kc-english",
    levelId: "grade-1",
    sequence: 1,
    title: "Sounds in My Classroom",
    summary:
      "Five connected lessons that take beginners from naming classroom objects to reading their first short-a story, with a matching worksheet, slide deck, game and quick check for every lesson.",
    bigIdea: "I can name things around me, hear the sounds in words, and say and read short sentences.",
    lessonIds: ["g1.u1.l1", "g1.u1.l2", "g1.u1.l3", "g1.u1.l4", "g1.u1.l5"],
    weeks: 2.5,
    free: true,
  },
  {
    id: "g1.u2",
    curriculumId: "kc-english",
    levelId: "grade-1",
    sequence: 2,
    title: "Sounds at Home and on the Farm",
    summary:
      "Five connected lessons on the short vowels u, o, i and e through the -ug, -og, -ig, -in and -en word families, with the new word 'in', plus a matching worksheet, slide deck, game and quick check for every lesson.",
    bigIdea: "I can hear and read short vowel sounds, rhyme with word families, and say where things are.",
    lessonIds: ["g1.u2.l1", "g1.u2.l2", "g1.u2.l3", "g1.u2.l4", "g1.u2.l5"],
    weeks: 2.5,
    free: true,
  },
  {
    id: "g1.u3",
    curriculumId: "kc-english",
    levelId: "grade-1",
    sequence: 3,
    title: "Sounds Around Town",
    summary:
      "Four lessons that bring back the short vowels o, e, u and a through the -ot, -et, -un and -ag word families, with the sentence patterns 'The ___ is on the ___' and 'The ___ is in the ___', plus a matching worksheet, slide deck, game and quick check for every lesson.",
    bigIdea: "I can read new word families, hear the short vowels again, and say where things are.",
    lessonIds: ["g1.u3.l1", "g1.u3.l2", "g1.u3.l3", "g1.u3.l4"],
    weeks: 2,
    free: true,
  },
  {
    id: "g1.u4",
    curriculumId: "kc-english",
    levelId: "grade-1",
    sequence: 4,
    title: "Playtime Sounds",
    summary:
      "Four lessons on the -ock, -op, -ed and -ap word families, with the sentence patterns 'The ___ is on the ___' and 'The ___ is in the ___', plus a matching worksheet, slide deck, game and quick check for every lesson.",
    bigIdea: "I can read more word families and use them in silly, fun sentences.",
    lessonIds: ["g1.u4.l1", "g1.u4.l2", "g1.u4.l3", "g1.u4.l4"],
    weeks: 2,
    free: true,
  },
  {
    id: "g1.u5",
    curriculumId: "kc-english",
    levelId: "grade-1",
    sequence: 5,
    title: "Silly Sentences",
    summary:
      "Three lessons on the -ill, -ack and -ing word families, with 'The ___ is on the ___' and 'The ___ is in the ___', plus a matching worksheet, slide deck, game and quick check for every lesson.",
    bigIdea: "I can read bigger words in the same families and build silly sentences.",
    lessonIds: ["g1.u5.l1", "g1.u5.l2", "g1.u5.l3"],
    weeks: 1.5,
    free: true,
  },
  {
    id: "g1.u6",
    curriculumId: "kc-english",
    levelId: "grade-1",
    sequence: 6,
    title: "Sight Word Stars",
    summary:
      "Two lessons on the little words children read by sight (I, have, can, see, my), using pictures they already know, plus a matching worksheet, slide deck, game and quick check for every lesson.",
    bigIdea: "I can read star words fast and use them to build sentences.",
    lessonIds: ["g1.u6.l1", "g1.u6.l2"],
    weeks: 1,
    free: true,
  },
  {
    id: "g1.u7",
    curriculumId: "kc-english",
    levelId: "grade-1",
    sequence: 7,
    title: "More Star Words",
    summary:
      "Four more lessons on sight words (like, we, look, at, the, he, has), with pictures children already know, plus a matching worksheet, slide deck, game and quick check for every lesson.",
    bigIdea: "I can read more star words and use them in my own sentences.",
    lessonIds: ["g1.u7.l1", "g1.u7.l2", "g1.u7.l3", "g1.u7.l4"],
    weeks: 1.5,
    free: true,
  },
];
