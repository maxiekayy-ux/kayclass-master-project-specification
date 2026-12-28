import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

/** Fonts are SIL OFL 1.1 (Andika, Bricolage Grotesque), embedded as base64 so printables and offline games need no network. */
const nm = (rel: string) => fileURLToPath(new URL(`../../../node_modules/${rel}`, import.meta.url));
const b64 = (rel: string) => readFileSync(nm(rel)).toString("base64");

let cache: string | null = null;
export function fontFaceCss(): string {
  if (cache) return cache;
  const face = (family: string, weight: string, file: string) =>
    `@font-face{font-family:"${family}";font-weight:${weight};font-style:normal;font-display:swap;src:url(data:font/woff2;base64,${b64(file)}) format("woff2")}`;
  cache = [
    face("Andika", "400", "@fontsource/andika/files/andika-latin-400-normal.woff2"),
    face("Andika", "700", "@fontsource/andika/files/andika-latin-700-normal.woff2"),
    face("Bricolage Grotesque Variable", "200 800", "@fontsource-variable/bricolage-grotesque/files/bricolage-grotesque-latin-wght-normal.woff2"),
  ].join("\n");
  return cache;
}
export const FONT_LICENSE_NOTE = "Andika and Bricolage Grotesque are licensed under the SIL Open Font License 1.1.";
