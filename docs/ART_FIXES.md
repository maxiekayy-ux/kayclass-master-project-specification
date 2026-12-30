# Picture fixes waiting on image credits (2026-12-30)

A review of all 78 lesson pictures (contact sheet of every vocabulary image) found most are clear and consistent. These are the weakest:

| Word | Lesson | Problem |
|---|---|---|
| cot | U3 L1 | Reads as a camp table or stool, not a bed |
| pin | U2 L4 | A stick with a red dot; does not read as a pin |
| wing | U5 L3 | White feather on a white page; low contrast |
| den | U2 L5 | Faint, small mound; hard to read at worksheet size |
| red | U4 L3 (balloon) vs U1 L4 (colour circle) | Same word shown two different ways |

## How to fix (when the ElevenLabs workspace has credits again)
The library is built by `scripts/art/process.py` from 2x2 sheets in `packages/art/assets/src/`, and later sheets override earlier ones (the tin/map redraw used `v2-fix-tin-map-pencil-apple.png`). Add `v2-fix-cot-pin-wing-den.png` with the four pictures in that order, add it to `SHEETS` in `process.py`, run `python3 scripts/art/process.py`, then `npm run build:resources` and `npm run check`. Estimated cost about 240 credits (about 4 cents).

Prompt (recraft-v4.1, 16:9, one image): a 2x2 grid of four separate picture-book vocabulary illustrations on plain white, evenly spaced, no text. Style: hand-inked, slightly wobbly warm dark-brown outlines, flat solid colour fills, no gradients, shading, texture or shadows (flat 2D, classic look; no new styles). Top-left: a small folding camp cot bed from the side with a blue canvas surface. Top-right: one large silver safety pin with a clear coil and pointed end. Bottom-left: one large spread bird wing in strong sky-blue with white and yellow feathers. Bottom-right: a fox den, a brown dirt mound with grass tufts and a dark round entrance with a small orange fox face peeking out.

Check each result for the cast and word meaning before wiring it in; reject any that drift from the existing style.

## Status
Generation attempted 2026-12-30 and refused: the workspace is out of credits. Nothing was generated or changed.
