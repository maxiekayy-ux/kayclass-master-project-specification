# Morning summary, 2026-12-28 (overnight pass)

Nothing was published, sent or paid for. Everything is committed to `main`; the site was only run locally.

## What changed (newest first)
- **Share card + Open Graph tags (D-73).** Shared links now show a proper preview card. When the site is eventually deployed, set `NEXT_PUBLIC_SITE_URL` so the card and sitemap use the real address.
- **Teacher answer keys (D-72).** One page per unit shows the word search (each word located), maze path, scramble sentences and match/missing-letter answers. In each unit zip, linked on /bundles and on every lesson page.
- **Phone header, curriculum colours, contrast (D-71).** The menu no longer sticks over the content on phones; curriculum cards use the same one-colour-per-unit key as everywhere else; text contrast fixed; the placeholder that showed your surname now says "Ms Taylor".
- **Level 3 worksheet spacing, layout lint for the older packs, lesson "Extra practice" links (D-70).** Several older packs had pages cut off by 14-82px; all are now checked and clean.

## State
`npm run check` green (721 unit, 75 e2e). All 27 lessons are still "pilot draft, awaiting educational and rights review" with zero human sign-offs. Nothing is listed on Shopify. No Creative Fabrica asset is used.

## Needs you (not done, on purpose)
1. A real teacher review of the lessons (the only thing that changes their review status).
2. Pricing, payment provider, legal entity, tax and refund policy before anything is sold; the site still says free to print while in pilot.
3. Whether and when to deploy (needs a go-ahead and `NEXT_PUBLIC_SITE_URL`).
4. Shopify listing decisions.

## Ideas I have not started
More lessons beyond 27, a whole-year pacing/print-list page per unit, cut-and-paste worksheets, a second game-worksheet type per lesson.
