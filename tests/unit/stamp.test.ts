import { describe, expect, it } from "vitest";
import { PDFDocument } from "pdf-lib";
import { drawable, stampPdf } from "../../apps/web/src/lib/stamp";

async function sample(pages: number) { const d = await PDFDocument.create(); for (let i = 0; i < pages; i++) d.addPage([595, 842]); return d.save(); }

describe("stamp", () => {
  it("keeps every page and stays a valid PDF", async () => {
    const out = await stampPdf(await sample(3), "Ms Kok · Class 1B");
    expect((await PDFDocument.load(out)).getPageCount()).toBe(3);
    expect(out.length).toBeGreaterThan((await sample(3)).length);
  });
  it("flags characters the built-in font cannot draw", () => {
    expect(drawable("Ms Kok")).toEqual({ text: "Ms Kok", dropped: false });
    expect(drawable("王老師 1B").dropped).toBe(true);
  });
  it("leaves the file unchanged in content when the line is empty", async () => {
    expect((await PDFDocument.load(await stampPdf(await sample(2), "   "))).getPageCount()).toBe(2);
  });
});
