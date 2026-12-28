# Database (planned design only; nothing implemented)

Content currently lives in TypeScript files and is published as static output. No database, no user data exists.

Planned when accounts arrive (Postgres): `organisations`, `users` (adults only), `memberships`, `lessons`/`lesson_versions` (immutable, hash-addressed), `resources`, `files`, `editorial_events` (stage, reviewer, timestamp), `entitlements`, `audit_log`. No child records. Row-level security per organisation. This will be finalised in DECISIONS before building.
