# Website audit (2026-12-09)

Method: full-page screenshots of 13 routes x 3 viewports (1440, 820, 390) in `docs/audit/before/` (39 images), plus code review. I personally reviewed the desktop home, lesson, library and game pages and the mobile home page. I did NOT visually review every tablet and mobile image; treat those as captured, not yet critiqued. Re-shot comparison images are in `docs/audit/after/`.

## Weaknesses, prioritised
| # | Weakness | Severity | Status |
|---|---|---|---|
| 1 | Embedded game frames were too short and clipped the game menu/buttons (home, lesson page) | High (looks broken) | Fixed: taller frames |
| 2 | Library showed 35 near-identical cards; previews cropped from the top at inconsistent ratios so slides/games looked random | High | Fixed: contained "paper on mat" thumbnails; new "By lesson" grouped view (default) |
| 3 | Home hero was a generic 6-icon grid in a beige box; showed no actual product | High | Fixed: composition of real worksheet, slide and game previews |
| 4 | Lesson page downloads: 7 identical rows | Medium | Fixed: grouped Print / Present / Play |
| 5 | Flat ivory/beige everywhere; most sections are the same "heading + paragraph + bordered card" pattern; footers and sections feel template-made | Medium | Open |
| 6 | Illustrations are placeholder-quality programmatic SVG; hero and cards still lean on them | High for "premium" | Open (needs commissioned art) |
| 7 | Lesson page left column has dead space under Reading | Low | Open |
| 8 | Game runtime UI is a quiz-menu look: little character, environment or motion; modes feel alike | High for Play | Open |
| 9 | No tablet-specific layout review done | Medium | Open |
| 10 | Admin page is a bare table | Low until auth exists | Open |
| 11 | No real favicon/OG images; no print-preview of products in the resource page beyond a single image | Low | Open |

Known measurement caveat: the blank home game/free-printable images in the first full-page captures were lazy-loading artifacts of the screenshot method, not site defects (verified by scrolling to them).

## Iteration 3: phone/tablet pass (found by reviewing the 390px and 820px screenshots)
Fixed: header wrapped to two rows on phones (now one row, 57px, no overflow); lesson-demo tabs wrapped ("Assessment" orphaned) and now scroll in one row; library filters took a full screen on phones (now a compact two-column grid); Play page download buttons stacked unevenly (now an even button row, full width on phones); hero buttons full width on phones.
Verified: no horizontal overflow at 390px and 820px on home, library and play; `npm run check` green (183 unit, 34 e2e).
Still open: home sample-game iframe and printable thumbnails look blank in full-page captures (lazy loading, not a defect, but add a visible placeholder); library "All files" view is very long on phones; admin page not redesigned; no real art yet (waiting on ChatGPT images).
Iteration 3b: cards are compact side-by-side rows on phones (resource grids much shorter); game iframe placeholder is ivory not white. Library "By lesson" at 390px is 5.9k px tall (was 18.7k).
