import { existsSync } from "node:fs";
import path from "node:path";

/**
 * Interface illustration slots. Drop a file with the exact name into apps/web/public/art/ and it appears
 * automatically; until then the interface renders its designed fallback (never a broken image).
 * Specs are mirrored in docs/IMAGE_BRIEF.md. `npm run art:check` reports what is present and what is wrong.
 */
export interface Slot { file: string; w: number; h: number; maxKb: number; alt: string; decorative?: boolean }
export const ART: Record<string, Slot> = {
  "hero-scene": { file: "hero-scene.jpg", w: 2400, h: 1600, maxKb: 450, alt: "", decorative: true },
  "spot-learning": { file: "spot-learning.png", w: 800, h: 800, maxKb: 150, alt: "", decorative: true },
  "spot-resources": { file: "spot-resources.png", w: 800, h: 800, maxKb: 150, alt: "", decorative: true },
  "spot-play": { file: "spot-play.png", w: 800, h: 800, maxKb: 150, alt: "", decorative: true },
  "empty-search": { file: "empty-search.png", w: 900, h: 675, maxKb: 150, alt: "", decorative: true },
  "state-notfound": { file: "state-notfound.png", w: 1000, h: 700, maxKb: 170, alt: "", decorative: true },
};

export function artSrc(slot: keyof typeof ART | string): { src: string; w: number; h: number; alt: string } | null {
  const a = ART[slot];
  if (!a) return null;
  return existsSync(path.join(process.cwd(), "public", "art", a.file)) ? { src: `/art/${a.file}`, w: a.w, h: a.h, alt: a.alt } : null;
}
