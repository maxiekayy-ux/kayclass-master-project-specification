/**
 * Original team companions (one per team) and mode glyphs, embedded so offline games need no files.
 * Character pictures are AI-generated illustrations (docs/CONTENT_RIGHTS.md); moods add a small mark on top.
 */
import { PAL_WEBP } from "../../art/src/pals-data";

export type Mood = "happy" | "cheer" | "think" | "oops";
const INK = "#1B1647";
const st = `stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;

const SPARKS = `<path d="M90 8 l2.4 6.6 6.6 2.4 -6.6 2.4 -2.4 6.6 -2.4 -6.6 -6.6 -2.4 6.6 -2.4z M10 14 l1.8 4.6 4.6 1.8 -4.6 1.8 -1.8 4.6 -1.8 -4.6 -4.6 -1.8 4.6 -1.8z" fill="#FFC21A" stroke="#1B1647" stroke-width="1.6" stroke-linejoin="round"/>`;
export const COMPANION_NAMES = ["Pepper", "Moss", "Juniper", "Biscuit"] as const;
export const TEAM_COLOURS = ["#F26A1B", "#3DAA45", "#1F5AE0", "#FFB81C"] as const;

const MOOD_MARK: Record<Mood, string> = {
  happy: "",
  cheer: SPARKS,
  think: `<circle cx="84" cy="16" r="12" fill="#FFFFFF" stroke="${INK}" stroke-width="3"/><path d="M80 13 q0 -5 4.5 -5 q4.5 0 4.5 4 q0 3 -4.5 5 v1.5" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/><circle cx="84.5" cy="22.5" r="1.5" fill="${INK}"/>`,
  oops: `<path d="M86 6 q8 13 0 17 q-8 -4 0 -17z" fill="#BFE0F0" stroke="${INK}" stroke-width="2.4"/>`,
};

export function companion(team: number, mood: Mood = "happy"): string {
  const i = ((team % 4) + 4) % 4;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" aria-hidden="true" focusable="false" data-mood="${mood}"><image href="data:image/webp;base64,${PAL_WEBP[`pal${i}`]}" width="100" height="100"/>${MOOD_MARK[mood]}</svg>`.replace(/>\s+</g, "><");
}

/** One distinct glyph per game mode so the six modes do not look like six quizzes. */
export const MODE_GLYPH: Record<string, string> = {
  quiz: `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M8 10 H56 V42 H30 L16 56 V42 H8Z" fill="#FFF3C9" ${st}/><path d="M26 22 q0 -7 7 -7 q7 0 7 6 q0 5 -7 8 v3" fill="none" ${st}/><circle cx="33" cy="38" r="1.8" fill="${INK}"/></svg>`,
  "vocab-match": `<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="6" y="12" width="20" height="26" rx="4" fill="#ECE6FF" ${st}/><rect x="38" y="26" width="20" height="26" rx="4" fill="#FFE2DF" ${st}/><path d="M26 25 C34 25 30 39 38 39" fill="none" ${st} stroke-dasharray="1 6"/><circle cx="16" cy="25" r="4" fill="#7B5CF0"/><circle cx="48" cy="39" r="4" fill="#D42A20"/></svg>`,
  phonics: `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M10 24 H22 L36 12 V52 L22 40 H10Z" fill="#DEE9FF" ${st}/><path d="M44 22 q8 10 0 20 M50 14 q14 18 0 36" fill="none" ${st}/></svg>`,
  "sentence-builder": `<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="4" y="12" width="22" height="16" rx="4" fill="#FFF3C9" ${st}/><rect x="30" y="12" width="14" height="16" rx="4" fill="#ECE6FF" ${st}/><rect x="48" y="12" width="12" height="16" rx="4" fill="#DEE9FF" ${st}/><rect x="14" y="36" width="22" height="16" rx="4" fill="#FFE2DF" ${st}/><circle cx="46" cy="48" r="3" fill="${INK}"/></svg>`,
  memory: `<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="6" y="14" width="26" height="34" rx="5" fill="#5A31D6" ${st} transform="rotate(-8 19 31)"/><rect x="30" y="14" width="26" height="34" rx="5" fill="#FFFFFF" ${st} transform="rotate(8 43 31)"/><path d="M38 30 q0 -6 5 -6 q5 0 5 5 q0 4 -5 6 v2" fill="none" ${st} transform="rotate(8 43 31)"/></svg>`,
  "story-sequence": `<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="4" y="38" width="16" height="16" rx="3" fill="#ECE6FF" ${st}/><rect x="24" y="26" width="16" height="28" rx="3" fill="#FFF3C9" ${st}/><rect x="44" y="12" width="16" height="42" rx="3" fill="#FFE2DF" ${st}/><path d="M12 46 v0 M32 40 v0 M52 32 v0" ${st} stroke-width="5"/></svg>`,
};
