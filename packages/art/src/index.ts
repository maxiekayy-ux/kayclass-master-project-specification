/**
 * KayClass art. Vocabulary pictures and game characters are AI-generated illustrations (see
 * docs/CONTENT_RIGHTS.md for the tool, date and rights caveats), cut out by scripts/art/process.py
 * and embedded as base64 WebP so printables and offline games need no network.
 * The public API is unchanged: `svg(key)` returns an inline-ready SVG string.
 */
import { ART_WEBP } from "./generated";

export const COLOURS = {
  red: "#F03A2E",
  blue: "#1F5AE0",
  green: "#3DAA45",
  yellow: "#FFD21F",
} as const;
export type ColourName = keyof typeof COLOURS;

const INK = "#1B1647";
const NAMES = ["bag", "book", "pen", "desk", "cat", "hat", "bat", "mat", "cap", "map", "pan", "fan", "swatch", "bug", "rug", "mug", "jug", "dog", "log", "frog", "cog", "pig", "wig", "fig", "twig", "pin", "bin", "fin", "tin", "hen", "ten", "men", "den", "sun", "nut", "pot", "dot", "cot", "hot", "pet", "net", "jet", "vet", "bun", "run", "fun", "tag", "rag", "wag", "sock", "rock", "lock", "clock", "mop", "top", "hop", "pop", "bed", "red", "sled", "shed", "tap", "nap", "clap", "hill", "pill", "drill", "grill", "sack", "snack", "track", "stack", "ring", "king", "swing", "wing"] as const;

const LABELS: Record<string, string> = {
  bag: "a school bag", book: "a book", pen: "a pen", desk: "a desk", cat: "a cat", hat: "a hat",
  bat: "a bat (the flying animal)", mat: "a mat", cap: "a cap", map: "a map", pan: "a pan", fan: "a fan",
  swatch: "a colour circle",
  bug: "a bug (a ladybird)",
  rug: "a rug",
  mug: "a mug",
  jug: "a jug",
  dog: "a dog",
  log: "a log",
  frog: "a frog",
  cog: "a cog (a gear wheel)",
  pig: "a pig",
  wig: "a curly orange wig",
  fig: "a fig",
  twig: "a twig with leaves",
  pin: "a pin",
  bin: "a bin",
  fin: "a shark fin",
  tin: "a tin can",
  hen: "a hen",
  ten: "ten yellow dots and the number 10",
  men: "two men",
  den: "an animal den",
  sun: "a smiling sun",
  nut: "a nut",
  pot: "a cooking pot with a lid",
  dot: "a big red dot",
  cot: "a folding camp cot",
  hot: "a bowl of hot soup with steam",
  pet: "a girl holding her pet puppy",
  net: "a butterfly net",
  jet: "a jet plane",
  vet: "a vet in a green coat",
  bun: "a bun",
  run: "a boy running",
  fun: "two children having fun on a slide",
  tag: "a luggage tag",
  rag: "a rag (an old cloth)",
  wag: "a puppy wagging its tail",
  sock: "a red and white striped sock",
  rock: "a big grey rock",
  lock: "a golden padlock",
  clock: "a round yellow wall clock",
  mop: "a mop standing in a blue bucket",
  top: "a red and yellow spinning top",
  hop: "a white bunny hopping",
  pop: "a bottle of orange fizzy pop with a straw",
  bed: "a bed with a blue blanket and a pillow",
  red: "a red balloon",
  sled: "a wooden sled with a rope",
  shed: "a small garden shed",
  tap: "a water tap with a falling drop",
  nap: "a child asleep in bed having a nap",
  clap: "two hands clapping",
  hill: "a green hill with a winding path and a tree on top",
  pill: "a red and white pill",
  drill: "an orange power drill",
  grill: "a round barbecue grill with glowing coals",
  sack: "a brown sack tied with string",
  snack: "a plate with a cracker, apple slice and grapes",
  track: "a railway track",
  stack: "a stack of four colourful books",
  ring: "a gold ring with a red gem",
  king: "a king with a crown and a red robe",
  swing: "a playground swing",
  wing: "a white bird wing",
};

/** Image key grammar:  "cat"  |  "hat:red"  |  "swatch:blue" */
export function parseKey(key: string): { name: string; colour?: ColourName } {
  const [name, c] = key.split(":");
  if (!(NAMES as readonly string[]).includes(name)) throw new Error(`Unknown art key "${key}"`);
  if (c && !(c in COLOURS)) throw new Error(`Unknown colour "${c}" in art key "${key}"`);
  if (c && name !== "swatch" && !ART_WEBP[`${name}:${c}`]) throw new Error(`No "${c}" version of "${name}" has been drawn (art key "${key}")`);
  return { name, colour: c as ColourName | undefined };
}

export function hasArt(key: string): boolean {
  try { parseKey(key); return true; } catch { return false; }
}

export function altText(key: string): string {
  const { name, colour } = parseKey(key);
  const base = LABELS[name] ?? name;
  return colour ? `${base}, ${colour}` : base;
}

const wrap = (inner: string, label: string, size?: number) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"${size ? ` width="${size}" height="${size}"` : ""} role="img" aria-label="${label}">${inner}</svg>`;
const img = (b64: string) => `<image href="data:image/webp;base64,${b64}" x="0" y="0" width="100" height="100"/>`;

/** Inline-ready SVG string. `lowInk` renders the line drawing only, for low-ink printing and colouring in. */
export function svg(key: string, opts: { lowInk?: boolean; size?: number } = {}): string {
  const { name, colour } = parseKey(key);
  if (name === "swatch") {
    const fill = opts.lowInk ? "#FFFFFF" : COLOURS[colour ?? "red"];
    return wrap(`<circle cx="50" cy="50" r="34" fill="${fill}" stroke="${INK}" stroke-width="4"/>`, altText(key), opts.size);
  }
  const data = opts.lowInk ? ART_WEBP[`${name}|low`] : ART_WEBP[colour ? `${name}:${colour}` : name];
  return wrap(img(data), altText(key), opts.size);
}


export const ART_KEYS = [...NAMES] as string[];
