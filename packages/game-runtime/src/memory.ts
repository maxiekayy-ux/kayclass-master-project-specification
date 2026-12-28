/** Pure memory-card board logic (picture ↔ word pairs). The UI only renders what this returns. */
import type { Rng } from "./rng";
import { shuffle } from "./rng";

export interface Card { index: number; pairId: string; face: "word" | "image"; word: string; image: string }
export interface Board {
  cards: Card[];
  flipped: number[]; // indices currently face-up and unmatched (0..2)
  matched: Set<string>; // pairIds
  turns: number;
  locked: boolean; // true while a mismatched pair is shown, awaiting UNFLIP
}

export function newBoard(pairs: { id: string; word: string; image: string }[], rng: Rng): Board {
  const cards: Card[] = [];
  for (const p of pairs) {
    cards.push({ index: 0, pairId: p.id, face: "word", word: p.word, image: p.image });
    cards.push({ index: 0, pairId: p.id, face: "image", word: p.word, image: p.image });
  }
  const shuffled = shuffle(cards, rng).map((c, i) => ({ ...c, index: i }));
  return { cards: shuffled, flipped: [], matched: new Set(), turns: 0, locked: false };
}

export type FlipResult =
  | { kind: "ignored" }
  | { kind: "first"; board: Board }
  | { kind: "match"; board: Board; complete: boolean }
  | { kind: "mismatch"; board: Board };

export function flip(b: Board, index: number): FlipResult {
  const card = b.cards[index];
  if (!card || b.locked || b.flipped.includes(index) || b.matched.has(card.pairId)) return { kind: "ignored" };
  if (b.flipped.length === 0) return { kind: "first", board: { ...b, flipped: [index] } };
  const first = b.cards[b.flipped[0]];
  const turns = b.turns + 1;
  if (first.pairId === card.pairId && first.face !== card.face) {
    const matched = new Set(b.matched); matched.add(card.pairId);
    const nb = { ...b, flipped: [], matched, turns, locked: false };
    return { kind: "match", board: nb, complete: matched.size === new Set(b.cards.map((c) => c.pairId)).size };
  }
  return { kind: "mismatch", board: { ...b, flipped: [b.flipped[0], index], turns, locked: true } };
}

export function unflip(b: Board): Board {
  return { ...b, flipped: [], locked: false };
}
