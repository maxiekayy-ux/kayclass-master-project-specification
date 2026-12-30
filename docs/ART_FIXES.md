# Picture fixes (2026-12-30)

A review of all 78 lesson pictures found most are clear and consistent. Five were weak. Status after D-77:

| Word | Lesson | Problem | Fix |
|---|---|---|---|
| cot | U3 L1 | Read as a camp table | Redrawn in code as a folding cot bed with pillow and blanket |
| pin | U2 L4 | A stick with a red dot | Redrawn in code as a safety pin |
| den | U2 L5 | Faint, small mound | Redrawn in code: larger dirt mound, dark entrance, two eyes |
| wing | U5 L3 | White feather on a white page | Same picture, white fills tinted light blue in `scripts/art/process.py` |
| red | U4 L3 (balloon) vs U1 L4 (colour circle) | Same word shown two ways | Not changed. Both are valid pictures of "red"; the lessons use the word, not one fixed picture |

The three code-drawn pictures come from `scripts/art-fix-sheet.ts` (flat 2D, dark-brown outline, flat fills, no gradients or shading). The ElevenLabs workspace was out of credits on 2026-12-30, so nothing was AI-generated for this fix.

To redraw them later: edit `scripts/art-fix-sheet.ts`, run `npx tsx scripts/art-fix-sheet.ts`, then `python3 scripts/art/process.py` (about 4 minutes), then `npm run build:resources` and `npm run check`.
