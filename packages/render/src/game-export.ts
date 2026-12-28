import { build } from "esbuild";
import { fileURLToPath } from "node:url";
import { GAME_CSS } from "@kayclass/game-runtime/styles";
import type { Lesson, Variant } from "@kayclass/content";
import { buildBank } from "./bank";
import { fontFaceCss } from "./fonts";

let bundleCache: string | null = null;
/** Bundle the runtime into one dependency-free IIFE. */
export async function runtimeBundle(): Promise<string> {
  if (bundleCache) return bundleCache;
  const entry = fileURLToPath(new URL("../../game-runtime/src/main.ts", import.meta.url));
  const out = await build({ entryPoints: [entry], bundle: true, format: "iife", minify: true, write: false, target: "es2019", platform: "browser", legalComments: "none" });
  bundleCache = out.outputFiles[0].text;
  return bundleCache;
}

const safeJson = (o: unknown) => JSON.stringify(o).replace(/</g, "\\u003c").replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");

/** Allowed absolute URLs in an export: only XML namespace identifiers, which are never fetched. */
const NAMESPACE_OK = /^http:\/\/www\.w3\.org\/(2000\/svg|1999\/xlink)$/;

export function assertSelfContained(html: string): void {
  const urls = html.match(/https?:\/\/[^\s"'<>)\\]+/g) ?? [];
  const bad = urls.filter((u) => !NAMESPACE_OK.test(u));
  if (bad.length) throw new Error(`Offline export references external URLs: ${[...new Set(bad)].slice(0, 5).join(", ")}`);
  if (/<(script|link|img|iframe|source|video|audio)\b[^>]*\b(src|href)\s*=/i.test(html)) throw new Error("Offline export contains an external src/href reference");
  if (/\b(fetch|XMLHttpRequest|sendBeacon|WebSocket|importScripts)\b/.test(html)) throw new Error("Offline export contains a network API call");
  if (/@import|url\((?!data:)/i.test(html)) throw new Error("Offline export CSS references an external resource");
}

export async function exportGameHtml(lesson: Lesson, spelling: Variant["spelling"] = "en-GB"): Promise<string> {
  const bank = buildBank(lesson, spelling);
  const js = await runtimeBundle();
  const html = `<!DOCTYPE html>
<html lang="${spelling === "en-US" ? "en-US" : "en-GB"}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escapeHtml(bank.lessonTitle)} · KayClass game</title>
<meta name="generator" content="KayClass game runtime">
<meta name="kayclass-content" content="${escapeHtml(bank.stamp)}">
<style>${fontFaceCss()}
${GAME_CSS}</style>
</head>
<body>
<noscript>This KayClass game needs JavaScript. Use a modern browser such as Chrome, Edge, Firefox or Safari.</noscript>
<div id="app"></div>
<script type="application/json" id="kayclass-bank">${safeJson(bank)}</script>
<script>${js.replace(/<\/script/gi, "<\\/script")}</script>
</body>
</html>
`;
  assertSelfContained(html);
  return html;
}
/** Placeholder replaced in the browser by the game maker. */
export const BANK_PLACEHOLDER = "__KAYCLASS_BANK__";

/** The same self-contained game file with an empty slot for the question bank: the in-browser game maker fills it in. */
export async function exportGameTemplate(): Promise<string> {
  const js = await runtimeBundle();
  const html = `<!DOCTYPE html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>KayClass game</title>
<meta name="generator" content="KayClass game runtime">
<style>${fontFaceCss()}
${GAME_CSS}</style>
</head>
<body>
<noscript>This KayClass game needs JavaScript. Use a modern browser such as Chrome, Edge, Firefox or Safari.</noscript>
<div id="app"></div>
<script type="application/json" id="kayclass-bank">${BANK_PLACEHOLDER}</script>
<script>${js.replace(/<\/script/gi, "<\\/script")}</script>
</body>
</html>
`;
  assertSelfContained(html);
  return html;
}
export const safeBankJson = safeJson;
const escapeHtml = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
