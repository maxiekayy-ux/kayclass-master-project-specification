import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { spawn, type ChildProcess } from "node:child_process";
import { existsSync } from "node:fs";
import { playwright, type Browser } from "../../scripts/lib/pw";

const PORT = 3177, BASE = `http://localhost:${PORT}`;
let server: ChildProcess, browser: Browser;

beforeAll(async () => {
  server = spawn("npx", ["next", "start", "-p", String(PORT)], { cwd: "apps/web", stdio: "ignore", detached: true, env: { ...process.env, KAYCLASS_ADMIN: "1" } });
  for (let i = 0; i < 60; i++) { try { if ((await fetch(BASE)).ok) break; } catch { /* waiting */ } await new Promise((r) => setTimeout(r, 500)); }
  browser = await playwright.chromium.launch();
}, 60000);
afterAll(async () => { await browser?.close(); if (server?.pid) { try { process.kill(-server.pid); } catch { /* already gone */ } } });

async function page(viewport = { width: 1280, height: 800 }) {
  const ctx = await browser.newContext({ viewport });
  const p = await ctx.newPage();
  const errors: string[] = [];
  p.on("pageerror", (e) => errors.push(String(e)));
  p.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  return { p, errors, ctx };
}

describe("game maker", () => {
  it("turns typed questions into a playable game with no network use and no console errors", async () => {
    const { p, errors, ctx } = await page();
    const external: string[] = [];
    p.on("request", (r) => { if (!r.url().startsWith(BASE) && !r.url().startsWith("data:") && !r.url().startsWith("about:") && !r.url().startsWith("blob:")) external.push(r.url()); });
    await p.goto(`${BASE}/make`);
    await p.evaluate(() => localStorage.clear());
    await p.reload();
    expect(await p.locator("h1").innerText()).toMatch(/Make your own game/);
    await p.getByLabel("Game title").fill("Colours");
    await p.getByRole("button", { name: "Play it here" }).isDisabled().then((d) => expect(d).toBe(true));
    await p.locator("#mk-text").fill("Bad line");
    await p.waitForSelector(".errors");
    expect(await p.locator(".errors").innerText()).toMatch(/Line 1/);
    await p.locator("#mk-text").fill("What colour is a banana? | yellow | blue | red\nWhich is an animal? | cat | hat");
    await p.getByRole("button", { name: "Play it here" }).click();
    const frame = p.frameLocator("iframe.maker-frame");
    await frame.getByRole("heading", { name: "Colours" }).waitFor();
    expect(await frame.locator("[data-testid=review-label]").innerText()).toMatch(/not reviewed|has not reviewed/i);
    expect(external).toEqual([]);
    expect(errors).toEqual([]);
    await ctx.close();
  });
  it("keeps the draft on this device after a reload and survives a bad kind switch", async () => {
    const { p, ctx } = await page();
    await p.goto(`${BASE}/make`);
    await p.locator("#mk-text").fill("The cat is on the mat.");
    await p.getByRole("tab", { name: "Sentences" }).click();
    await p.locator("#mk-text").fill("I like red hats.");
    await p.reload();
    await p.getByRole("tab", { name: "Sentences" }).waitFor();
    expect(await p.locator("#mk-text").inputValue()).toBe("I like red hats.");
    await p.getByRole("tab", { name: "Questions" }).click();
    expect(await p.locator("#mk-text").inputValue()).toBe("The cat is on the mat.");
    await ctx.close();
  });
});

describe("website", () => {
  it("home page renders with a single h1 and no console errors", async () => {
    const { p, errors, ctx } = await page();
    await p.goto(BASE);
    expect(await p.locator("h1").count()).toBe(1);
    expect(await p.title()).toMatch(/KayClass/);
    expect(errors).toEqual([]);
    await ctx.close();
  });

  it("every internal link on the home page resolves", async () => {
    const { p, ctx } = await page();
    await p.goto(BASE);
    const hrefs = [...new Set(await p.$$eval("a[href^='/']", (as) => as.map((a) => a.getAttribute("href")!)))];
    expect(hrefs.length).toBeGreaterThan(5);
    for (const h of hrefs) expect((await fetch(BASE + h)).status, h).toBe(200);
    await ctx.close();
  });

  it("resource search filters, syncs the URL, and shows an empty state", async () => {
    const { p, ctx } = await page();
    await p.goto(`${BASE}/resources`);
    await p.waitForFunction(() => document.querySelector("[data-testid=result-count]")?.textContent?.includes("of"));
    const total = Number(await p.locator("[data-testid=result-count] strong").textContent());
    expect(total).toBe(189);
    await p.fill("#q", "cat");
    const n = Number(await p.locator("[data-testid=result-count] strong").textContent());
    expect(n).toBeGreaterThan(0); expect(n).toBeLessThan(total);
    expect(p.url()).toContain("q=cat");
    await p.fill("#q", "zzzqqq");
    await p.waitForSelector("[data-testid=empty]");
    await p.click("[data-testid=empty] button");
    expect(Number(await p.locator("[data-testid=result-count] strong").textContent())).toBe(total);
    await p.selectOption("#type", "game");
    expect(Number(await p.locator("[data-testid=result-count] strong").textContent())).toBe(27);
    await ctx.close();
  });

  it("a shared search URL restores its filters", async () => {
    const { p, ctx } = await page();
    await p.goto(`${BASE}/resources?type=worksheet&q=hat`);
    await p.waitForFunction(() => (document.querySelector("#q") as HTMLInputElement)?.value === "hat");
    expect(await p.inputValue("#type")).toBe("worksheet");
    await ctx.close();
  });

  it("lesson page shows the review warning, a sandboxed game, and downloads that exist", async () => {
    const { p, ctx } = await page();
    await p.goto(`${BASE}/learning/g1-u1/g1-u1-l2`);
    expect(await p.textContent("body")).toMatch(/awaiting educational and rights review/i);
    const frame = p.locator("iframe.gameframe");
    expect(await frame.getAttribute("sandbox")).toBe("allow-scripts");
    const links = await p.$$eval("a[download], a[href^='/resources/']", (as) => as.map((a) => a.getAttribute("href")!));
    expect(links.length).toBeGreaterThan(3);
    for (const l of links) expect((await fetch(BASE + l)).status, l).toBe(200);
    await ctx.close();
  });

  it("the embedded game actually starts inside the iframe", async () => {
    const { p, ctx } = await page();
    await p.goto(`${BASE}/play/g1-u1-l1`);
    const f = p.frameLocator("iframe.gameframe");
    await f.locator("[data-testid=mode-quiz]").click();
    await f.locator("[data-testid=continue]").click();
    await f.locator("[data-testid=settings-done]").click();
    await f.locator("[data-testid=start]").click();
    await f.locator("#app[data-state=question]").waitFor();
    await ctx.close();
  });

  it("every resource page lists only files that exist on disk", async () => {
    const cat = (await import("../../apps/web/src/generated/catalog.json", { with: { type: "json" } })).default as { resources: { files: { path: string }[] }[] };
    for (const r of cat.resources) for (const f of r.files) expect(existsSync(`apps/web/public${f.path}`), f.path).toBe(true);
  });

  it("unknown routes give a friendly 404", async () => {
    const { p, ctx } = await page();
    const res = await p.goto(`${BASE}/learning/nope`);
    expect(res?.status()).toBe(404);
    await ctx.close();
  });

  it("admin is closed in production even when the flag is set", async () => {
    const { p, ctx } = await page();
    await p.goto(`${BASE}/admin`);
    expect(await p.textContent("body")).not.toMatch(/Validation|sign-offs/);
    await ctx.close();
  });

  it("mobile layout has no horizontal scroll on key pages", async () => {
    const { p, ctx } = await page({ width: 375, height: 800 });
    for (const path of ["/", "/learning/g1-u1", "/learning/g1-u1/g1-u1-l3", "/resources", "/help"]) {
      await p.goto(BASE + path);
      const over = await p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(over, path).toBeLessThanOrEqual(0);
    }
    await ctx.close();
  });

  it("keyboard: first Tab stop is the skip link", async () => {
    const { p, ctx } = await page();
    await p.goto(BASE);
    await p.keyboard.press("Tab");
    expect(await p.evaluate(() => document.activeElement?.textContent)).toMatch(/skip/i);
    await ctx.close();
  });
});

describe("lesson pack", () => {
  it("downloads one zip with the chosen paper size, sorted into folders, with an honest read-me", async () => {
    const { p, ctx } = await page();
    await p.goto(`${BASE}/learning/g1-u1/g1-u1-l2`);
    await p.getByLabel("US Letter").check();
    await p.getByLabel("Both").check();
    await p.getByTestId("pack-teacher").fill("Ms Kok");
    await p.getByTestId("pack-class").fill("Class 1B");
    const [dl] = await Promise.all([p.waitForEvent("download", { timeout: 60000 }), p.getByRole("button", { name: "Download the lesson pack" }).click()]);
    expect(dl.suggestedFilename()).toMatch(/kayclass-pack-letter\.zip$/);
    const path = await dl.path();
    const { default: JSZip } = await import("jszip");
    const { readFileSync } = await import("node:fs");
    const zip = await JSZip.loadAsync(readFileSync(path!));
    const names = Object.keys(zip.files).filter((n) => !zip.files[n].dir);
    expect(names.some((n) => /1 Teach\/Slides\.pptx$/.test(n))).toBe(true);
    expect(names.filter((n) => /2 Print\//.test(n)).length).toBeGreaterThanOrEqual(6);
    expect(names.some((n) => /3 Answers\/Answer key\.pdf$/.test(n))).toBe(true);
    expect(names.some((n) => /4 Play\/Class game\.html$/.test(n))).toBe(true);
    expect(names.some((n) => /low-ink Worksheets\.pdf$/.test(n))).toBe(true);
    const readme = await zip.file(names.find((n) => /READ ME\.txt$/.test(n))!)!.async("string");
    expect(readme).toMatch(/US Letter/);
    const { PDFDocument } = await import("pdf-lib");
    const stamped = await PDFDocument.load(await zip.file(names.find((n) => /3 Answers\/Answer key\.pdf$/.test(n))!)!.async("uint8array"));
    expect(stamped.getPageCount()).toBeGreaterThan(0);
    expect(readme).toMatch(/Review status: .+/);
    await ctx.close();
  }, 90000);
});

describe("present mode", () => {
  it("opens from the lesson page and moves with the keyboard, shows notes, and loads nothing external", async () => {
    const { p, errors, ctx } = await page({ width: 1280, height: 720 });
    const external: string[] = [];
    p.on("request", (r) => { if (!r.url().startsWith(BASE) && !r.url().startsWith("data:")) external.push(r.url()); });
    await p.goto(`${BASE}/learning/g1-u1/g1-u1-l2`);
    await p.getByRole("link", { name: "Teach from your browser" }).first().click();
    await p.waitForSelector(".pslide");
    expect(await p.locator(".pcount").innerText()).toMatch(/Slide 1 of \d+/);
    await p.keyboard.press("ArrowRight");
    await p.keyboard.press("ArrowRight");
    expect(await p.locator(".pcount").innerText()).toMatch(/Slide 3 of/);
    await p.keyboard.press("ArrowLeft");
    expect(await p.locator(".pcount").innerText()).toMatch(/Slide 2 of/);
    await p.keyboard.press("n");
    expect(await p.locator(".pnotes").innerText()).toMatch(/Notes for this slide/);
    await p.keyboard.press("End");
    expect(await p.getByRole("button", { name: "Next" }).isDisabled()).toBe(true);
    await p.keyboard.press("Home");
    expect(await p.getByRole("button", { name: "Previous" }).isDisabled()).toBe(true);
    // the slide fits the screen and pictures were filled in (no leftover markers)
    expect(await p.locator(".pslide").innerHTML()).not.toContain("@@");
    const box = await p.locator(".pslide").boundingBox();
    expect(box!.width).toBeLessThanOrEqual(1280);
    expect(box!.height).toBeLessThanOrEqual(720);
    await p.getByRole("link", { name: /Leave presenting/ }).click();
    await p.waitForURL(/\/learning\/g1-u1\/g1-u1-l2/);
    expect(external).toEqual([]);
    expect(errors).toEqual([]);
    await ctx.close();
  });
  it("every lesson has presenter data with no unfilled picture markers", async () => {
    for (const n of [1, 2, 3, 4, 5]) {
      const d = await (await fetch(`${BASE}/present/g1.u1.l${n}.json`)).json() as { slides: { html: string; notes: string }[]; art: Record<string, string> };
      expect(d.slides.length).toBeGreaterThan(8);
      for (const s of d.slides) {
        expect(s.notes.length).toBeGreaterThan(10);
        for (const m of s.html.matchAll(/@@([^@]+)@@/g)) expect(d.art[m[1]], `lesson ${n} marker ${m[1]}`).toBeTruthy();
      }
    }
  });
});

describe("class games on a projector", () => {
  it("every mode fits a 1280x720 screen without scrolling", async () => {
    const { p, ctx } = await page({ width: 1280, height: 720 });
    const url = `file://${process.cwd()}/apps/web/public/downloads/g1.u2.l3/g1-u2-l3-game.html`;
    for (const m of ["quiz", "vocab-match", "phonics", "sentence-builder", "memory"]) {
      await p.goto(url);
      await p.click(`[data-testid=mode-${m}]`);
      for (const id of ["continue", "settings-done", "start"]) { const l = p.locator(`[data-testid=${id}]`); if (await l.count()) await l.first().click().catch(() => {}); }
      await p.waitForSelector("[data-testid=qcount]");
      await p.waitForTimeout(700);
      expect(await p.evaluate(() => document.documentElement.scrollHeight), m).toBeLessThanOrEqual(722);
    }
    await ctx.close();
  }, 90000);
});

describe("premium packs", () => {
  it("are featured on the bundles page and every file downloads", async () => {
    const { p, ctx } = await page();
    await p.goto(`${BASE}/bundles`);
    const links = await p.locator('[data-testid=premium-pack] a[href^="/premium/"]').evaluateAll((as) => as.map((a) => (a as HTMLAnchorElement).getAttribute("href")!));
    expect(await p.locator('[data-testid=premium-pack]').count()).toBe(14);
    expect(links.length).toBe(75);
    for (const h of links) { const r = await fetch(`${BASE}${h}`); expect(r.status, h).toBe(200); }
    await ctx.close();
  });
});

describe("worksheet editor", () => {
  it("offers Edit before printing from a worksheet resource page", async () => {
    const { p, ctx } = await page();
    await p.goto(`${BASE}/resources`);
    const href = await p.locator('li.withsave[data-type="worksheet"] a').first().getAttribute("href");
    await p.goto(`${BASE}${href}`);
    await p.getByRole("link", { name: "Edit before printing" }).first().click();
    await p.waitForURL(/\/edit\//);
    await p.getByRole("heading", { name: "Edit this worksheet" }).waitFor();
    await ctx.close();
  });

  it("edits wording, hides and adds questions, shows answers, keeps the review label, and remembers changes", async () => {
    const { p, errors, ctx } = await page({ width: 1400, height: 900 });
    await p.goto(`${BASE}/learning/g1-u2/g1-u2-l1`);
    await p.getByRole("link", { name: "Edit the worksheet" }).click();
    await p.waitForSelector("[data-testid=ws-sheet]");
    const count = () => p.locator(".wsq").count();
    const before = await count();
    await p.getByTestId("ws-title").fill("Bugs and rugs, Week 4");
    await p.getByTestId("ws-teacher").fill("Ms Kok");
    await p.getByLabel("Show question 1", { exact: true }).uncheck();
    expect(await count()).toBe(before - 1);
    await p.getByTestId("ws-own").fill("Draw your favourite bug.");
    await p.getByTestId("ws-add").click();
    expect(await count()).toBe(before);
    await p.getByText("Add a picture question").click();
    await p.locator(".wslibbtn", { hasText: "pig" }).first().click();
    await p.locator(".wslibbtn", { hasText: "cat" }).first().click();
    await p.getByTestId("ws-addpic").click();
    expect(await count()).toBe(before + 1);
    expect(await p.getByTestId("ws-sheet").innerText()).toContain("Point to the pig.");
    await p.getByTestId("ws-answers").check();
    expect(await p.locator(".wsc.ok").count()).toBeGreaterThan(0);
    const sheet = await p.getByTestId("ws-sheet").innerText();
    expect(sheet).toContain("Bugs and rugs, Week 4");
    expect(sheet).toContain("Ms Kok");
    expect(sheet).toContain("Draw your favourite bug.");
    expect(sheet).toMatch(/Pilot draft|not been reviewed|awaiting/i);
    await p.waitForTimeout(300);
    await p.reload();
    await p.waitForSelector("[data-testid=ws-sheet]");
    expect(await p.getByTestId("ws-title").inputValue()).toBe("Bugs and rugs, Week 4");
    expect(errors).toEqual([]);
    await ctx.close();
  }, 60000);
});

describe("unit pack", () => {
  it("downloads every lesson of the unit in one zip with a folder per lesson", async () => {
    const { p, ctx } = await page();
    await p.goto(`${BASE}/learning/g1-u2`);
    expect(await p.locator(".previews img").count()).toBe(5);
    await p.getByRole("radio", { name: "Low-ink" }).check();
    const [dl] = await Promise.all([p.waitForEvent("download", { timeout: 120000 }), p.getByRole("button", { name: "Download the whole unit" }).click()]);
    expect(dl.suggestedFilename()).toMatch(/kayclass-unit-a4\.zip$/);
    const { default: JSZip } = await import("jszip");
    const { readFileSync } = await import("node:fs");
    const zip = await JSZip.loadAsync(readFileSync((await dl.path())!));
    const names = Object.keys(zip.files).filter((n) => !zip.files[n].dir);
    for (let i = 1; i <= 5; i++) expect(names.some((n) => new RegExp(`Lesson ${i} .*/1 Teach/Slides\\.pptx$`).test(n)), `lesson ${i}`).toBe(true);
    expect(names.filter((n) => /low-ink Worksheets\.pdf$/.test(n))).toHaveLength(5);
    expect(await zip.file(names.find((n) => /READ ME\.txt$/.test(n))!)!.async("string")).toMatch(/Review status|Pilot draft|reviewed/i);
    await ctx.close();
  }, 150000);
});

describe("scope and sequence", () => {
  it("lists both units and every lesson from the content", async () => {
    const { p, ctx } = await page();
    await p.goto(`${BASE}/learning`);
    await p.getByRole("link", { name: "See the scope and sequence" }).click();
    await p.waitForSelector("table.scope");
    expect(await p.locator("table.scope").count()).toBe(7);
    expect(await p.locator("table.scope tbody tr").count()).toBe(27);
    expect(await p.locator("main").innerText()).toContain("The Hen Is in the Den");
    await ctx.close();
  }, 30000);
});

describe("phones", () => {
  it("shows every main navigation link on a 360px screen without sideways scrolling", async () => {
    const { p, ctx } = await page({ width: 360, height: 700 });
    await p.goto(`${BASE}/learning`);
    const m = await p.evaluate(() => { const n = document.querySelector("nav.main")!; return { s: n.scrollWidth, c: n.clientWidth, d: document.documentElement.scrollWidth }; });
    expect(m.s).toBeLessThanOrEqual(m.c);
    expect(m.d).toBeLessThanOrEqual(360);
    await ctx.close();
  }, 30000);
});

describe("classroom templates", () => {
  it("lists nine templates and updates a label sheet live", async () => {
    const { p, ctx } = await page();
    await p.goto(`${BASE}/templates`);
    expect(await p.locator("ul.tgrid li").count()).toBe(9);
    await p.goto(`${BASE}/templates/labels`);
    await p.getByLabel("Label words (one per line)").fill("cat\nhat");
    expect(await p.locator(".tplabel").count()).toBe(2);
    expect(await p.locator(".tplabel img").count()).toBe(2);
    await p.goto(`${BASE}/templates/name-tags`);
    await p.getByLabel("Names (one per line)").fill(Array.from({ length: 9 }, (_, i) => `Kid${i}`).join("\n"));
    expect(await p.locator(".tpsheet").count()).toBe(2);
    await ctx.close();
  });
});

describe("my collection", () => {
  it("saves a resource, shows it in the collection and removes it again", async () => {
    const { p, ctx } = await page();
    await p.goto(`${BASE}/resources`);
    await p.locator(".savebtn").first().click();
    expect(await p.locator(".savebtn.on").count()).toBe(1);
    expect(await p.locator(".navcount").textContent()).toBe("1");
    await p.goto(`${BASE}/saved`);
    await p.waitForSelector("[data-testid=saved-list]");
    expect(await p.locator("[data-testid=saved-list] li").count()).toBe(1);
    await p.getByRole("button", { name: "Remove" }).click();
    await p.waitForSelector("[data-testid=saved-empty]");
    await ctx.close();
  });
  it("filters by type with one click", async () => {
    const { p, ctx } = await page();
    await p.goto(`${BASE}/resources`);
    await p.getByRole("button", { name: /^Interactive game/ }).click();
    expect(Number(await p.locator("[data-testid=result-count] strong").textContent())).toBe(27);
    await ctx.close();
  });
});

describe("bundles and lesson page", () => {
  it("lists unit and type bundles", async () => {
    const { p, ctx } = await page();
    await p.goto(`${BASE}/bundles`);
    expect(await p.locator("[data-testid=bundle]").count()).toBe(21);
    await ctx.close();
  });
  it("shows a before-you-teach checklist and next-lesson link", async () => {
    const { p, ctx } = await page();
    await p.goto(`${BASE}/learning/g1-u5/g1-u5-l2`);
    expect(await p.locator("#before .checklist li").count()).toBeGreaterThan(4);
    expect(await p.locator(".lessonpager .pg").count()).toBe(2);
    await p.getByRole("button", { name: /Save all \d+ files/ }).click();
    expect(await p.locator(".navcount").textContent()).toBe("7");
    await ctx.close();
  });
});

describe("resources quick look and sort", () => {
  it("opens a quick look dialog and sorts quickest first", async () => {
    const { p, errors, ctx } = await page();
    await p.goto(`${BASE}/resources`);
    const tile = p.locator("li.withsave").first();
    await tile.scrollIntoViewIfNeeded();
    await tile.hover();
    await tile.locator(".lookbtn").click();
    const dlg = p.locator("dialog.lookdlg");
    await dlg.waitFor({ state: "visible" });
    expect(await dlg.getByRole("link", { name: /Open and download/ }).getAttribute("href")).toMatch(/^\/resources\//);
    await p.keyboard.press("Escape");
    await dlg.waitFor({ state: "hidden" });
    await p.selectOption("#sort", "quick");
    expect(await p.locator("li.withsave").count()).toBeGreaterThan(20);
    expect(errors).toEqual([]);
    await ctx.close();
  }, 60000);
});

describe("home lesson builder and command bar", () => {
  it("builds a lesson from plain words and opens the command bar with /", async () => {
    const { p, errors, ctx } = await page();
    await p.goto(BASE);
    await p.fill("#hb-q", "in and on");
    await p.keyboard.press("Enter");
    await p.waitForFunction(() => !/Showing a sample/.test(document.querySelector(".bmsg")?.textContent ?? ""));
    expect(await p.locator(".afiles li").count()).toBe(6);
    expect(await p.locator(".ahead strong").textContent()).toMatch(/In|On|in|on/);
    await p.locator("body").click({ position: { x: 5, y: 300 } });
    await p.keyboard.press("/");
    await p.locator("dialog.cmd").waitFor({ state: "visible" });
    await p.keyboard.type("pig");
    expect(await p.locator("dialog.cmd [role=option]").first().innerText()).toContain("Pig");
    await p.keyboard.press("Enter");
    await p.waitForURL(/\/learning\//);
    expect(errors).toEqual([]);
    await ctx.close();
  }, 60000);
});
