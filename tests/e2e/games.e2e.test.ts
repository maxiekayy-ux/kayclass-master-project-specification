import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { mkdirSync, writeFileSync } from "node:fs";
import { lessons } from "@kayclass/content";
import { exportGameHtml } from "@kayclass/render/game-export";
import { playwright, type Browser, type BrowserContext, type Page } from "../../scripts/lib/pw";

const DIR = ".tmp/e2e-games";
const url = (id: string, q = "seed=11") => `file://${process.cwd()}/${DIR}/${id}.html?${q}`;
let browser: Browser;

beforeAll(async () => {
  mkdirSync(DIR, { recursive: true });
  for (const l of lessons) writeFileSync(`${DIR}/${l.id}.html`, await exportGameHtml(l));
  writeFileSync(`${DIR}/g1.u1.l4-us.html`, await exportGameHtml(lessons[3], "en-US"));
  browser = await playwright.chromium.launch();
});
afterAll(async () => { await browser?.close(); });

/** An isolated context with the network fully disabled and every non-file request recorded. */
async function offlinePage(opts: { reducedMotion?: "reduce" | "no-preference"; viewport?: { width: number; height: number } } = {}) {
  const ctx: BrowserContext = await browser.newContext({ offline: true, viewport: opts.viewport ?? { width: 1280, height: 800 }, reducedMotion: opts.reducedMotion });
  const external: string[] = [], errors: string[] = [];
  ctx.on("request", (r) => { if (!/^(file|data|blob):/.test(r.url())) external.push(r.url()); });
  const page = await ctx.newPage();
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  return { ctx, page, external, errors };
}
const state = (p: Page) => p.getAttribute("#app", "data-state");
const waitState = (p: Page, s: string) => p.waitForSelector(`#app[data-state="${s}"]`);
const game = <T,>(p: Page, fn: string) => p.evaluate(`(${fn})(window.__kayclass.getCtx())`) as Promise<T>;

async function toQuestion(p: Page, mode: string, settings: Partial<Record<string, string>> = {}) {
  await p.click(`[data-testid=mode-${mode}]`);
  await p.click("[data-testid=continue]");
  for (const [name, value] of Object.entries(settings)) {
    const sel = `[data-testid=${name}-${value}]`;
    if (await p.locator(sel).count()) await p.click(sel); // option may not exist when the content has fewer items
  }
  await p.click("[data-testid=settings-done]");
  await p.click("[data-testid=start]");
}

/** Answer the current item correctly through the real DOM, whatever its kind. */
async function answerCorrectly(p: Page) {
  const it = await game<{ kind: string; id: string; words?: string[]; steps?: { id: string }[] }>(p, `c => c.round.items[c.round.index]`);
  if (it.kind === "choice") { await p.click("[data-choice][data-correct='1']"); }
  else if (it.kind === "build") {
    const used = new Map<string, number>();
    for (const w of it.words!) { const n = used.get(w) ?? 0; used.set(w, n + 1); await p.locator(`[data-testid="tile-${w}"]:not(.used)`).first().click(); }
    await p.click("[data-testid=check]");
  } else if (it.kind === "sequence") {
    for (const s of it.steps!) await p.click(`[data-step="${s.id}"]:not(.used)`);
    await p.click("[data-testid=check]");
  } else {
    const pairs = await p.$$eval("[data-testid=board] [data-pair]", (els) => els.map((e) => ({ i: e.getAttribute("data-testid")!, pair: e.getAttribute("data-pair")!, face: e.getAttribute("data-face")! })));
    for (const id of [...new Set(pairs.map((x) => x.pair))]) {
      for (const face of ["word", "image"]) await p.click(`[data-testid=${pairs.find((x) => x.pair === id && x.face === face)!.i}]`);
    }
  }
}
async function playRound(p: Page) {
  for (let guard = 0; guard < 40; guard++) {
    await waitState(p, "question");
    await answerCorrectly(p);
    await p.waitForSelector("[data-testid=feedback]", { timeout: 5000 }).catch(() => {});
    if (await p.$("[data-testid=next]")) await p.click("[data-testid=next]");
    await p.waitForFunction(() => { const s = document.getElementById("app")!.getAttribute("data-state"); return s === "question" || s === "roundComplete"; }, null, { timeout: 8000 });
    if ((await state(p)) === "roundComplete") return;
  }
  throw new Error("round did not complete");
}

describe("offline games: every lesson", () => {
  for (const lesson of lessons) {
    it(`${lesson.id} loads with the internet disabled, lists its modes, shows review status, makes no requests`, async () => {
      const { ctx, page, external, errors } = await offlinePage();
      await page.goto(url(lesson.id));
      await waitState(page, "welcome");
      expect(await page.textContent("h1")).toBe(lesson.title);
      for (const m of lesson.games) await page.waitForSelector(`[data-testid=mode-${m}]`);
      expect(await page.locator("[data-testid^=mode-]").count()).toBe(lesson.games.length);
      expect(await page.textContent("[data-testid=review-label]")).toMatch(/Pilot draft/);
      expect(await page.evaluate(() => document.fonts.check('16px "Andika"'))).toBe(true);
      expect(external).toEqual([]);
      expect(errors).toEqual([]);
      await ctx.close();
    });
  }
});

describe("offline games: complete playthrough of every mode", () => {
  for (const mode of ["quiz", "vocab-match", "phonics", "sentence-builder", "memory", "story-sequence"]) {
    it(`lesson 5 · ${mode}: welcome → … → results → replay → exit`, async () => {
      const { ctx, page, external, errors } = await offlinePage();
      await page.goto(url("g1.u1.l5"));
      await waitState(page, "welcome");
      await toQuestion(page, mode, mode === "memory" ? {} : { questionCount: "3" });
      await waitState(page, "question");
      const total = await game<number>(page, `c => c.round.items.length`);
      expect(total).toBeGreaterThanOrEqual(mode === "memory" ? 1 : 2); // never a one-question "game"
      await playRound(page);
      await waitState(page, "roundComplete");
      await page.click("[data-testid=see-results]");
      await waitState(page, "results");
      if (mode !== "memory") {
        expect(await page.textContent("[data-testid=res-first]")).toContain(`${total} / ${total}`);
        expect(await page.textContent("[data-testid=res-points]")).toContain(String(total * 10));
      }
      await page.click("[data-testid=play-again]"); await waitState(page, "replay");
      await page.click("[data-testid=replay-same]"); await waitState(page, "ready");
      await page.click("[data-testid=start]"); await waitState(page, "question");
      await page.click("[data-testid=exit]"); await waitState(page, "exit");
      await page.click("[data-testid=restart]"); await waitState(page, "welcome");
      expect(external).toEqual([]);
      expect(errors).toEqual([]);
      await ctx.close();
    });
  }
});

describe("offline games: behaviour", () => {
  it("wrong answer → kind retry → right answer scores 5; second wrong reveals the answer with 0 and no shaming", async () => {
    const { ctx, page } = await offlinePage();
    await page.goto(url("g1.u1.l2")); await waitState(page, "welcome");
    await toQuestion(page, "quiz", { questionCount: "3" });
    await waitState(page, "question");
    await page.click("[data-choice][data-correct='0']");
    await page.waitForSelector("[data-testid=feedback][data-outcome=retry]");
    expect(await page.textContent("[data-testid=feedback]")).toMatch(/another go/i);
    expect(await page.textContent("[data-testid=feedback]")).not.toMatch(/wrong|incorrect|bad/i);
    await page.click("[data-testid=retry]"); await waitState(page, "question");
    expect(await page.locator("[data-choice].is-tried").count()).toBe(1);
    expect(await page.locator("[data-choice].is-tried").isDisabled()).toBe(true);
    await page.click("[data-choice][data-correct='1']");
    await page.waitForSelector("[data-testid=feedback][data-outcome=correct]");
    expect(await page.textContent("[data-testid=feedback]")).toMatch(/second try/i);
    await page.click("[data-testid=next]"); await waitState(page, "progress"); await waitState(page, "question");
    expect(await page.textContent("[data-testid=score-0]")).toBe("Points: 5");
    // two wrong answers on a question that has at least 3 choices (with only 2, the retry cannot be wrong again)
    for (let i = 0; i < 6 && (await page.locator("[data-choice]").count()) < 3; i++) {
      await answerCorrectly(page); await page.click("[data-testid=next]"); await waitState(page, "progress"); await waitState(page, "question");
    }
    expect(await page.locator("[data-choice]").count()).toBeGreaterThanOrEqual(3);
    const before = await page.textContent("[data-testid=score-0]");
    await page.click("[data-choice][data-correct='0']"); await page.click("[data-testid=retry]");
    await page.click("[data-choice][data-correct='0']:not(.is-tried)");
    await page.waitForSelector("[data-testid=feedback][data-outcome=revealed]");
    expect(await page.textContent("[data-testid=feedback]")).toMatch(/Good try! Here is the answer/);
    expect(await page.locator("[data-choice].is-correct").count()).toBe(1);
    expect(await page.textContent("[data-testid=score-0]")).toBe(before); // revealed answers never subtract points
    await ctx.close();
  });

  it("keyboard: pressing 1-4 selects an answer", async () => {
    const { ctx, page } = await offlinePage();
    await page.goto(url("g1.u1.l1")); await waitState(page, "welcome");
    await toQuestion(page, "quiz", { questionCount: "3" });
    await waitState(page, "question");
    await page.keyboard.press("1");
    await page.waitForSelector("[data-testid=feedback]");
    await ctx.close();
  });

  it("teams alternate turns; teachers can hide scores", async () => {
    const { ctx, page } = await offlinePage();
    await page.goto(url("g1.u1.l3")); await waitState(page, "welcome");
    await toQuestion(page, "quiz", { teams: "2", questionCount: "5" });
    await waitState(page, "question");
    expect(await page.textContent("[data-testid=turn]")).toBe("Team 1's turn");
    expect(await page.locator("[data-testid=score-0]").count()).toBe(1);
    expect(await page.locator("[data-testid=score-1]").count()).toBe(1);
    await answerCorrectly(page); await page.click("[data-testid=next]"); await waitState(page, "question");
    expect(await page.textContent("[data-testid=turn]")).toBe("Team 2's turn");
    expect(await page.textContent("[data-testid=score-0]")).toBe("Team 1: 10");
    expect(await page.textContent("[data-testid=score-1]")).toBe("Team 2: 0");
    await page.click("[data-testid=exit]"); await page.click("[data-testid=restart]"); await waitState(page, "welcome");
    await toQuestion(page, "quiz", { showScores: "0", questionCount: "3" });
    await waitState(page, "question");
    expect(await page.locator("[data-testid^=score-]").count()).toBe(0);
    await ctx.close();
  });

  it("timer: when time runs out the answer is shown kindly, with no penalty", async () => {
    const { ctx, page } = await offlinePage();
    await page.clock.install();
    await page.goto(url("g1.u1.l2")); await page.clock.runFor(2000); await waitState(page, "welcome");
    await toQuestion(page, "quiz", { timerSeconds: "10", questionCount: "3" });
    await waitState(page, "question");
    expect(await page.textContent("[data-testid=timer]")).toBe("10");
    await page.clock.runFor(11_000);
    await page.waitForSelector("[data-testid=feedback][data-outcome=timeout]");
    expect(await page.textContent("[data-testid=feedback]")).toMatch(/Time is up/);
    expect(await page.textContent("[data-testid=score-0]")).toBe("Points: 0");
    await ctx.close();
  });

  it("memory: mismatches flip back, matches stay, completing the board finishes the round", async () => {
    const { ctx, page } = await offlinePage();
    await page.goto(url("g1.u1.l2")); await waitState(page, "welcome");
    await toQuestion(page, "memory", { difficulty: "support" });
    await waitState(page, "question");
    expect(await page.locator("[data-testid^=mem-]").count()).toBe(6);
    const cards = await page.$$eval("[data-testid^=mem-]", (els) => els.map((e) => ({ id: e.getAttribute("data-testid")!, pair: e.getAttribute("data-pair")!, face: e.getAttribute("data-face")! })));
    const a = cards[0], b = cards.find((c) => c.pair !== a.pair)!;
    await page.click(`[data-testid=${a.id}]`); await page.click(`[data-testid=${b.id}]`);
    expect(await page.locator(".mcard.up").count()).toBe(2);
    await page.waitForFunction(() => document.querySelectorAll(".mcard.up").length === 0, null, { timeout: 4000 });
    await playRound(page); // completes the board
    await waitState(page, "roundComplete");
    await ctx.close();
  });

  it("respects prefers-reduced-motion (no animations or transitions)", async () => {
    const { ctx, page } = await offlinePage({ reducedMotion: "reduce" });
    await page.goto(url("g1.u1.l2")); await waitState(page, "welcome");
    const css = await page.evaluate(() => { const s = getComputedStyle(document.querySelector(".screen")!); const m = getComputedStyle(document.querySelector(".mode")!); return { anim: s.animationName, trans: m.transitionDuration }; });
    expect(css.anim).toBe("none");
    expect(parseFloat(css.trans)).toBeLessThan(0.001);
    await ctx.close();
  });

  it("is usable on a phone: no horizontal scroll on any screen, tap targets ≥ 44px", async () => {
    const { ctx, page } = await offlinePage({ viewport: { width: 375, height: 667 } });
    await page.goto(url("g1.u1.l5")); await waitState(page, "welcome");
    const overflow = () => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(await overflow()).toBeLessThanOrEqual(0);
    await toQuestion(page, "sentence-builder", { questionCount: "3" });
    await waitState(page, "question");
    expect(await overflow()).toBeLessThanOrEqual(0);
    const small = await page.$$eval("button:not([disabled]):not(.used)", (bs) => bs.filter((b) => { const r = b.getBoundingClientRect(); return r.width > 0 && (r.height < 44 || r.width < 44); }).map((b) => b.textContent));
    expect(small).toEqual([]);
    await ctx.close();
  });

  it("en-US export shows American spelling and still runs offline", async () => {
    const { ctx, page, external } = await offlinePage();
    await page.goto(url("g1.u1.l4-us")); await waitState(page, "welcome");
    expect(await page.evaluate(() => document.documentElement.lang)).toBe("en-US");
    const bank = await page.evaluate(() => JSON.parse(document.getElementById("kayclass-bank")!.textContent!));
    expect(JSON.stringify(bank.items)).toMatch(/color/);
    expect(JSON.stringify(bank.items)).not.toMatch(/colour/);
    expect(bank.stamp).toMatch(/en-US$/);
    expect(external).toEqual([]);
    await ctx.close();
  });
});

describe("offline games: play experience", () => {
  it("backdrop setting applies and each scene draws without external requests", async () => {
    const colours = new Set<string>();
    for (const scene of ["garden", "library", "seaside"]) {
      const { ctx, page, external } = await offlinePage();
      await page.goto(url("g1.u1.l2")); await waitState(page, "welcome");
      await toQuestion(page, "quiz", { scene, questionCount: "3" });
      await waitState(page, "question");
      expect(await page.getAttribute(".app", "data-scene")).toBe(scene);
      colours.add(await page.$eval(".scene", (e) => getComputedStyle(e).backgroundColor));
      expect(external).toEqual([]);
      await ctx.close();
    }
    expect(colours.size).toBe(3); // each backdrop is visibly different
  });

  it("cooperative scoring shows one class total and no per-team scores", async () => {
    const { ctx, page } = await offlinePage();
    await page.goto(url("g1.u1.l3")); await waitState(page, "welcome");
    await toQuestion(page, "quiz", { teams: "2", coop: "1", questionCount: "3" });
    await waitState(page, "question");
    expect(await page.locator("[data-testid=score-0]").count()).toBe(0);
    expect(await page.textContent("[data-testid=score-class]")).toBe("Class points: 0");
    await answerCorrectly(page); await page.click("[data-testid=next]"); await waitState(page, "question");
    expect(await page.textContent("[data-testid=score-class]")).toBe("Class points: 10");
    await ctx.close();
  });

  it("results show earned badges; a perfect 3-question round earns Bullseye, On a roll and Finisher", async () => {
    const { ctx, page } = await offlinePage();
    await page.goto(url("g1.u1.l2")); await waitState(page, "welcome");
    await toQuestion(page, "quiz", { questionCount: "3" });
    for (let i = 0; i < 40 && (await state(page)) !== "results"; i++) {
      const st = await state(page);
      if (st === "question") await answerCorrectly(page);
      else if (st === "feedback") await page.click("[data-testid=next]");
      else if (st === "progress") await page.click("[data-testid=continue-progress]");
      else if (st === "roundComplete") await page.click("[data-testid=see-results]");
      else await page.waitForTimeout(100);
    }
    expect(await state(page)).toBe("results");
    const badges = await page.$$eval("[data-badge]", (els) => els.map((e) => e.getAttribute("data-badge")));
    expect(badges).toEqual(expect.arrayContaining(["bullseye", "onaroll", "finisher"]));
    await ctx.close();
  });

  it("every team has a companion shown on the welcome screen and in the progress trail", async () => {
    const { ctx, page } = await offlinePage();
    await page.goto(url("g1.u1.l1")); await waitState(page, "welcome");
    expect(await page.locator(".hero-pals .pal").count()).toBe(4);
    await toQuestion(page, "quiz", { questionCount: "3" });
    await waitState(page, "question");
    expect(await page.locator(".trail .rider svg").count()).toBe(1);
    expect(await page.getAttribute(".trail .progress", "role")).toBe("progressbar");
    await ctx.close();
  });
});
