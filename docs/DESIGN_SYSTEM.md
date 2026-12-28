# Design system

Source of truth: `packages/design-tokens/src/tokens.ts` (exported as CSS variables). Identity v2, 2026-12-13 (decision D-18).

## Identity
KayClass looks like a children's publisher, not a software product: white paper, deep-green ink, one strong green, and the tomato, sun-yellow and sky-blue that appear in the illustrations. The teaching materials and the characters are the pictures; the interface stays quiet around them.

- Palette: paper #FFFFFF, paper tints #F4F8F2 / #E3EEE2 / #C3D6C4, deep-green ink #0F2E22, green #1B6B43 (mid #2F9461, soft #DFF3E6), sun #FFC21A (soft #FFF3C9), tomato #D42A20, sky blue #1F5FBF (soft #DEE9FF).
- Token names are kept from v1 (`ivory*`, `forest*`, `clay*`, `mustard*`, `sky*`) so every output re-themes from one file. The mapping is documented at the top of `tokens.ts`.
- Type: Bricolage Grotesque Variable (weight 800 for headings, 500 to 700 for labels) and Andika for anything a child reads. Both are SIL OFL and embedded, so print and offline files need no network.
- Shape: pills for buttons and tags, 20px to 28px radii for panels, tinted panels instead of bordered cards. Shadows only under paper (product shots).
- Blue is spent in one place per surface: the hero on the site, the header band on a worksheet, the title slide in a deck.

## Characters and pictures
Four characters (Pepper the fox, Moss the tortoise, Juniper the heron, Biscuit the hedgehog) and twelve vocabulary pictures share one style: thick navy outline, flat colour, no gradients. Source sheets are in `packages/art/assets/src`; `scripts/art/process.py` cuts them out, makes the colour variants and the line-only versions used for low-ink printing. See CONTENT_RIGHTS.md for how they were made.

## Printables
- A green header band with the lesson title, a level chip with one to three pips, and a character (colour editions only).
- Questions sit in a two-column grid of outlined cards; pictures are 20 to 23mm so a six-year-old can circle them.
- Every worksheet page ends with a three-face self-check. Level 2 pages with room get a draw-and-write box.
- Low-ink editions drop all fills and use line-only pictures.
- Pages are a fixed height; the build fails if any page overflows on A4 or US Letter.

## Wording
- Written for a teacher in a hurry: say what the thing is and what to do with it. No system vocabulary ("generated", "definition", version hashes) outside the details panels.
- Sentence case. No all-caps labels, no decorative arrows, no strings joined with middle dots.
- For children: kind and non-shaming ("Not quite, try again"), never "wrong" or "fail".
- Draft and limits notices are one calm line with a yellow marker. They are always present where they matter and never styled as alarms.

## Accessibility
`approvedTextPairs` are tested against WCAG AA. Tap targets are at least 44px. Focus is always visible. `prefers-reduced-motion` is respected. Skip link. One h1 per page.
