# Architecture

Modular monolith, npm workspaces, TypeScript strict, ESM.

```
packages/design-tokens  colours, type, spacing, contrast checks
packages/art            13 original SVG illustrations (placeholder quality)
packages/content        Zod schema, skills, curriculum, 5 lessons, validation, hashing, localisation, catalog/search
packages/game-runtime   pure state-machine engine + DOM UI, bundled to one IIFE
packages/render         bank builder, game export, print HTML, slide specs/PPTX, fonts
scripts/                validate-content, build-resources (PDF/PPTX/HTML/catalog), playwright loader
apps/web                Next.js 16 App Router site (static, SSG)
tests/                  unit (vitest) and e2e (Playwright via vitest)
```

## Pipeline
`Lesson (canonical) -> validateAll -> render/* -> build-resources -> public/downloads + generated/catalog.json -> web`

Every output carries `lessonId@version#hash8`. Variants (support/core/challenge, en-GB/en-US, A4/Letter, colour/low-ink, teacher/student) are generated, never authored twice.

## Web
Static pages via `generateStaticParams` with `dynamicParams=false`. Search runs client-side on the catalog (pure functions shared with tests). Games run in iframes with `sandbox="allow-scripts"` only and a strict CSP (`connect-src 'none'`). `/admin` is dev-only (env flag, disabled in production).

## Not built
Auth, database, payments, entitlements, CMS write path, CSP nonces, CDN. See DATABASE.md and ROADMAP.md.
