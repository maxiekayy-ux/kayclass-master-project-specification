# Game engine

`packages/game-runtime`. A pure reducer (`engine.ts`) plus a DOM layer (`ui.ts`).

**13 states:** loading, welcome, instructions, settings, ready, question, submitted, feedback, progress, roundComplete, results, replay, exit.
**Modes:** quiz, vocab-match, phonics, sentence-builder, memory, story-sequence.
**Scoring:** 10 first try, 5 second try, 0 if revealed/timed out; never negative. Teams 1-4 rotate. Optional timer, sound (WebAudio), speech (device voice).
**Offline export:** `exportGameHtml` builds one HTML file (runtime, base64 fonts, inline SVG, JSON bank). `assertSelfContained` rejects any external reference or network API.
**Sandbox note:** the UI must not rely on form submission or programmatic focus before user activation (both fail in a sandboxed iframe; found and fixed during web e2e).
Tests: engine unit tests (every lesson x mode x spelling) and 19 offline Chromium tests with the network disabled.

## Play experience layer (iteration 2)
- **Companions:** four original characters (Pepper, Moss, Juniper, Biscuit), one per team, each with 4 moods (happy, cheer, think, oops). They ride the progress trail, react to answers (hop on correct, a gentle tilt on "try again", never a sad face), and appear on team chips and results. `companion(team, mood)` in `companions.ts`; placeholder-quality SVG until the commissioned art in IMAGE_BRIEF.md replaces it (same API).
- **Trail progress:** the progress bar is a path with the current team's companion riding the leading edge (still `role=progressbar`).
- **Backdrops:** garden, library, seaside, chosen by the teacher; inline SVG data URIs, so fully offline.
- **Cooperative play:** "Teams play: Together" shows one class total instead of per-team scores (`Settings.coop`).
- **Badges:** Bullseye (3+ right first time), On a roll (3 in a row), Brave try (right on a second try), Teamwork (every team scored), Finisher (always). Computed from the round only; nothing is stored or tracked. A weak round still earns Finisher.
- **Mode glyphs:** each of the 6 modes has its own icon on the welcome screen.
- **Accessibility:** companions/scenes are `aria-hidden` and decorative; reduced-motion disables hop/tilt/transition; correctness is still conveyed by text and icon, not by character expression alone.
- **Known gap:** the six modes still share the same answer mechanics under different surfaces. Genuinely different mechanics (e.g. collect-and-build adventure, timed relay) are not built yet.
