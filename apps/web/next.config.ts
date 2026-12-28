import type { NextConfig } from "next";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../../", import.meta.url));

// Pages: self-hosted everything. 'unsafe-inline' scripts are required by Next's inline hydration data until nonce-based CSP is added (tracked in SECURITY.md).
const pageCsp = ["default-src 'self'", "script-src 'self' 'unsafe-inline'", "style-src 'self' 'unsafe-inline'", "img-src 'self' data:", "font-src 'self' data:", "frame-src 'self'", "connect-src 'self'", "object-src 'none'", "base-uri 'self'", "form-action 'self'", "frame-ancestors 'self'"].join("; ");
// Offline game files: no network of any kind, whatever the file contains.
const gameCsp = ["default-src 'none'", "script-src 'unsafe-inline'", "style-src 'unsafe-inline'", "font-src data:", "img-src data:", "connect-src 'none'", "frame-ancestors 'self'"].join("; ");
const common = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
];

const config: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  transpilePackages: ["@kayclass/content", "@kayclass/art", "@kayclass/design-tokens", "@kayclass/game-runtime"],
  turbopack: { root },
  outputFileTracingRoot: root,
  async headers() {
    return [
      { source: "/((?!downloads/).*)", headers: [...common, { key: "Content-Security-Policy", value: pageCsp }, { key: "X-Frame-Options", value: "SAMEORIGIN" }] },
      { source: "/downloads/:path*.html", headers: [...common, { key: "Content-Security-Policy", value: gameCsp }, { key: "X-Frame-Options", value: "SAMEORIGIN" }] },
      { source: "/downloads/:path*", headers: [...common, { key: "Cache-Control", value: "public, max-age=3600" }] },
    ];
  },
};
export default config;
