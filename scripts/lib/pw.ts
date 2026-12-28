import { createRequire } from "node:module";
import { execSync } from "node:child_process";
import type * as PW from "playwright";

/**
 * Playwright is pre-installed globally in the dev/CI container, with a matching Chromium. We resolve it from the
 * project first and fall back to the global install so we never install a second, mismatched copy.
 */
function load(): typeof PW {
  const here = createRequire(import.meta.url);
  try { return here("playwright"); } catch { /* fall through */ }
  const globalRoot = execSync("npm root -g", { encoding: "utf8" }).trim();
  return createRequire(`${globalRoot}/`)("playwright");
}
export const playwright = load();
export type { Browser, BrowserContext, Page } from "playwright";
