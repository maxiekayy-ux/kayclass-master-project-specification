import type { Ctx } from "./types";

export interface Badge { id: string; name: string; why: string; svg: string }
const INK = "#1B1647";
const st = `stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
const medal = (fill: string, inner: string) => `<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="28" fill="${fill}" ${st}/>${inner}</svg>`;

const GLYPH = {
  bullseye: medal("#FFF3C9", `<circle cx="32" cy="32" r="16" fill="#FFFFFF" ${st}/><circle cx="32" cy="32" r="8" fill="#D42A20" ${st}/>`),
  onaroll: medal("#ECE6FF", `<path d="M16 44 q8 -4 12 -12 M26 40 q8 -4 12 -14 M36 34 q8 -4 12 -14" fill="none" ${st}/>`),
  teamwork: medal("#DEE9FF", `<path d="M14 24 h14 v-6 h8 v6 h14 v24 H14Z" fill="#FFFFFF" ${st}/>`),
  bravetry: medal("#FFE2DF", `<path d="M14 48 L30 30 L40 40 L50 24" fill="none" ${st}/><path d="M32 30 V12 L46 18 L32 24" fill="#D42A20" ${st}/>`),
  finisher: medal("#FFF3C9", `<circle cx="32" cy="28" r="12" fill="#FFC21A" ${st}/><path d="M24 38 L20 54 L32 48 L44 54 L40 38" fill="#D42A20" ${st}/>`),
};

/** Badges are earned from what actually happened in the round. Gentle thresholds, nothing shaming, no persistence. */
export function earnedBadges(ctx: Ctx): Badge[] {
  const r = ctx.round; if (!r) return [];
  const s = ctx.settings, res = r.results, out: Badge[] = [];
  const first = res.filter((x) => x.firstTry).length;
  if (first >= 3) out.push({ id: "bullseye", name: "Bullseye", why: `${first} right first time`, svg: GLYPH.bullseye });
  let run = 0, best = 0; for (const x of res) { run = x.firstTry ? run + 1 : 0; best = Math.max(best, run); }
  if (best >= 3) out.push({ id: "onaroll", name: "On a roll", why: `${best} in a row first time`, svg: GLYPH.onaroll });
  if (res.some((x) => !x.firstTry && !x.revealed)) out.push({ id: "bravetry", name: "Brave try", why: "Kept going and got one right on a second try", svg: GLYPH.bravetry });
  if (s.teams > 1 && r.teamScores.every((v) => v > 0)) out.push({ id: "teamwork", name: "Teamwork", why: "Every team scored", svg: GLYPH.teamwork });
  out.push({ id: "finisher", name: "Finisher", why: "Completed the whole round", svg: GLYPH.finisher });
  return out;
}
