// Draws the code-made vocabulary pictures (cot, pin, den) as flat 2D SVG in the same dark-brown outline and flat-fill look, and writes
// packages/art/assets/src/v2-fix-cot-pin-wing-den.png (the wing quadrant is left blank: the wing is the older picture, tinted in process.py).
// Run: npx tsx scripts/art-fix-sheet.ts, then python3 scripts/art/process.py. See docs/DECISIONS.md D-77.
import { playwright } from "./lib/pw";
const O = "#3B1E14", W = 7;
const st = `stroke="${O}" stroke-width="${W}" stroke-linejoin="round" stroke-linecap="round"`;
const feather = (ang: number, len: number, fill: string, wd = 1) => `<g transform="translate(300 340) rotate(${ang})"><path d="M0 0 C ${34 * wd} -25 ${64 * wd} -${len * 0.5} 0 -${len} C -${64 * wd} -${len * 0.5} -${34 * wd} -25 0 0 Z" fill="${fill}" ${st}/><path d="M0 -14 L0 -${len - 30}" stroke="${O}" stroke-width="4" stroke-linecap="round" opacity=".55"/></g>`;
const cot = `<svg viewBox="0 0 672 384" width="672" height="384">
  <g ${st}>
   <path d="M170 235 L300 335 M300 235 L170 335" fill="none" stroke-width="30"/><path d="M170 235 L300 335 M300 235 L170 335" fill="none" stroke="#C48A52" stroke-width="16"/>
   <path d="M380 235 L510 335 M510 235 L380 335" fill="none" stroke-width="30"/><path d="M380 235 L510 335 M510 235 L380 335" fill="none" stroke="#C48A52" stroke-width="16"/>
   <rect x="140" y="322" width="190" height="20" rx="10" fill="#8A5A33"/><rect x="350" y="322" width="190" height="20" rx="10" fill="#8A5A33"/>
   <rect x="120" y="205" width="432" height="34" rx="12" fill="#C48A52"/>
   <rect x="128" y="165" width="416" height="48" rx="16" fill="#2F7FD8"/>
   <rect x="300" y="140" width="244" height="74" rx="18" fill="#FFC83D"/><path d="M360 142 V212 M420 142 V212 M480 142 V212" stroke-width="5" fill="none" opacity=".5"/>
   <rect x="138" y="118" width="130" height="62" rx="28" fill="#FFF6E5"/>
  </g></svg>`;
const pin = `<svg viewBox="0 0 672 384" width="672" height="384"><g transform="rotate(-28 336 192)">
  <g fill="none" stroke-linecap="round" stroke-linejoin="round">
   <path d="M210 130 L470 130 M210 250 L470 250 M210 130 C100 130 100 250 210 250 M210 150 C140 150 140 230 210 230" stroke="${O}" stroke-width="30"/>
   <path d="M210 130 L470 130 M210 250 L470 250 M210 130 C100 130 100 250 210 250 M210 150 C140 150 140 230 210 230" stroke="#C9CED8" stroke-width="15"/>
  </g>
  <g ${st}><rect x="440" y="100" width="130" height="180" rx="30" fill="#E04B3A"/><path d="M470 130 V250" stroke-width="5" fill="none" opacity=".45"/></g></g></svg>`;
const wing = `<svg viewBox="0 0 672 384" width="672" height="384"></svg>`;
const den = `<svg viewBox="0 0 672 384" width="672" height="384"><g ${st}>
  <path d="M50 345 C70 150 230 60 380 70 C520 80 620 200 632 345 Z" fill="#C9955B"/>
  <path d="M120 330 C140 220 200 160 260 140" fill="none" stroke-width="5" opacity=".35"/>
  <path d="M250 345 C245 250 285 205 345 205 C405 205 440 250 436 345 Z" fill="#2A140D"/>
  <circle cx="320" cy="285" r="9" fill="#FFF3B0" stroke="none"/><circle cx="366" cy="285" r="9" fill="#FFF3B0" stroke="none"/>
  <path d="M100 345 l-9 -24 M100 345 l0 -30 M100 345 l9 -24 M520 345 l-9 -24 M520 345 l0 -30 M520 345 l9 -24 M580 345 l-9 -24 M580 345 l0 -30 M580 345 l9 -24 M190 125 l-9 -24 M190 125 l0 -30 M190 125 l9 -24 M480 135 l-9 -24 M480 135 l0 -30 M480 135 l9 -24" fill="none" stroke="#3D9A4B" stroke-width="8"/>
  <ellipse cx="150" cy="320" rx="26" ry="16" fill="#B9BEC9"/><ellipse cx="560" cy="322" rx="30" ry="18" fill="#B9BEC9"/>
  </g></svg>`;
const b = await playwright.chromium.launch(); const p = await b.newPage({ viewport: { width: 1344, height: 768 } });
await p.setContent(`<body style="margin:0;background:#fff;display:grid;grid-template-columns:672px 672px;grid-template-rows:384px 384px;width:1344px;height:768px">${cot}${pin}${wing}${den}</body>`);
await p.screenshot({ path: "packages/art/assets/src/v2-fix-cot-pin-wing-den.png" });
await b.close();
