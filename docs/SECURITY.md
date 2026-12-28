# Security

- No auth, DB, payments or user data exist, so the attack surface is static files.
- Headers (next.config): page CSP, strict game CSP (`connect-src 'none'`), `X-Content-Type-Options`.
- Games: iframe `sandbox="allow-scripts"`, self-contained check at build.
- `/admin`: disabled in production; flag-gated in dev. Must get real auth before use.
- Gaps: CSP uses `unsafe-inline` for Next inline scripts (no nonces yet); no rate limiting or WAF; no dependency scanning in CI.
- `npm audit`: `image-size` finding via pptxgenjs, build-time only (D-04).
