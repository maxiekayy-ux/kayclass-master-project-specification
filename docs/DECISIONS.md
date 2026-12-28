# Decision log

| ID | Decision | Why | Reversible |
|---|---|---|---|
| D-01 | npm workspaces modular monolith, TypeScript, Next.js 16 | One team, shared types, simple deploy | Yes |
| D-02 | Fraunces + Andika (SIL OFL), embedded | Offline and print safe, legal | Yes |
| D-03 | `npm install --legacy-peer-deps` | npm arborist error with the dependency tree | Yes, revisit |
| D-04 | Accept `image-size` advisory via pptxgenjs | Build-time only, no runtime exposure | Yes |
| D-05 | Lessons labelled "Pilot draft: awaiting educational and rights review" | Honesty; AI-assisted, no human sign-off | n/a |
| D-06 | Low-ink skipped for colour-dependent lessons | Colour is the learning target | Yes |
| D-07 | `/admin` gated by env flag, off in production | No auth yet | Yes |
| D-08 | Games sandboxed with `allow-scripts` only; strict game CSP | Child safety, no network | Yes |
| D-09 | Free licence wording pending | Legal matter, founder decision | Open |
| D-10 | Art is programmatic placeholder | Fast, original, replaceable | Yes |
| D-11 | Library defaults to a "By lesson" grouped view | Reduces overload; reflects one-lesson-many-outputs model | Yes |
| D-12 | Hero shows real product previews with hard offset shadows instead of icons | Shows the product, avoids generic look | Yes |
| D-13 | Interface art comes via slots in `apps/web/public/art` (checked by `npm run art:check`); missing art falls back gracefully | Lets the founder supply ChatGPT images later without code changes | Yes |
| D-14 | Art blends onto the page with `mix-blend-mode: multiply` | Near-ivory backgrounds disappear, no cut-outs needed | Yes |
| D-15 | Play layer adds companions, scenes, trail, cooperative mode and badges, all procedural SVG/CSS | Distinct identity and engagement without external files; offline-safe | Yes |
| D-16 | Badges are computed per round, never stored | Privacy by design: no profiles, no tracking | Yes |
| D-17 | Saved the ui-ux-pro-max skill in `.claude/skills/` and use it for UX/accessibility checks only, not for visual identity | Its aesthetic recommendations were generic for our brand; its UX rules are useful | Yes |
| D-18 | Identity v2: white paper, navy ink, cobalt, sun yellow; Bricolage Grotesque headings; pills and tinted panels | Founder feedback that v1 looked cheap; cream + serif + terracotta read as a generic AI default | Yes |
| D-19 | Vocabulary pictures and characters are AI-generated (Figma AI) and processed by `scripts/art/process.py`; supersedes D-10 and D-14 | The hand-coded SVG art was the main reason materials looked amateur; rights caveats recorded in CONTENT_RIGHTS.md | Yes (art can be replaced file by file) |
| D-20 | Printable pages are fixed height and the build measures overflow directly | Lets pages end with a footer strip; page count alone cannot detect overflow on a fixed-height page | Yes |
| D-21 | Level 1 worksheet drops the matching task when the page already has more than four tasks | Keeps Level 1 to one uncrowded page on US Letter | Yes |
| D-22 | Site copy speaks to teachers; version stamps and provenance live only in the details panels; draft notices are one calm line | Founder feedback; honesty is kept, alarm styling is removed | Yes |
| D-23 | Game backdrops are flat colour fields with a dot pattern, not drawn scenery; answer buttons are solid colour with a 3D edge | Hand-drawn hills collided with controls and looked amateur; bold buttons read well on a projector | Yes |
| D-24 | Identity v3: green is the primary colour (deep green ink #0F2E22, green #1B6B43); the old leaf accent becomes sky blue so game answer tiles stay four clearly different colours | Founder chose the green look over the blue one. Token NAMES are unchanged, so every output re-themed from `tokens.ts` plus a hex sweep | Yes |
| D-25 | The game maker runs entirely in the browser: pure `makeBank()` in `@kayclass/game-runtime/maker`, plus a template game file the build publishes at `/game-runtime/template.html` | Answers Wordwall/Baamboozle-style "make your own" without accounts, uploads or a server; reuses the same engine and offline export | Yes |
| D-26 | Teacher-made games always carry a label saying KayClass has not reviewed them, and their stamp is `teacher-made` | Honesty rule: no content passes as reviewed unless a person signed it off | Yes |
| D-27 | The lesson pack zip is built in the teacher's browser (jszip, loaded on click) from the existing files, not pre-built | Avoids doubling storage (30 MB of PDFs per lesson); paper, spelling and ink choices are applied at download | Yes |
| D-28 | Unit 2 "Sounds at Home and on the Farm" (g1.u2, five lessons, free) is built by one shared factory (`packages/content/src/lessons/u2.ts`) so the five lessons keep identical structure; words and sentences stay authored per lesson. Fog was dropped (no outline, unreadable in low-ink) in favour of cog; the L5 family is -en not -ed so no lesson depends on colour. Lesson numbers shown to users are positions within the unit; `sequence` stays global because validation orders skills by it. | Reversible; ElevenLabs art is the first non-Figma art and is logged in CONTENT_RIGHTS.md. |
| D-29 | "Make it yours": teacher and class name are stamped onto the PDFs in the lesson pack, in the teacher's browser (pdf-lib, `apps/web/src/lib/stamp.ts`), in the top margin only; nothing is sent anywhere or stored. Built-in PDF font = Western European letters only, so other scripts are dropped and the page says so. | Reversible; embedding a Unicode font would lift the limit. |
| D-30 | Class games are tuned for a 1280x720 projector: on short screens (height up to 820px) the prompt, picture, tiles and memory cards shrink so a whole round fits without scrolling; an e2e test enforces it for all five modes. | Reversible. |
| D-31 | Worksheet editor (`/edit/<lesson>`): runs fully in the browser from the lesson's own practice items (`apps/web/src/lib/worksheet.ts`), edits wording, order, visibility, adds teacher-written questions, teacher copy with answers, A4/Letter, low-ink, print or save as PDF through the browser; autosaves to localStorage only. The KayClass stamp and review label on the sheet cannot be edited away. Uses the print dialog, not a generated PDF. | Reversible. Limits: cannot change pictures or add picture questions yet. |
| D-32 | Unit pack: one zip per unit built in the browser (`UnitPack.tsx`), a folder per lesson, same options as the lesson pack (paper, ink, name stamp), plus worksheet previews on the unit page. | Reversible. ~50 MB for Unit 2 because of slides and games; a lighter option (print only) is a possible follow-up. |
| D-33 | Worksheet editor picture picker: teachers add "Point to the ___" picture questions from the whole art library (`scripts/art/thumbs.py` writes 160px thumbnails to `apps/web/public/art/lib`); first tapped picture is the right answer, 2 to 4 pictures. Swapping pictures inside existing questions is not built. | Reversible. |

## D-34 Unit 3 "Sounds Around Town" (2026-12-14)
Four lessons (-ot, -et, -un, -ag) built with the shared `make()` factory (unit 3, global sequence 10+n). 14 new pictures from ElevenLabs (see CONTENT_RIGHTS.md). Still `automated-validation`, zero human sign-offs. Reversible.

## D-35 Names in any script on PDFs (2026-12-14)
Names with characters outside the built-in PDF font are drawn in the browser on a canvas using the device's own fonts and embedded as an image, so no font file is bundled. Latin names still use real PDF text. Verified with a Chinese name in Chromium; on a device with no font for that script the name may show as boxes, which the pack page warns about. Reversible.

## D-36 Classroom templates (2026-12-14)
New /templates section: certificate, name tags, reward chart, classroom labels (auto-adds a KayClass picture when the word matches), letter home. Browser-only editing, saved in localStorage per template, print or save as PDF via the print dialog, colour and paper choice. Aim: the everyday classroom-admin printables teachers look for next to lesson material. Reversible.

## D-37 Illustrated templates (2026-12-14)
The founder judged the first plain templates cheap. Certificates now have four illustrated designs (choose in the panel, quick award titles, signature and date lines, optional picture), printed full-bleed. Name tags, labels, reward chart and letter home use illustrated frames, a banner and prize stickers. Audit fixes: breadcrumb now shows the lesson's place in its unit (was the global number); Resources intro mentions all three units. Reversible.

## D-38 Resources page (2026-12-14)
Lesson sets now lead with the four key pictures, show file count and length, and use larger preview tiles. Reversible.

## D-39 Lesson page hero (2026-12-14)
Lesson pages open with a green hero: title, key-word pictures, worksheet preview and three main actions (download everything, teach, play). Reversible.

## D-40: Unit 4 "Playtime Sounds" (2026-12-14)
Four more word-family lessons (-ock, -op, -ed, -ap) on the shared `make()` factory (`lessons/u4.ts`), global sequence 15-18 (`BASE[4]=14`). Skills family-ock/op/ed/ap added. Still `automated-validation`, no human review. Art: 15 new pictures from four ElevenLabs sheets (style matches Units 2-3, differs from Unit 1's Figma art). Totals: 18 lessons, 126 resources.

## D-41: Site audit pass (2026-12-14)
Home: added "What do you need for Monday?" finder (search + type tiles), all four units as cards, template showcase; game preview shorter. Templates: gallery with real previews (`public/templates/thumb-*.webp`, screenshots of the live makers). Help: removed outdated claims (five-lesson unit pack, Latin-only names). Resources on phones: previews scroll sideways (page 41,800px to 11,800px). Game maker tabs wrap. Preview images lazy-load, so full-page screenshots show blanks until scrolled.

## D-42: Unit 5 "Silly Sentences" and Curriculum page (2026-12-14)
Three more word-family lessons (-ill, -ack, -ing) on `make()`; 21 lessons, 147 resources. Art: 12 new ElevenLabs pictures. Curriculum page now shows picture strips, big idea and lesson links per unit. Sight-word lessons still need a separate lesson template (words like "the/is/see" have no pictures), so they are not built yet.

## D-43: "My collection" and type chips (2026-12-14)
Resources: one-click type chips with counts; a Save button on every file tile. /saved lists saved files and builds one zip on the device (A4, colour, British where a choice exists). Stored in localStorage only (`kc-saved`); no accounts. Nav shows a count badge.

## D-44: Bundles and lesson page upgrades (2026-12-14)
/bundles: five unit bundles and four "one kind, every lesson" bundles, built as one zip on the device from the default file (A4, colour, British); can also be saved to My collection. Shared helper `lib/zipper.ts`. Lesson page: jump links, a Before you teach checklist (gather, print with page counts, save the lesson), a coloured lesson-plan timeline and previous/next lesson cards. Bundle zips are 9 to 50 MB.

## D-45 Resources quick look and sort (2026-12-14)
Resources tiles get a "Quick look" button that opens a native `<dialog>` with a large preview, description, minutes, pages and an "Open and download" link; Escape or backdrop closes it. A "Sort by" menu (lesson order, quickest first, A to Z) works client-side. Bundle zip file names now read `U2 L3 The Wig Is on the Pig/Worksheet.pdf` (folders) or `U2 L3 … - Worksheet.pdf`. No new art or claims.

## D-46 Unit 6 "Sight Word Stars" (2026-12-15)
Two lessons (L1 I Have a Pet, L2 I Can See My Bag) teach sight words (I, have, can, see, my, a) through a new `makeSight` template in `lessons/u6.ts`: no phonics block, nouns taken from existing library art (no new pictures generated). New skills `grammar.i-have-a`, `grammar.i-can-see-my`. Lessons stay `automated-validation` with zero sign-offs. Counts now 23 lessons, 161 resources, 6 unit bundles.

## D-47 Premium bundle collections (2026-12-15)
Bundles page now has: two featured collections (Print and Go: worksheets, answer keys, quick checks, flashcards, reading pages; The Projector Pack: slides and games), five phonics packs by vowel sound (grouped from each lesson's vowel phonics pattern), six unit bundles, and seven one-kind bundles (added slides, answer keys, reading pages). Cards show a badge and a "what is inside" count per file type. Still free and built on-device; no new claims. A single all-in-one zip was left out because it would be roughly 300 MB in the browser.

## D-48 Futuristic home hero and command bar (2026-12-15)
Home hero is now an aurora-lit glass panel with a "Build it" box: plain-words query is matched on the device against our own lesson titles, words and descriptions (`lib/lessonSearch.ts`) and the six matching files appear as animated cards. This is text matching, not generative AI, and is labelled as such ("Matching runs on your device"). A site-wide command bar (press `/` or Ctrl/Cmd+K, or the header Search button) searches lessons and pages with keyboard navigation. Motion respects reduced-motion. A real AI assistant that writes new lessons would need a server and key and is deferred.

## D-49 Home page rhythm: dark/light bands, unit carousel, tips
Home now alternates dark-forest and light bands. Units are a horizontal scroll-snap carousel of coloured cards instead of six stacked boxes. A "Tips from the lesson plans" band shows the fox with a rotating tip taken from authored `teacher.misconceptions` (labelled as lesson-plan tips, not testimonials). Screen-only CSS; print unaffected.

## D-50 Four more classroom templates
Class jobs chart, class rules poster, weekly timetable and birthday chart added to the template maker (same editable-in-browser, print/save-as-PDF, nothing-uploaded model). No names or dates are collected beyond what the teacher types locally. 9 templates total; thumbs rendered from the live maker.

## D-51 Site palette v4 "Playground" (supersedes green-everywhere for the website)
Founder feedback: green everywhere felt samey and generic. The website now uses deep indigo ink, a violet primary, and one colour per kind of resource (worksheet coral, slides violet, game blue, flashcards sun, assessment mint, reading pink, answer key teal). Each page has its own accent (curriculum teal, resources violet-to-pink, bundles indigo and gold, templates pink, play sunny blue). Home bands alternate: indigo aurora hero, pastel format tiles, lilac demo, white tools with hard shadows, cream unit carousel, sunny tips, blue-violet arcade, pink templates. The logo mark is a multi-colour dot. Printables, slides and games keep identity v3 (green) for now; changing them is a separate decision because it re-themes every generated file.

## D-52 Make the worksheet editor easy to find
The browser worksheet editor (/edit/<lesson>) already existed but was only linked from lesson pages. "Edit before printing" now also appears on worksheet resource pages, in the resource quick look, and in the home lesson demo.

## D-53 Printables, slides and games moved to the v4 palette
Founder asked for the whole product to stop feeling green. Token values changed (same names): forest* now indigo/violet, ivory* warm paper. All 900 files rebuilt; overflow guard and 641 unit tests pass. Supersedes the "downloads stay green" note in D-51. Also added docs/EMPIRE_PLAN.md (business plan; arithmetic and assumptions only, no forecasts).

## D-54 Unit 7 "More Star Words"
Four more sight-word lessons (I like my ___, We have a ___, Look at the ___, He has a ___) using existing library pictures, with four new skills. `makeSight` now takes unit/base so further sight-word units reuse it. 27 lessons, 189 resources, 1,060 files, 7 units. Still `automated-validation`, zero sign-offs.

## D-55 Teacher Planner Pack (premium)
`scripts/build-premium.ts` (run as `npm run build:premium`, after build:resources, wired into `npm run build`) generates four A4 PDFs and a zip into `apps/web/public/premium`: a 10-page Grade 1 planner (cover, how to use, year at a glance, one designed page per unit), a class tracker per unit, a letter home per unit, and four certificates. All text comes from the curriculum data; nothing claims outcomes. Free for now (no payments exist); featured first on /bundles. It is the natural first thing to put behind a paid plan later (founder decision).

## D-56 Classroom Setup Pack (premium)
Second premium pack from `build:premium`: welcome sign, rules poster (filled and blank), jobs chart, birthday chart, timetable, 16 name tags, 16 picture labels and a 74-word wall built from every lesson's vocabulary (colour-coded by unit, grows automatically as units are added). Four PDFs + zip. Bundles page renders premium packs from one `PACKS` list.

## D-57 Phonics & Home Reading Pack (third premium pack)
Built in `scripts/build-premium.ts` from lesson data only: a sound wall (how-to page, 8 letter sound cards with the mouth tip from each phonics pattern, 18 word family houses), 17 star word cards plus 7 blanks and 4 bingo boards (fixed seed, so every print matches), a take-home reader with one page per lesson (sentences, pictures, star words dotted, a "Draw something" box, a read-it-three-times row, grown-up signature) and a reading log plus star word chart. Vowels keep one colour each across the pack. Also fixed the Unit 6–7 reading title at source: `makeSight` now uses the lesson title, not "Sight word story", so every format shows the real story name. The premium pack cards on /bundles now set dark text explicitly; they sat outside `.bundlegrid` and picked up the pale section text.

## D-58 Assessment Pack (fourth premium pack)
Per unit, from lesson data only: a two-page check (listen and circle, read and match, missing vowel, read and tick, word order; 18 marks), an answer key with the Part 1 read-aloud script, a class record sheet, a one-to-one speaking check whose criteria come from each lesson's `teacher.assessmentCriteria`, and an "I can" self-assessment page from the objectives' `studentText`. Questions use a fixed seed per unit, so a reprint always matches its key. The how-to page says plainly that these are a planning snapshot, not a standardised test, and are unreviewed; no standards alignment is claimed.

## D-59 Fresh art for the premium packs
The founder asked for new, cleaner images for the premium packs instead of reusing the lesson pictures everywhere (lesson word pictures are still reused). Six images were generated on ElevenLabs (gpt-image-2.5-sunburst, one take each, 190 credits each, about 1,140 credits in total), all text-free, in one style with the same fox: five scene heroes (planner, classroom setup, reading, assessment, celebration) and a 2×2 sticker sheet (rainbow, books, pencils, star). Sources are in `packages/art/assets/premium/`; `scripts/art/premium.py` turns them into JPEG heroes and transparent stickers in `apps/web/public/premium/art/`. They are used on the planner cover, welcome poster, take-home reader cover, the assessment how-to page, a new fifth certificate ("Class Celebration Award"), and as stickers on chart, rules, log and self-assessment pages. Each pack now has a designed cover (hero, title, contents) rendered by `build-premium.ts` instead of a screenshot of its first page.

## D-60 Reversed D-59: no AI-looking art
The founder rejected the glossy, soft-gradient generated scenes and stickers from D-59: "I do not want any AI looking videos, pictures... 2D, nice, premium, but like back in the day." All six images and `scripts/art/premium.py` were deleted. Packs now use only the existing flat 2D library (bold outlines, solid colours): the four characters, the lesson objects and the template stickers, arranged by `scene()` in `build-premium.ts` on flat polka-dot colour panels with a hard, unblurred shadow. No gradients, gloss or painterly lighting. Rule for all future art: flat 2D classic clip-art, and a small sample for the founder's OK before regenerating anything in bulk.

## D-61 Library v2: prettier, hand-inked characters and pictures
The founder asked for prettier characters, saw three style samples (clean clip-art, mid-century storybook, hand-inked) and chose "the more detailed ones" (hand-inked). The four characters and all 75 word pictures were redrawn in that style: slightly wobbly warm dark-brown ink lines, flat solid colour fills, no texture, gradients or shading, early-2000s picture-book sticker feel. Same cast and same word meanings as v1, so no lesson data changed. 21 images on ElevenLabs recraft-v4.1 (19 four-picture sheets, one cast lineup, one re-draw for tin and map), about 5,100 credits (about $0.93). `scripts/art/process.py` now reads `assets/src/v2-*.png`; the cast is cut by shape from a single row; bits of a neighbouring picture at a quarter's edge are dropped; recoloured greens are calmer. The v1 sheets are kept in `assets/src/_v1` (swap SHEETS back to restore). A spare pencil, apple and star were cut but not used. Some objects have small faces (kawaii clip-art); easy to redraw without faces if the founder prefers. Template stickers and certificate backgrounds are still v1 and do not yet match.

Follow-ups to D-61: the drawn "ten" had 8 dots, so `ten_dots()` in process.py rebuilds it with exactly 10. `recolour` now centres on each picture's own hue (the v2 fan is teal, so fan-yellow stayed green). Reward stickers (star, trophy, medal, rainbow) and the name-tag frame are now v2, cut from `src/templates/v2-rewards.png` and `v2-tag.png` by the new `scripts/art/templates.py`. Certificates and the banner are still v1. The trophy's handle holes stay white rather than see-through.

## D-62 Canva connected, but its design generator is out of credits; Rewards & Celebrations Pack built in-house
The founder asked to build materials in Canva and put them in the store. The 15 v2 cut-outs (4 characters, 4 stickers, pencil, apple, books, clock, backpack, sun, balloon) are uploaded to her Canva library. Both `create-design` jobs (a jobs chart and brag tags, using brand kit kAFSraMhQvs) failed with "Not enough AI credits". Topping up Canva credits is a financial decision for the founder.

Instead, a fifth premium pack was built with the same art in `scripts/build-premium.ts`: brag tags × 24, reward coupons × 16 plus 8 blank, bookmarks × 10, and reward charts (star chart, sticker week, class reward jar). It has 4 PDFs, a zip (about 6 MB) and `rewards-cover.jpg`, and is listed on /bundles. The e2e test now expects 5 packs and 25 links. Nothing is listed on Shopify: the connector needs the founder to sign in again, and listing or pricing is her call.

## D-63 Unit 2 Premium Worksheets: hand-built in Canva, exported as PDF, sixth premium pack
The founder called the first worksheet design ugly and not premium, and asked for worksheets built directly in Canva without AI credits. Canva's AI generator stays out of credits (D-62), so the pages were assembled by hand through the Canva editing tools using our own uploaded v2 pictures plus free shapes and fonts (Fredoka, Nunito). Layout: double-framed page, navy header band, three numbered sections (look, say and trace with ghost trace words; circle the words that end in the family; read and copy a sentence on handwriting lanes), a star to colour. Five lessons are done: Unit 2 -ug, -og, -ig, -in, -en. The Canva designs are the editable masters; the exported A4 PDFs are kept in `assets/canva-worksheets/` and `build-premium.ts` copies and zips them into `apps/web/public/premium/`.

Listed on /bundles as the sixth pack (5 PDFs plus a zip, under 1 MB, with `worksheets-cover.jpg`). The e2e test expects 6 packs and 31 links. Licence handling: only our own art and Canva free elements are used, delivered as flattened PDFs. No Creative Fabrica asset is used until its licence is confirmed. If a Canva Pro element is ever added, the PDF must not be sold or shared. The worksheets are not yet reviewed by a person. Nothing is listed on Shopify.

## D-64: Unit 3 Premium Worksheets, one activity type per page (2026-12-17)
The founder said the Unit 2 pages all looked the same and asked for fun, original worksheets instead of one template. Unit 3 therefore uses four different formats, built by hand in Canva with our own pictures, characters and free fonts: -ot (the framed read-and-trace layout), -et "Match the Pets" (draw-a-line matching plus missing letter), -un "Sun Fun Word Search" (7x6 grid with four hidden words, a word bank and fill-in sentences), -ag "Roll and Read Race" (a 12-stone board game plus a write-the-word row). Each has its own colour palette and mascot. The word-search grid was checked by hand: SUN, FUN and BUN run across and RUN runs down column 7.

Exported A4 PDFs are in `assets/canva-worksheets/` (named `KayClass-Unit3-*`). `build-premium.ts` now builds one pack per unit from the filename prefix. Listed as the seventh pack on /bundles with `worksheets3-cover.jpg`. The e2e test expects 7 packs and 36 links. Same licence handling as D-63. Not reviewed by a person. Nothing is listed on Shopify. Next: Units 4 and 5 in varied formats; consider remaking the Unit 2 pages the same way.

## D-65: In-house game worksheets replace Canva (2026-12-17)
The founder asked to stop using Canva (slow, and every step hit a permission prompt) and to make our own worksheets. `scripts/build-worksheets.ts` now renders one A4 page per lesson from the canonical lesson data and the KayClass art library (flat 2D, no new generated art), in six formats chosen by lesson order: matching lines, word search, roll-and-read board game, maze, sentence scramble, missing letters. Output: `KayClass-Game-U{unit}-L{n}-...pdf` plus a per-unit zip in `apps/web/public/premium`, and a manifest in `apps/web/src/generated` that /bundles reads. Three packs (Units 2, 4, 5) are listed; the old Canva-built Unit 2 pack was removed because the founder disliked it. The Unit 3 Canva pack (D-64) stays until Unit 3 is rebuilt in-house. Limits: automated validation only, no human review; no standards-alignment claims.

Update to D-65 (2026-12-17): Unit 3 was also rebuilt in-house and now replaces the Canva Unit 3 pack. `build-premium.ts` no longer copies Canva PDFs. Four packs now: Units 2, 3, 4, 5.

## D-66: The Fun & Games Pack (2026-12-17)
The founder asked for more fun things, games and searches, and to set new pictures aside for now. `scripts/build-worksheets.ts` (no argument, or `fun`) now also builds one 7-page Play Pack PDF per unit (Units 2-5) from the unit's own words and sentences: bingo (4 boards), bingo call cards, word dominoes, roll-two-dice grid, colour-by-word mystery picture (code-drawn pixel shape), cut-out spinner, cut-and-build sentences. Only text, shapes and existing mascots, no new pictures. Listed as the tenth pack on /bundles with a zip; manifest in `apps/web/src/generated/play-packs.json`. Not human-reviewed.

## D-67: "Premium print" worksheet redesign, layout linter, Start-here home (2026-12-28)
Founder feedback: the worksheets looked like a free-worksheet site, stars and sentences overlapped, and the site gave no clear place to start or meaning for its colours. Changes: (1) worksheets and play pages are now white and ink-friendly, with navy ink and ONE accent colour per unit (Unit 2 red, 3 blue, 4 teal, 5 pink), the same colours as the site's unit chips and pack covers; a flat 2D scene header (cast and lesson pictures, same style as the pack covers); name/date line; a footer with a star row that cannot collide with content. (2) `scripts/build-worksheets.ts` now lints every rendered page in the browser (overlap, off-page, runs into header/footer, text too tight in its box, heading hitting its hint) and prints `layout lint: clean` or lists issues; zero issues is the bar. (3) Word searches are centred and checked so each target word appears exactly once. (4) Home page gains a "Start here" band (three steps, who it is for, what you get, what it costs) and a unit colour key; /bundles groups packs (classroom, per-unit worksheets, games) and adds a "Which pack do I want?" guide. Pricing stays a founder decision; copy says free while in pilot. Not human-reviewed.

## D-68: Game worksheets and play packs for Units 1, 6 and 7 (2026-12-28)
`scripts/build-worksheets.ts` now covers all seven units (11 new worksheets: Unit 1 has 5, Unit 6 has 2, Unit 7 has 4, plus a Play Pack for each of the three). These lessons do not share one word family, so a family is used only when a lesson's four words really share a suffix of two or more letters; otherwise headings say "today's words", the missing-letters game blanks the first sound, mazes list the target words, and colour-by-word groups by short vowel. Colour words (red, blue, green, yellow) use the library's colour circles. Tiles keep a capital for "I", names and the first word, and show the full stop. Unit colours are now one set everywhere: 1 purple, 2 red, 3 blue, 4 teal, 5 pink, 6 amber, 7 green (this changed the Unit 2, 3 and 5 pack covers and Unit 7 in the planner; the home-page key matches). /bundles now lists 13 packs (7 unit worksheet packs, 5 classroom packs, the Fun & Games Pack). Limits: Unit 6 has only eight words, so its four bingo boards use the same words in different places. Not human-reviewed.

## D-69: Handwriting Practice Pack, home pack showcase, bundles navigation (2026-12-28)
Added a Handwriting Practice Pack (`build-worksheets.ts`, one PDF per unit, one page per lesson: trace each of the four words, write it again, then trace and write the lesson sentence on top / dashed middle / base guide lines) as the 14th pack, with its own cover. The home page gains a "Printable packs" band of eight covers and each unit card links to that unit's game worksheets; /bundles gains jump links and a plainer intro ("free to download and print for your own classroom"). Fixed a 20px sideways overflow on phones (category tiles now two across). Covers are portrait, so the showcase uses portrait thumbnails.

## D-70: Lesson-page practice links, challenge-page spacing, layout lint for the older packs (2026-12-28)
(1) Each lesson page now has an "Extra practice" download group: that lesson's game worksheet and its handwriting page (opens the unit handwriting PDF at the right page). (2) Level 3 core worksheets ended with a third of the page blank when the page held only sentence-building tasks; `.qs.spread` in `packages/render/src/print.ts` now spaces those tasks across the page (an earlier attempt to add a writing block overflowed US Letter and was reverted). (3) `scripts/build-premium.ts` had no layout checking and silently clipped content: the planner, reading log, take-home reader, unit checks, speaking checks and reward charts all had pages cut off by 14-82px. `pdf()` now scales an overflowing page down just enough to fit, adds air above the footer, and prints a lint (clipped content, content touching the footer, text running off the page); it reports zero issues across all older packs. (4) Fixed a regression where the bundles jump-link class `.jump` collided with the lesson-page tab row; renamed `.bjump`. Reversible; no content claims changed.

## D-71: Phone header, curriculum page unit colours, generic placeholder (2026-12-28)
(1) On phones (<=760px) the two-row menu is no longer sticky: pinned, it covered about a fifth of the screen; "Quick look" buttons are larger touch targets. (2) The curriculum page cycled six pastel colours over seven units (Unit 7 repeated Unit 1) and used a teal that failed contrast (3.4-4.0:1). Cards now take their unit colour (same key as the home page, worksheets and covers) with dark eyebrow text and navy buttons; the automated contrast scan of home, bundles, lesson, resources, play, templates and curriculum is clean. Unit length now reads "1 week" not "1 weeks". (3) The Teacher-name placeholder showed the founder's real surname on public pages; it is now "Ms Taylor". Reversible.

## D-72: Teacher answer keys for the game worksheets (2026-12-28)
The word searches, mazes, scrambles and missing-letter pages had no answers, so a teacher could not check them quickly. Each worksheet format in `scripts/build-worksheets.ts` now records its solution while it is built (the exact word-search grid with each word's row and column, the maze with its path, the scramble sentences, the match and missing-letter words), and one answer-key page per unit is written to `KayClass-Game-Worksheets-Answer-Key-Unit-N.pdf`, added to each unit zip, listed in `game-answer-keys.json`, linked from /bundles (82 pack links now) and from each lesson page's Extra practice group. Play packs and handwriting pages have no single right answer, so they get no key. Layout lint clean. Reversible.

## D-73: Share card and Open Graph tags (2026-12-28)
Shared links had no preview card. `scripts/build-premium.ts` now also writes `/premium/og.jpg` (1200x630, built from three existing pack covers, flat colours and hard shadows, no new art) and the root layout sets Open Graph and Twitter tags that use it; each page keeps its own title and description in the card. The card image URL uses `NEXT_PUBLIC_SITE_URL`, so that variable must be set when the site is eventually deployed (it defaults to localhost, as the sitemap does). Nothing deployed. Reversible.

## D-74: Free tier and launch prices (2026-12-28)
The founder asked for a lot of free content, low prices and left the call to me. Proposed in `docs/PRICING.md`: all 27 lessons, templates, games and the whole of Unit 1 stay free; paid extras are $3 per Unit Pack (Units 2-7), $4 Planner, $4 Phonics & Home Reading, $5 Assessment, and a $19 Complete Grade 1 Bundle. Documentation only: no payments, no gating, no site price display, nothing listed. The site keeps saying "free to print for your own classroom while KayClass is in pilot". Prices are unmeasured proposals. Review status is unchanged: the founder's informal view that the lessons are fine is not a recorded educational or rights sign-off. Reversible.

