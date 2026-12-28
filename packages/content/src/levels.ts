import type { Level } from "./schema";
export const LEVEL_ORDER: Level[] = ["support", "core", "challenge"];
/** Which item levels a game difficulty draws from. Browser-safe (no node imports). */
export function levelsForDifficulty(d: Level): Level[] {
  return d === "support" ? ["support"] : d === "core" ? ["support", "core"] : ["support", "core", "challenge"];
}
