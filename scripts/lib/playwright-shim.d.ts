// Playwright is installed globally in the dev/CI container, not in this repo, so its real types are not resolvable here.
// This loose shim keeps `tsc` honest about our own code. The e2e tests are excluded from tsc and exercised by vitest.
declare module "playwright" {
  /* eslint-disable @typescript-eslint/no-explicit-any */
  export type Browser = any; export type BrowserContext = any; export type Page = any;
  export const chromium: any;
}
