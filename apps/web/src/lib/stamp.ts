import { PDFDocument, StandardFonts, rgb } from "pdf-lib";

/** The built-in PDF font only covers Western European letters. Returns the text it can draw and whether anything was dropped. */
export function drawable(text: string): { text: string; dropped: boolean } {
  const clean = text.replace(/\s+/g, " ").trim().slice(0, 70);
  const kept = [...clean].filter((c) => c.charCodeAt(0) >= 32 && c.charCodeAt(0) <= 255).join("");
  return { text: kept, dropped: kept.length !== clean.length };
}

/** Draws the line with the browser's own fonts (any script) and returns a transparent PNG, or null when no canvas is available. */
function lineImage(text: string): { png: Uint8Array; w: number; h: number } | null {
  if (typeof document === "undefined") return null;
  const scale = 4, px = 9 * scale;
  const c = document.createElement("canvas");
  const ctx = c.getContext("2d");
  if (!ctx) return null;
  const font = `700 ${px}px system-ui, "Noto Sans CJK TC", "Noto Sans TC", "PingFang TC", "Microsoft JhengHei", sans-serif`;
  ctx.font = font;
  c.width = Math.ceil(ctx.measureText(text).width) + 4;
  c.height = Math.ceil(px * 1.5);
  ctx.font = font;
  ctx.fillStyle = "#1B1647";
  ctx.textBaseline = "middle";
  ctx.fillText(text, 2, c.height / 2);
  const bin = atob(c.toDataURL("image/png").split(",")[1]);
  return { png: Uint8Array.from(bin, (ch) => ch.charCodeAt(0)), w: c.width / scale, h: c.height / scale };
}

/** Writes a small "Teacher · Class" line in the top margin of every page. The page content is untouched. */
export async function stampPdf(bytes: ArrayBuffer | Uint8Array, line: string): Promise<Uint8Array> {
  const d = drawable(line);
  const text = d.text;
  const doc = await PDFDocument.load(bytes);
  if (d.dropped) {
    const img = lineImage(line.replace(/\s+/g, " ").trim().slice(0, 70));
    if (img) {
      const png = await doc.embedPng(img.png);
      for (const page of doc.getPages()) {
        const { width, height } = page.getSize();
        page.drawImage(png, { x: (width - img.w) / 2, y: height - 20 - img.h * 0.3, width: img.w, height: img.h });
      }
      return doc.save();
    }
  }
  if (!text) return doc.save();
  const font = await doc.embedFont(StandardFonts.HelveticaBold);
  for (const page of doc.getPages()) {
    const { width, height } = page.getSize();
    const size = 9;
    const w = font.widthOfTextAtSize(text, size);
    page.drawText(text, { x: (width - w) / 2, y: height - 20, size, font, color: rgb(0.06, 0.18, 0.13) });
  }
  return doc.save();
}
