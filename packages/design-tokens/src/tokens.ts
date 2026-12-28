/**
 * KayClass design tokens: single source of truth for web, printables, slides and games.
 * Direction (see DESIGN_SYSTEM.md, v3 green): white paper, deep green ink, green primary, tomato / sun / leaf accents
 * taken from the illustration set; a bold grotesque for headings; Andika for student content.
 * Token NAMES are kept from v1 (ivory*, forest*, clay*, mustard*, sky*) so every output re-themes at once:
 * ivory = paper tints, forest = deep green, clay = tomato, mustard = sun, sky = blue (accent).
 */
export const color = {
  ivory50: "#FFFFFF",
  ivory100: "#FAF7F1",
  ivory200: "#EEE8DC",
  ivory300: "#D9D0BF",
  forest900: "#1B1647",
  forest700: "#5A31D6",
  forest500: "#7B5CF0",
  forest100: "#ECE6FF",
  ink: "#1B1647",
  inkMuted: "#55507A",
  clay600: "#D42A20",
  clay100: "#FFE2DF",
  mustard500: "#FFC21A",
  mustard100: "#FFF3C9",
  sky600: "#1F5FBF",
  sky100: "#DEE9FF",
  white: "#FFFFFF",
} as const;

export const font = {
  heading: `"Bricolage Grotesque Variable", "Trebuchet MS", "Segoe UI", Arial, sans-serif`,
  body: `system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif`,
  student: `"Andika", "Trebuchet MS", "Segoe UI", Arial, sans-serif`,
  mono: `ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`,
} as const;

export const space = { 1: "4px", 2: "8px", 3: "12px", 4: "16px", 5: "24px", 6: "32px", 7: "48px", 8: "72px" } as const;
export const radius = { sm: "6px", md: "12px", lg: "20px", pill: "999px" } as const;
export const motion = { fast: "120ms", base: "200ms", slow: "360ms", ease: "cubic-bezier(.2,.7,.2,1)" } as const;

const kebab = (s: string) => s.replace(/([a-z0-9])([A-Z])/g, "$1-$2").replace(/([a-z])(\d)/g, "$1-$2").toLowerCase();

/** CSS custom properties block, e.g. `:root{--color-forest-700:#5A31D6;...}` */
export function cssVariables(selector = ":root"): string {
  const lines: string[] = [];
  for (const [k, v] of Object.entries(color)) lines.push(`--color-${kebab(k)}:${v}`);
  for (const [k, v] of Object.entries(font)) lines.push(`--font-${k}:${v}`);
  for (const [k, v] of Object.entries(space)) lines.push(`--space-${k}:${v}`);
  for (const [k, v] of Object.entries(radius)) lines.push(`--radius-${k}:${v}`);
  for (const [k, v] of Object.entries(motion)) lines.push(`--motion-${k}:${v}`);
  return `${selector}{${lines.join(";")}}`;
}

// ---- contrast helpers (used by tests to guarantee WCAG AA for approved pairs) ----
function lin(c: number) {
  const s = c / 255;
  return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
}
export function luminance(hex: string): number {
  const n = parseInt(hex.slice(1), 16);
  return 0.2126 * lin((n >> 16) & 255) + 0.7152 * lin((n >> 8) & 255) + 0.0722 * lin(n & 255);
}
export function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/** Pairs approved for text. Tests assert each meets WCAG AA (4.5:1). */
export const approvedTextPairs: ReadonlyArray<[string, string, string]> = [
  ["ink on ivory50", color.ink, color.ivory50],
  ["inkMuted on ivory50", color.inkMuted, color.ivory50],
  ["ivory50 on forest700", color.ivory50, color.forest700],
  ["ivory50 on forest900", color.ivory50, color.forest900],
  ["forest700 on ivory50", color.forest700, color.ivory50],
  ["clay600 on ivory50", color.clay600, color.ivory50],
  ["ink on mustard100", color.ink, color.mustard100],
  ["ink on sky100", color.ink, color.sky100],
  ["ink on forest100", color.ink, color.forest100],
  ["sky600 on ivory50", color.sky600, color.ivory50],
  ["white on clay600", color.white, color.clay600],
];
