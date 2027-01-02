# Project status

Updated 2026-12-09 (iteration 2: audit + first premium pass; see docs/AUDIT.md and docs/COMPETITOR_RESEARCH.md). State: **Phase 1 vertical slice complete at draft quality. Not launch-ready.**
Update 2027-01-02 (latest): Cut & Paste Pack added (D-79): a free scissors-and-glue page for every lesson (27 pages) with teacher answer pages, 15 packs on /bundles. `npm run check` green after D-79 (see below). Earlier 2026-12-30: D-76 to D-78 (core worksheet write-the-word task, four weak pictures fixed, phone search placeholder).
Earlier 2026-12-30: write-the-word task on core worksheets (D-76) and four weak pictures fixed: cot, pin, den redrawn in code, wing tinted (D-77, docs/ART_FIXES.md). Earlier 2026-12-28: pricing plan written (docs/PRICING.md, D-74): lots free, cheap paid extras, nothing live. Earlier today: share card, answer keys, phone and curriculum fixes (D-70 to D-73). `npm run check` green (721 unit, 75 e2e).
Earlier 2026-12-28: teacher answer keys for all game worksheets (D-72). `npm run check` green (721 unit, 75 e2e).
Earlier 2026-12-28: phone header, curriculum unit colours and contrast, generic name placeholder (D-71). `npm run check` green (721 unit, 75 e2e).
Earlier 2026-12-28: lesson pages link each lesson's game worksheet and handwriting page; Level 3 worksheet pages spaced; older packs now have a layout lint and no clipped pages (D-70). `npm run check` green (721 unit, 75 e2e).
Earlier 2026-12-28: 14 packs on /bundles including the new Handwriting Practice Pack (D-69); home page shows pack covers; phone overflow fixed. `npm run check` green (721 unit, 75 e2e).
Update 2026-12-28 (later): game worksheets and play packs now cover all seven units (D-68), 13 packs on /bundles, one colour per unit everywhere. `npm run check` green (721 unit, 75 e2e).
Update 2026-12-28 (latest): worksheets and play packs redesigned (D-67): white ink-friendly pages, one colour per unit, scene header, layout linter that must report clean. Home has a Start-here band and unit colour key; /bundles is grouped with a which-pack guide. `npm run check` green (721 unit, 75 e2e).
Earlier 2026-12-17: ten premium packs (the tenth is the Fun & Games Pack, D-66: per-unit printable games for Units 2-5) on /bundles. Per the founder, Canva is no longer used. `scripts/build-worksheets.ts` (HTML to PDF, our own art) makes one game-style worksheet per lesson in six formats (match, word search, board game, maze, scramble, missing letters) for Units 2, 3, 4 and 5, plus per-unit zips and `apps/web/src/generated/game-worksheets.json` for /bundles (D-65). Both Canva-built packs (Units 2 and 3, D-63/D-64) were replaced by in-house ones; the Canva PDFs stay in `assets/canva-worksheets/` unused. Not human-reviewed; Creative Fabrica licence still unverified, no CF asset used. Next: Unit 1 (letter sounds need their own layouts), add more formats (bingo, cut-and-paste, colour-by-word).

## Completed
- Phase 0 audit: the workspace was greenfield. The Jobs/WanderHire code and its launch gates were **not available**; nothing was built for Jobs.
- Content engine: schema, skill graph, validator, hashing, en-GB/en-US localisation.
- Grade 1 English Unit 1 "Sounds in My Classroom": 5 lessons. 35 resources (180 files): worksheets, flashcards, editable PPTX, reading pages, assessments, answer keys, offline games (6 modes).
- Game engine with 13 states, teams, timer, sound, speech, keyboard, reduced motion.
- Next.js site: home, curriculum, unit, lesson, resource library with working search + URL filters, resource pages, play, help, read-only admin (dev only), sitemap, robots.
- 17 project docs (this folder plus CLAUDE.md).

## Tested (all green on 2026-12-08 via `npm run check`)
- Typecheck, ESLint, `next build`.
- Unit: 177 tests (content, catalog, engine, tokens, render).
- E2E: 19 offline game tests (network disabled, zero external requests) + 11 website tests (links, search, downloads exist, sandboxed game plays, 404, admin closed, mobile no-overflow, skip link).
- PDF page counts guarded at build (A4 and Letter).

## Iteration 2 (2026-12-09)
Done: audit screenshots (39) + prioritised weakness list; partial competitor research (secondary sources only); fixed clipped game frames, library thumbnails, generic hero, flat downloads list; library now defaults to By-lesson sets.
Also done: Play experience layer (companions, trail, backdrops, cooperative scoring, badges, mode glyphs) with tests; image brief + art slots.
Not yet started from the expanded brief: new visual identity beyond these fixes, tablet/mobile critique, genuinely different game mechanics per mode, homework + teacher guide + workbook outputs, audio, lesson packs, student research sites, rewriting the lessons to the expanded spec with standards research, secure admin (message was cut off at item 9).

## Not complete
- No human educational, rights or visual review. Every lesson is labelled a pilot draft with 0 sign-offs.
- Illustrations are placeholder-quality programmatic SVG.
- No auth, database, payments, entitlements, authoring UI, CSP nonces.
- Only 1 unit exists; no other grades/subjects; Teach/Studio/Schools/Home/Marketplace/Jobs not built.

## Decisions
See DECISIONS.md (D-01..D-10). Open: free-resource licence wording (D-09).

## Known problems / limitations
- Printing verified by page count only, not on physical printers; Letter vs A4 not visually inspected.
- PPTX not opened in real PowerPoint/Keynote; needs the Andika font installed.
- Low-ink unavailable for colour-dependent Lesson 4.
- Speech depends on device voices.
- Only Chromium tested; no screen-reader, Safari, Firefox or tablet testing.
- No teacher pilot; no effectiveness or audience claims can be made.
- Everything lives in this container's working copy (not under git, no remote). Commit/push is needed to keep it.

## Exact next task
1. Founder: provide the WanderHire repo or launch-gate list, and decide the free-resource licence wording.
2. Run a human educational + rights review of Lessons 1-5 and record sign-offs in the lesson `editorial.signoffs`.
3. Physically print Lesson 1 worksheets on A4 and Letter, and open the PPTX in PowerPoint; log defects.
4. Commission or replace placeholder illustrations.

## Iteration 4 (2026-12-13): redesign
Identity v2 (D-18), AI-made art (D-19), rebuilt printables and slides, new site stylesheet and home page. `npm run check` green: 183 unit, 34 e2e. Not done: game screens still use the v1 layout (colours updated only), admin page not restyled, GitHub push blocked (repo not reachable from the session), no human review of any lesson, unused `@fontsource-variable/fraunces` dependency still listed.
**Exact next task:** restyle the game UI and make one mode properly good; restyle `/admin`; then before/after comparison shots.

## Iteration 5 (2026-12-14): green identity, competitor round 2, game maker, lesson pack
- Founder chose the green look: identity v3 (D-24). All printables, slides, games and the site re-themed; `npm run build:resources` rebuilt with the overflow guard still passing.
- COMPETITOR_RESEARCH.md has a Round 2 (TPT, Twinkl, Teach Starter, Canva for Education, game tools, ESL sites), with the honesty caveats and a ranked build list.
- New `/make` page: teachers type questions, words with clues, sentences or story steps and get a playable single-screen game plus a downloadable offline file (D-25, D-26).
- New lesson pack on every lesson page: one zip sorted into Teach / Print / Answers / Play, with paper, spelling and ink choices (D-27).
- Not done yet (ranked): "make it yours" printable header (class and teacher name), unit scope-and-sequence page, one game mode made properly good, a real teacher review, GitHub push (blocked from this session; needs a session with the repo selected or the zip).

## Iteration 6 (2026-12-14): Unit 2
- Added unit g1.u2 (5 lessons: -ug, -og, -ig, -in with the new word "in", -en), 22 new ElevenLabs pictures, 10 new skills. 70 resources, 380 files. `npm run check`: 318 unit, 44 e2e, green.
- Still true: every lesson is `automated-validation` with zero human sign-offs; art is AI-generated (Figma for Unit 1, ElevenLabs for Unit 2); no push to GitHub possible from this session.
- Next: teacher review of both units; make one game mode genuinely good; "make it yours" printable header; scope-and-sequence page; phone/tablet visual re-check.
- Added "make it yours" name/class stamping to the lesson pack (D-29). Check: 321 unit, 44 e2e green. Known limit: names must use Latin letters for now.
- Games now fit a 720p projector in every mode (D-30, e2e-guarded). 321 unit, 45 e2e green. Still not done: a deeper game-play polish pass (feedback, sound, team turns) and phone/tablet check.
- Added the browser worksheet editor (D-31) and fixed Unit 2 rhyme prompts that gave away the answer. Unit 1 rhyme prompts (l2/l3 style "Listen: cat, hat") have the same flaw and still need fixing.
- Added unit bundle download and preview gallery on unit pages (D-32). Next: seller/publisher path needs a founder decision; picture picker for the worksheet editor; scope-and-sequence page.
- Editor picture picker added (D-33). 326 unit, 47 e2e green. Run `python3 scripts/art/thumbs.py` after any art change.
- Added scope-and-sequence page (/learning/scope), sitemap and help updates, removed unused Fraunces font dependency. 326 unit, 48 e2e green.
- Fixed phone navigation (all five links visible at 360px, e2e-guarded); no sideways overflow on 12 key pages at 390 and 820px.

- Unit 3 added (4 lessons, 14 lessons total, 98 resources). `npm run check` green: all unit tests and 53 e2e passed. No teacher review of any lesson yet.
- Name stamping now supports non-Latin names (D-35). Unit pack and lesson pack text updated.
- Added /templates (5 classroom printables), D-36. Next: sight-word and maths content, teacher accounts decision, deploy preview (needs founder go-ahead).
- Resources 'By lesson' view redesigned: picture strip, bigger previews, open-lesson button (D-38 inline).
- 2026-12-14: Unit 4 added (4 lessons, 18 total, 126 resources). check: 526 unit / 58 e2e green. Public preview not deployable from this environment (site ~460 MB, GitHub blocked); zip export is the alternative. Next: fix weak art (dot, cot, rag), sight-word lessons, curriculum/help page visuals.
- 2026-12-14: replaced weak art (dot, cot, rag) from sheet-fix-dot-cot-rag.png (ElevenLabs). check green (526 unit / 58 e2e).
- 2026-12-14: audit pass D-41 (home, templates, help, resources mobile). check green 526/58.
- 2026-12-14: Unit 5 added (21 lessons, 147 resources); Curriculum page redesigned. check green 601 unit / 61 e2e. Next: sight-word lesson template.
- 2026-12-14: My collection (/saved) + type chips on Resources. check green 601 unit / 63 e2e.
- 2026-12-14: Bundles page + lesson page upgrades (D-44). check green 601 unit / 65 e2e.

## Iteration 7 (2026-12-15): palette v4, new templates, Unit 7, business plan
- Site and all downloads moved from green to the v4 "Playground" palette (D-51, D-53). Home page rebuilt with alternating coloured bands, unit carousel, tips band (D-49).
- Nine classroom templates (D-50). "Edit before printing" is linked from worksheet pages, quick look and home demo (D-52).
- Unit 7 "More Star Words": 4 sight-word lessons (D-54). Now 27 lessons, 7 units, 189 resources, 1,060 files. `npm run check`: 721 unit, 74 e2e, green.
- Business plan: docs/EMPIRE_PLAN.md (arithmetic and assumptions only).
- Unit 1 art compared with Units 2-6: same flat outlined style, small differences only; not regenerated (credits better spent elsewhere).
- Still true: zero human review of any lesson; nothing published or pushed; payments not built.
**Exact next task:** make the editor's preview match the premium PDF header; extend editing to quick checks and reading pages; Unit 8 (founder to choose focus); teacher review of Units 1-2 (founder).
