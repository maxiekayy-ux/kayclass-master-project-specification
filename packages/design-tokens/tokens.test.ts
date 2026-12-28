import { describe, expect, it } from "vitest";
import { approvedTextPairs, contrast, cssVariables } from "./src/tokens";

describe("design tokens", () => {
  for (const [name, fg, bg] of approvedTextPairs) {
    it(`${name} meets WCAG AA (4.5:1)`, () => {
      expect(contrast(fg, bg)).toBeGreaterThanOrEqual(4.5);
    });
  }
  it("emits CSS variables", () => {
    const css = cssVariables();
    expect(css).toContain("--color-forest-700:#5A31D6");
    expect(css).toContain("--radius-md:12px");
  });
});
