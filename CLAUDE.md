# KayClass: working notes for Claude

KayClass is an original, publisher-led education platform. Slogan: "One curriculum. Every classroom format. Built for real classrooms."

## Read first
`docs/PROJECT_STATUS.md` (what is true now and the exact next task), then `docs/DECISIONS.md`.

## Commands
- `npm install --legacy-peer-deps` (the flag is a recorded deviation, see DECISIONS D-03)
- `npm run validate` content validation gate
- `npm run build:resources` generates PDFs, PPTX, game HTML, previews and the catalog into `apps/web/public` and `apps/web/src/generated`
- `npm run build:web`, `npm run dev`
- `npm run check` = typecheck + lint + unit + e2e. Must be green before any claim of "done".

## Rules
1. One canonical lesson (`packages/content/src/lessons`) feeds every output. Never hand-edit generated files.
2. Never mark content reviewed. Lessons are `automated-validation` with zero human sign-offs until a real person signs off.
3. No child accounts, no tracking, no external requests from games. Games must pass `assertSelfContained`.
4. No fabricated statistics, testimonials, standards alignment or legal claims. Document limits honestly.
5. No live payments. Do not recommend Etsy (the founder's account is banned).
6. Playwright is installed globally; use `scripts/lib/pw.ts`. Do not install another copy.
7. Reversible decisions: decide and log in DECISIONS.md. Ask the founder only about irreversible, financial, legal or sensitive matters.
8. Keep command output short.

## Design skill (third-party)
`.claude/skills/ui-ux-pro-max` (MIT, v2.15.0, from github.com/nextlevelbuilder/ui-ux-pro-max-skill; reviewed before saving). Use its `ux`, `typography` and accessibility searches as a checklist: `python3 .claude/skills/ui-ux-pro-max/scripts/search.py "<query>" --domain ux`. Treat results as suggestions, not rules: KayClass's identity is defined in docs/DESIGN_SYSTEM.md, and its generic style/palette picks (e.g. "Liquid Glass", luxury-fashion fonts) did NOT fit us.
