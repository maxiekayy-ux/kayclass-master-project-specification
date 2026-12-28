import { describe, expect, it } from "vitest";
import JSZip from "jszip";
import { lessons } from "@kayclass/content";
import { assessmentDoc, answerKeyDoc, dshuffle, dshuffleNotSame, worksheetDoc } from "./print";
import { buildPptx, slideSpecs } from "./slides";

const o = { paper: "a4", ink: "colour", spelling: "en-GB" } as const;

describe("print", () => {
  it("is deterministic", () => { expect(dshuffle([1, 2, 3, 4, 5], "x")).toEqual(dshuffle([1, 2, 3, 4, 5], "x")); });
  it("dshuffleNotSame never returns the original order", () => {
    for (const seed of ["a", "b", "c", "d", "e", "f"]) expect(dshuffleNotSame(["a", "b", "c", "d"], seed)).not.toEqual(["a", "b", "c", "d"]);
  });
  it("student editions do not carry the answer key marker, answer keys do", () => {
    for (const l of lessons) {
      expect(worksheetDoc(l, o)).not.toMatch(/answer key/i);
      expect(assessmentDoc(l, o)).not.toMatch(/answer key/i);
      expect(answerKeyDoc(l, o)).toMatch(/answer/i);
    }
  });
  it("Letter and A4 documents declare different page sizes", () => {
    const l = lessons[0];
    expect(worksheetDoc(l, o)).toMatch(/A4/i);
    expect(worksheetDoc(l, { ...o, paper: "letter" })).toMatch(/letter/i);
  });
});

describe("slides", () => {
  it("every slide has speaker notes", () => { for (const l of lessons) for (const s of slideSpecs(l)) expect(s.notes.length, `${l.id}`).toBeGreaterThan(10); });
  it("PPTX is a valid zip with one slide per spec", async () => {
    const l = lessons[0];
    const buf = await buildPptx(l, {});
    const zip = await JSZip.loadAsync(buf);
    const slides = Object.keys(zip.files).filter((f) => /^ppt\/slides\/slide\d+\.xml$/.test(f));
    expect(slides.length).toBe(slideSpecs(l).length);
  });
});
