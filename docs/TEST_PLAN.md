# Test plan

| Layer | What | Where | Status |
|---|---|---|---|
| Unit | schema/validator (positive + negative), localisation, hashing, catalog search, engine, memory logic, tokens contrast | `packages/**/*.test.ts` | 171 passing |
| Playthrough | every lesson x mode x spelling reaches results | engine.test.ts | passing |
| E2E games | offline Chromium, zero external requests, all modes, retry/reveal, keyboard, teams, timer, reduced motion, mobile | tests/e2e/games.e2e.test.ts | 19 passing |
| E2E site | links, search/URL sync, empty state, downloads exist, sandboxed game runs, 404, admin closed, mobile overflow, skip link | tests/e2e/site.e2e.test.ts | 11 passing |
| Build guards | PDF page counts, self-contained games | build-resources | passing |

Not tested: physical printing, real PowerPoint/Keynote opening, screen readers, Safari/Firefox, tablets, load, teacher usability.
