import { DEFAULT_SETTINGS, MODE_INFO, canSend, initialCtx, maxQuestions, modeAvailable, reduce, summarise } from "./engine";
import { flip, newBoard, unflip, type Board } from "./memory";
import { seeded, shuffle, type Rng } from "./rng";
import { playSound, speak, speechSupported } from "./sound";
import { COMPANION_NAMES, MODE_GLYPH, companion, type Mood } from "./companions";
import { earnedBadges } from "./achievements";
import { SCENES } from "./scenes";
import type { Bank, BuildItemT, ChoiceItemT, Ctx, Event, GameMode, Level, MemoryItem, RunItem, SequenceItemT as SequenceItem } from "./types";

type Child = Node | string | null | undefined | false;
function el<K extends keyof HTMLElementTagNameMap>(tag: K, attrs: Record<string, string | boolean | number | ((e: Event2) => void)> = {}, ...kids: Child[]): HTMLElementTagNameMap[K] {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (typeof v === "function") n.addEventListener(k.replace(/^on/, ""), v as EventListener);
    else if (v === true) n.setAttribute(k, "");
    else if (v !== false) n.setAttribute(k, String(v));
  }
  for (const c of kids) if (c) n.append(c as Node | string);
  return n;
}
type Event2 = globalThis.Event;

const ICON = {
  tick: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#ECE6FF" stroke="#5A31D6"/><path d="M7 12.5l3.2 3.2L17 9" stroke="#5A31D6"/></svg>`,
  again: `<svg viewBox="0 0 24 24" fill="none" stroke="#1F5FBF" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#DEE9FF"/><path d="M8 12a4 4 0 1 1 1.2 2.8M8 16v-3h3"/></svg>`,
  bulb: `<svg viewBox="0 0 24 24" fill="none" stroke="#1B1647" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#FFF3C9" stroke="#FFC21A"/><path d="M9.5 14c-1-1-1.5-2-1.5-3.2a4 4 0 0 1 8 0c0 1.2-.5 2.2-1.5 3.2-.5.5-.7 1-.7 1.8h-3.6c0-.8-.2-1.3-.7-1.8zM10 18h4"/></svg>`,
  star: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4 6.1 20.5l1.2-6.5L2.5 9.4l6.6-.9z" fill="currentColor" stroke="#1B1647" stroke-width="1.4" stroke-linejoin="round"/></svg>`,
};
const svgEl = (html: string) => { const s = document.createElement("span"); s.innerHTML = html; return s.firstElementChild as SVGElement; };

export function mount(root: HTMLElement, bank: Bank, opts: { seed?: number; mode?: GameMode } = {}): { getCtx: () => Ctx; dispatch: (e: Event) => void } {
  const rng: Rng = opts.seed !== undefined ? seeded(opts.seed) : Math.random;
  let ctx: Ctx = initialCtx(bank);
  let timers: number[] = [];
  let tickInt: number | null = null;
  let mem: { board: Board; key: string } | null = null;
  const local: { key: string; order: string[]; placed: string[]; tiles: { id: string; text: string }[] } = { key: "", order: [], placed: [], tiles: [] };

  const clearTimers = () => { timers.forEach(clearTimeout); timers = []; if (tickInt) { clearInterval(tickInt); tickInt = null; } };
  const later = (fn: () => void, ms: number) => { timers.push(window.setTimeout(fn, ms)); };

  function dispatch(e: Event) {
    const before = ctx.state;
    ctx = reduce(ctx, e, rng);
    if (ctx.state !== before || e.type === "RETRY") { clearTimers(); }
    draw();
    window.dispatchEvent(new CustomEvent("kayclass:state", { detail: { state: ctx.state } }));
    root.setAttribute("data-state", ctx.state);
  }

  const art = (key: string, cls = "art") => {
    const s = el("span", { class: cls, role: "img", "aria-label": bank.alt[key] ?? key });
    s.innerHTML = bank.art[key] ?? "";
    s.querySelector("svg")?.setAttribute("aria-hidden", "true");
    return s;
  };

  const pal = (team: number, mood: Mood = "happy", cls = "") => { const s = el("span", { class: `pal ${cls}`, title: COMPANION_NAMES[team % 4] }); s.innerHTML = companion(team, mood); return s; };
  const turnTeam = () => (ctx.round ? ctx.round.index % ctx.settings.teams : 0);
  const moodNow = (): Mood => { const f = ctx.state === "feedback" ? ctx.feedback : null; return !f ? "happy" : f.outcome === "correct" ? "cheer" : f.outcome === "retry" ? "oops" : "think"; };
  function trail(pct: number, label = "Round progress") {
    const mood = moodNow();
    return el("div", { class: "trail" },
      el("div", { class: "progress", role: "progressbar", "aria-valuemin": 0, "aria-valuemax": 100, "aria-valuenow": pct, "aria-label": label }, el("i", { style: `width:${pct}%` })),
      el("span", { class: `rider ${mood === "cheer" ? "hop" : mood === "oops" ? "tilt" : ""}`, style: `left:clamp(18px,${pct}%,calc(100% - 18px))`, "aria-hidden": "true" }, pal(turnTeam(), mood)));
  }

  // ---------- chrome ----------
  function chrome(body: Node): HTMLElement {
    const s = ctx.settings;
    return el("div", { class: "app", "data-scene": s.scene },
      el("div", { class: "scene", "aria-hidden": "true" }),
      el("header", { class: "top" },
        el("div", { class: "brand" }, "KayClass", el("small", {}, bank.lessonTitle)),
        el("div", { class: "spacer" }),
        ctx.state !== "welcome" && ctx.state !== "loading" && ctx.state !== "exit" ? el("div", { class: "modename" }, MODE_INFO[s.mode].name) : null,
        ctx.state !== "loading" && ctx.state !== "exit" ? el("button", { class: "btn quiet", "data-testid": "exit", "aria-label": "Exit game", onclick: () => dispatch({ type: "EXIT" }) }, "Exit") : null),
      el("main", { class: "main", id: "main" }, body),
      el("footer", { class: "foot" },
        el("span", {}, `Content ${bank.stamp}`),
        el("span", { class: "draft", "data-testid": "review-label" }, bank.reviewLabel)));
  }

  // Only move focus after the user has interacted: browsers refuse (and log) programmatic focus without activation, e.g. in an embedded frame.
  let activated = false;
  for (const ev of ["pointerdown", "keydown", "touchstart"]) addEventListener(ev, () => { activated = true; }, { capture: true, once: true });
  function draw() {
    const body = screen();
    root.replaceChildren(chrome(body));
    const f = root.querySelector<HTMLElement>("[data-autofocus]") ?? root.querySelector<HTMLElement>("h1,h2");
    if (f) { if (!f.hasAttribute("tabindex") && !/BUTTON|INPUT/.test(f.tagName)) f.setAttribute("tabindex", "-1"); if (activated) f.focus({ preventScroll: true }); }
  }

  function screen(): HTMLElement {
    switch (ctx.state) {
      case "loading": return el("div", { class: "loading", role: "status" }, "Loading game…");
      case "welcome": return welcome();
      case "instructions": return instructions();
      case "settings": return settingsScreen();
      case "ready": return ready();
      case "question": case "submitted": case "feedback": return questionScreen();
      case "progress": return progress();
      case "roundComplete": return roundComplete();
      case "results": return results();
      case "replay": return replay();
      case "exit": return exitScreen();
    }
  }

  // ---------- simple screens ----------
  const glyph = (m: string) => { const g = el("span", { class: "glyph", "aria-hidden": "true" }); g.innerHTML = MODE_GLYPH[m] ?? ""; return g; };
  function welcome() {
    const cards = (Object.keys(MODE_INFO) as GameMode[]).filter((m) => modeAvailable(bank, m)).map((m) =>
      el("button", { class: "mode", "data-testid": `mode-${m}`, onclick: () => dispatch({ type: "SELECT_MODE", mode: m }) }, glyph(m), el("b", {}, MODE_INFO[m].name), el("span", {}, MODE_INFO[m].blurb)));
    return el("div", { class: "screen" },
      el("div", { class: "hero-pals", "aria-hidden": "true" }, pal(0, "cheer"), pal(1, "happy"), pal(2, "think"), pal(3, "happy")),
      el("h1", { "data-autofocus": "" }, bank.lessonTitle),
      el("p", { class: "lead" }, "Choose a game. Your teacher controls the timer, difficulty and scores."),
      el("div", { class: "modes" }, ...cards));
  }
  function instructions() {
    const info = MODE_INFO[ctx.settings.mode];
    return el("div", { class: "screen" },
      el("h2", { "data-autofocus": "" }, info.name), el("p", { class: "lead" }, info.blurb),
      el("ol", { class: "steps" }, ...info.how.map((t) => el("li", {}, t))),
      el("div", { class: "row" }, el("button", { class: "btn", onclick: () => dispatch({ type: "BACK" }) }, "Back"), el("button", { class: "btn primary", "data-testid": "continue", onclick: () => dispatch({ type: "CONTINUE" }) }, "Continue")));
  }

  function settingsScreen() {
    const s = ctx.settings;
    const form = el("form", { class: "settings", "data-testid": "settings-form" });
    const seg = (name: string, legend: string, opts: [string, string][], cur: string, hint?: string) => {
      const fs = el("fieldset", {}, el("legend", {}, legend));
      const row = el("div", { class: "seg", role: "radiogroup" });
      opts.forEach(([v, label], i) => {
        const id = `${name}-${v}`;
        row.append(el("input", { type: "radio", name, id, value: v, checked: v === cur }), el("label", { for: id, "data-testid": id }, label));
        void i;
      });
      fs.append(row); if (hint) fs.append(el("p", { class: "hint" }, hint));
      return fs;
    };
    const maxQ = (d: Level) => maxQuestions(bank, s.mode, d);
    const qOpts: [string, string][] = s.mode === "memory" ? [["1", "1 board"]] : [...new Set([3, 5, 6, 8, 10, maxQ("challenge")].filter((n) => n >= 1 && n <= maxQ("challenge")))].sort((a, b) => a - b).map((n) => [String(n), String(n)] as [string, string]);
    form.append(
      seg("difficulty", "Difficulty", [["support", "Support"], ["core", "Core"], ["challenge", "Challenge"]], s.difficulty, "Support uses the gentlest questions; Challenge adds the hardest."),
      seg("questionCount", s.mode === "memory" ? "Board" : "Number of questions", qOpts, String(Math.min(s.questionCount, maxQ(s.difficulty)))),
      seg("timerSeconds", "Timer per question", [["0", "Off"], ["10", "10 s"], ["20", "20 s"], ["30", "30 s"], ["45", "45 s"]], String(s.timerSeconds), "No timer is best for beginners. When time runs out the answer is shown kindly, with no penalty."),
      seg("teams", "Teams", [["1", "Whole class"], ["2", "2 teams"], ["3", "3 teams"], ["4", "4 teams"]], String(s.teams), "With teams, questions pass from team to team."),
      seg("showScores", "Show scores on screen", [["1", "Show"], ["0", "Hide"]], s.showScores ? "1" : "0"),
      seg("coop", "Teams play", [["0", "Compete"], ["1", "Together"]], s.coop ? "1" : "0", "Together adds every team into one class total. Only matters with 2 or more teams."),
      seg("scene", "Backdrop", SCENES.map((x) => [x.id, x.name] as [string, string]), s.scene),
      seg("sound", "Sound effects", [["0", "Off"], ["1", "On"]], s.sound ? "1" : "0"),
      ...(speechSupported() ? [seg("speech", "Read questions aloud", [["0", "Off"], ["1", "On"]], s.speech ? "1" : "0", "Uses this device's own voice. Works offline if a voice is installed.")] : []));
    const read = (): Partial<typeof s> => {
      const g = (n: string) => (form.querySelector<HTMLInputElement>(`input[name="${n}"]:checked`)?.value ?? "");
      return { difficulty: g("difficulty") as Level, questionCount: Number(g("questionCount")), timerSeconds: Number(g("timerSeconds")), teams: Number(g("teams")), showScores: g("showScores") === "1", sound: g("sound") === "1", speech: g("speech") === "1", coop: g("coop") === "1", scene: (g("scene") || "garden") as typeof s.scene };
    };
    // when difficulty changes, clamp the question-count choices
    form.addEventListener("change", (e) => { if ((e.target as HTMLInputElement).name === "difficulty") { ctx = { ...ctx, settings: { ...ctx.settings, ...read(), questionCount: Math.min(ctx.settings.questionCount, maxQ(read().difficulty as Level)) } }; draw(); } });
    form.addEventListener("submit", (e) => { e.preventDefault(); });
    return el("div", { class: "screen" }, el("h2", { "data-autofocus": "" }, "Teacher settings"), form,
      el("div", { class: "row" }, el("button", { class: "btn", type: "button", onclick: () => dispatch({ type: "BACK" }) }, "Back"), el("button", { class: "btn primary", type: "button", "data-testid": "settings-done", onclick: () => dispatch({ type: "CONFIRM", settings: read() }) }, "Done")));
  }

  function ready() {
    const s = ctx.settings;
    const bits = [s.difficulty, s.mode === "memory" ? "1 board" : `${s.questionCount} questions`, s.timerSeconds ? `${s.timerSeconds}s timer` : "no timer", s.teams > 1 ? `${s.teams} teams` : "whole class", s.sound ? "sound on" : "sound off"];
    return el("div", { class: "screen" }, el("h2", { "data-autofocus": "" }, "Ready?"), el("p", { class: "lead" }, bits.join(" · ")),
      el("div", { class: "row" }, el("button", { class: "btn", onclick: () => dispatch({ type: "BACK" }) }, "Change settings"), el("button", { class: "btn primary", "data-testid": "start", onclick: () => dispatch({ type: "START" }) }, "Start")));
  }

  // ---------- question ----------
  function scoreboard() {
    const r = ctx.round!, s = ctx.settings;
    const chips: Node[] = [];
    if (s.teams > 1) chips.push(el("span", { class: "chip team", "data-testid": "turn" }, pal(turnTeam()), `Team ${turnTeam() + 1}'s turn`));
    if (s.showScores) {
      if (s.teams > 1 && s.coop) chips.push(el("span", { class: "chip", "data-testid": "score-class" }, `Class points: ${r.teamScores.reduce((a, b) => a + b, 0)}`));
      else if (s.teams > 1) r.teamScores.forEach((v, i) => chips.push(el("span", { class: "chip", "data-testid": `score-${i}` }, pal(i), `Team ${i + 1}: ${v}`)));
      else chips.push(el("span", { class: "chip", "data-testid": "score-0" }, `Points: ${r.teamScores[0]}`));
    }
    return chips;
  }

  function questionScreen() {
    const r = ctx.round!, item = r.items[r.index], s = ctx.settings;
    const key = `${r.index}:${r.attempt}:${item.id}`;
    if (local.key !== key) prepare(item, key);
    const locked = ctx.state !== "question";
    const pct = Math.round((r.index / r.items.length) * 100);
    const head = el("div", { class: "qhead" },
      el("span", { "data-testid": "qcount" }, item.kind === "memory" ? "Memory board" : `Question ${r.index + 1} of ${r.items.length}`), ...scoreboard(),
      s.timerSeconds && ctx.state === "question" ? el("span", { class: "chip timer", "data-testid": "timer", role: "timer" }, `${s.timerSeconds}`) : null);
    const kids: Child[] = [
      head,
      trail(pct),
      s.timerSeconds && ctx.state === "question" ? el("div", { class: "timerbar", "aria-hidden": "true" }, el("i", { "data-testid": "timerbar" })) : null,
    ];
    kids.push(item.kind === "choice" ? choiceBody(item, locked) : item.kind === "build" ? buildBody(item, locked) : item.kind === "sequence" ? sequenceBody(item, locked) : memoryBody(item, locked));
    if (ctx.state === "feedback") kids.push(feedbackBar());
    const node = el("div", { class: "screen" }, ...kids);
    node.append(el("div", { class: "sr", role: "status", "aria-live": "polite", "data-testid": "live" }, ctx.state === "feedback" ? `${ctx.feedback!.message} ${ctx.feedback!.outcome === "correct" ? "" : ctx.feedback!.correctText}` : ""));
    if (ctx.state === "question") startQuestionTimers(item);
    else if (ctx.state === "submitted") later(() => dispatch({ type: "RESOLVE" }), 350);
    return node;
  }

  function prepare(item: RunItem, key: string) {
    local.key = key; local.placed = []; local.order = []; local.tiles = [];
    if (item.kind === "choice") local.order = shuffle(item.choices.map((c) => c.id), rng);
    if (item.kind === "build") local.tiles = shuffle([...item.words, ...item.distractors].map((t, i) => ({ id: `t${i}`, text: t })), rng);
    if (item.kind === "sequence") local.order = shuffle(item.steps.map((x) => x.id), rng);
    if (item.kind === "memory") mem = { board: newBoard(item.pairs, rng), key };
    if (ctx.settings.speech) { const t = (item.kind === "choice" && (item.speak ?? item.prompt)) || ("prompt" in item ? item.prompt : ""); later(() => speak(t as string, bank.locale), 250); }
  }

  function startQuestionTimers(item: RunItem) {
    const secs = ctx.settings.timerSeconds;
    if (!secs || item.kind === "memory") return; // memory boards are untimed: finding every pair is the goal
    let left = secs;
    const t = root.querySelector<HTMLElement>("[data-testid=timer]"), bar = root.querySelector<HTMLElement>("[data-testid=timerbar]");
    if (bar) { bar.style.transition = `width ${secs}s linear`; requestAnimationFrame(() => requestAnimationFrame(() => { bar.style.width = "0%"; })); }
    tickInt = window.setInterval(() => {
      left -= 1; if (t) t.textContent = String(Math.max(0, left));
      if (left <= 0) { clearInterval(tickInt!); tickInt = null; dispatch({ type: "TIMEOUT" }); }
    }, 1000);
  }

  const promptBlock = (prompt: string, img?: string, speakText?: string) =>
    el("div", { class: "promptwrap" }, img ? art(img, "pimg") : null, el("h2", { class: "prompt", "data-testid": "prompt" }, prompt),
      speechSupported() && ctx.settings.speech ? el("button", { class: "btn quiet", type: "button", onclick: () => speak(speakText ?? prompt, bank.locale), "aria-label": "Hear the question" }, "Hear it") : null);

  function choiceBody(item: ChoiceItemT, locked: boolean) {
    const r = ctx.round!;
    const fb = ctx.feedback;
    const chosen = r.pending?.answer?.kind === "choice" ? r.pending.answer.choiceId : null;
    const ordered = local.order.map((id) => item.choices.find((c) => c.id === id)!);
    const grid = el("div", { class: "choices", role: "group", "aria-label": "Answers" });
    ordered.forEach((c, i) => {
      const tried = r.wrongChoiceIds.includes(c.id);
      const isRight = c.id === item.answerId || item.acceptedIds.includes(c.id);
      const showCorrect = fb && (fb.outcome === "correct" || fb.outcome === "revealed" || fb.outcome === "timeout") && isRight;
      const cls = ["choice", tried ? "is-tried" : "", locked && chosen === c.id && !showCorrect ? "is-chosen" : "", showCorrect ? "is-correct" : ""].join(" ").trim();
      const label = c.image ? (bank.alt[c.image] ?? c.image) : (c.text ?? "");
      const b = el("button", { class: cls, type: "button", "data-testid": `choice-${c.id}`, "data-choice": c.id, "data-correct": isRight ? "1" : "0", "aria-label": `${i + 1}. ${label}`, disabled: locked || tried,
        onclick: () => submitChoice(c.id) },
        el("span", { class: "num", "aria-hidden": "true" }, String(i + 1)), c.image ? art(c.image) : el("span", {}, c.text ?? ""),
        showCorrect ? svgEl(ICON.tick.replace("<svg", '<svg class="tick"')) : null);
      grid.append(b);
    });
    if (!locked) keyNav = (k) => { const n = Number(k); const c = ordered[n - 1]; if (c && !r.wrongChoiceIds.includes(c.id)) submitChoice(c.id); };
    return el("div", { class: "screen", style: "gap:var(--space-5)" }, promptBlock(item.prompt, item.promptImage, item.speak), grid);
  }
  function submitChoice(id: string) { if (canSend(ctx.state, "SUBMIT")) { dispatch({ type: "SUBMIT", answer: { kind: "choice", choiceId: id } }); } }

  function buildBody(item: BuildItemT, locked: boolean) {
    const placedSet = new Set(local.placed);
    const tray = el("div", { class: `tray${local.placed.length ? "" : " empty"}`, "data-empty": "Tap the words below", "data-testid": "tray", "aria-label": "Your sentence" });
    local.placed.forEach((id) => { const t = local.tiles.find((x) => x.id === id)!; tray.append(el("button", { class: `tile placed${/^[.?!]$/.test(t.text) ? " punct" : ""}${ctx.state === "feedback" && ctx.feedback?.outcome === "correct" ? " is-correct" : ""}`, type: "button", disabled: locked, "data-testid": `placed-${t.text}`, onclick: () => { local.placed = local.placed.filter((x) => x !== id); redrawStage(); } }, t.text)); });
    const pool = el("div", { class: "pool", role: "group", "aria-label": "Word tiles" });
    local.tiles.forEach((t) => pool.append(el("button", { class: `tile${placedSet.has(t.id) ? " used" : ""}${/^[.?!]$/.test(t.text) ? " punct" : ""}`, type: "button", disabled: locked || placedSet.has(t.id), "data-testid": `tile-${t.text}`, "aria-hidden": placedSet.has(t.id) ? "true" : "false", onclick: () => { local.placed.push(t.id); redrawStage(); } }, t.text)));
    const check = el("button", { class: "btn primary", type: "button", "data-testid": "check", disabled: locked || local.placed.length < 2, onclick: () => dispatch({ type: "SUBMIT", answer: { kind: "build", tiles: local.placed.map((id) => local.tiles.find((x) => x.id === id)!.text) } }) }, "Check");
    const clear = el("button", { class: "btn", type: "button", "data-testid": "clear", disabled: locked || !local.placed.length, onclick: () => { local.placed = []; redrawStage(); } }, "Clear");
    return el("div", { class: "screen" }, promptBlock(item.prompt, item.image), tray, pool, el("div", { class: "row" }, check, clear));
  }

  function sequenceBody(item: SequenceItem, locked: boolean) {
    const placed = new Set(local.placed);
    const slots = el("div", { class: "slots", "data-testid": "slots" });
    item.steps.forEach((_, i) => {
      const id = local.placed[i];
      const st = id ? item.steps.find((x) => x.id === id) : null;
      slots.append(st ? el("button", { class: "slot filled", type: "button", disabled: locked, "data-testid": `slot-${i + 1}`, onclick: () => { local.placed = local.placed.filter((x) => x !== id); redrawStage(); } }, st.image ? art(st.image) : null, st.text) : el("div", { class: "slot", "data-testid": `slot-${i + 1}`, "aria-label": `Place ${i + 1}, empty` }));
    });
    const cards = el("div", { class: "cards", role: "group", "aria-label": "Story cards" });
    local.order.forEach((id) => { const st = item.steps.find((x) => x.id === id)!; cards.append(el("button", { class: `scard${placed.has(id) ? " used" : ""}`, type: "button", disabled: locked || placed.has(id), "data-testid": `card-${id}`, "data-step": id, onclick: () => { local.placed.push(id); redrawStage(); } }, st.image ? art(st.image) : null, st.text)); });
    const check = el("button", { class: "btn primary", type: "button", "data-testid": "check", disabled: locked || local.placed.length < item.steps.length, onclick: () => dispatch({ type: "SUBMIT", answer: { kind: "sequence", order: [...local.placed] } }) }, "Check");
    const clear = el("button", { class: "btn", type: "button", "data-testid": "clear", disabled: locked || !local.placed.length, onclick: () => { local.placed = []; redrawStage(); } }, "Clear");
    return el("div", { class: "screen" }, promptBlock(item.prompt), slots, cards, el("div", { class: "row" }, check, clear));
  }

  function memoryBody(item: MemoryItem, locked: boolean) {
    const b = mem!.board;
    const grid = el("div", { class: "board", role: "group", "aria-label": "Memory cards", "data-testid": "board" });
    b.cards.forEach((c) => {
      const up = b.flipped.includes(c.index) || b.matched.has(c.pairId), done = b.matched.has(c.pairId);
      const label = up ? (c.face === "word" ? c.word : (bank.alt[c.image] ?? c.image)) : "Hidden card";
      grid.append(el("button", { class: `mcard ${up ? "up" : "down"}${done ? " matched" : ""}`, type: "button", "data-testid": `mem-${c.index}`, "data-pair": c.pairId, "data-face": c.face, "aria-label": label, "aria-pressed": up ? "true" : "false", disabled: locked || done, onclick: () => onFlip(c.index, item) },
        up ? (c.face === "word" ? el("span", {}, c.word) : art(c.image)) : null));
    });
    return el("div", { class: "screen" }, promptBlock(item.prompt), el("p", { class: "hint", "data-testid": "turns" }, `Turns: ${b.turns} · Pairs found: ${b.matched.size} of ${item.pairs.length}`), grid);
  }
  function onFlip(index: number, item: MemoryItem) {
    if (!mem || ctx.state !== "question") return;
    const res = flip(mem.board, index);
    if (res.kind === "ignored") return;
    mem.board = res.board; playSound("flip", ctx.settings.sound);
    if (res.kind === "mismatch") { redrawStage(); later(() => { if (mem) { mem.board = unflip(mem.board); redrawStage(); } }, 1000); return; }
    if (res.kind === "match" && res.complete) { redrawStage(); later(() => dispatch({ type: "SUBMIT", answer: { kind: "memory", pairs: item.pairs.length, turns: mem!.board.turns } }), 500); return; }
    redrawStage();
  }

  /** Redraw only the question stage (keeps timers running; no state change). */
  function redrawStage() { const keep = tickInt, kt = timers; const prevT = root.querySelector("[data-testid=timer]")?.textContent; draw(); tickInt = keep; timers = kt; const t = root.querySelector("[data-testid=timer]"); if (t && prevT) t.textContent = prevT; }

  function feedbackBar() {
    const f = ctx.feedback!;
    const icon = f.outcome === "correct" ? ICON.tick : f.outcome === "retry" ? ICON.again : ICON.bulb;
    if (f.outcome === "correct") playSound("correct", ctx.settings.sound); else if (f.outcome === "retry") playSound("retry", ctx.settings.sound); else playSound("reveal", ctx.settings.sound);
    const show = f.outcome === "revealed" || f.outcome === "timeout" ? `The answer: ${f.correctText}. ` : "";
    return el("div", { class: `fb ${f.outcome}`, "data-testid": "feedback", "data-outcome": f.outcome }, pal(turnTeam(), f.outcome === "correct" ? "cheer" : f.outcome === "retry" ? "oops" : "think", f.outcome === "correct" ? "hop" : f.outcome === "retry" ? "tilt" : ""), svgEl(icon),
      el("div", { class: "msg" }, el("b", {}, f.message), el("span", {}, `${show}${f.explanation}`)),
      f.canRetry ? el("button", { class: "btn primary", "data-autofocus": "", "data-testid": "retry", onclick: () => dispatch({ type: "RETRY" }) }, "Try again")
        : el("button", { class: "btn primary", "data-autofocus": "", "data-testid": "next", onclick: () => dispatch({ type: "NEXT" }) }, "Next"));
  }

  function progress() {
    const r = ctx.round!; const done = r.results.length, total = r.items.length;
    later(() => dispatch({ type: "ADVANCE" }), 900);
    return el("div", { class: "screen" }, el("h2", { "data-autofocus": "" }, done >= total ? "Last one done!" : `${done} of ${total} done`),
      el("div", { class: "bigprogress" }, trail(Math.round((done / total) * 100), "Round progress"), ...scoreboard().length ? [el("div", { class: "qhead" }, ...scoreboard())] : []),
      el("div", { class: "row" }, el("button", { class: "btn primary", "data-testid": "continue-progress", onclick: () => dispatch({ type: "ADVANCE" }) }, "Continue")));
  }

  function roundComplete() {
    playSound("done", ctx.settings.sound);
    return el("div", { class: "screen" }, el("h2", { "data-autofocus": "" }, "Round complete!"), el("div", { class: "stars", "aria-hidden": "true" }, svgEl(ICON.star), svgEl(ICON.star), svgEl(ICON.star)),
      el("p", { class: "lead" }, "Everyone worked hard. Well done!"),
      el("div", { class: "row" }, el("button", { class: "btn primary", "data-testid": "see-results", onclick: () => dispatch({ type: "SHOW_RESULTS" }) }, "See results")));
  }

  function results() {
    const sm = summarise(ctx); const s = ctx.settings;
    const stats = el("div", { class: "score" });
    if (s.mode === "memory") {
      const turns = mem?.board.turns ?? 0;
      stats.append(el("div", { class: "stat" }, el("b", {}, String(ctx.round!.items[0].kind === "memory" ? (ctx.round!.items[0] as MemoryItem).pairs.length : 0)), "pairs found"), el("div", { class: "stat" }, el("b", {}, String(turns)), "turns"));
    } else {
      stats.append(el("div", { class: "stat", "data-testid": "res-first" }, el("b", {}, `${sm.firstTry} / ${sm.total}`), "right first time"));
      if (s.showScores) {
        if (s.teams > 1 && s.coop) stats.append(el("div", { class: "stat", "data-testid": "res-class" }, el("b", {}, String(sm.points)), `class points (out of ${sm.maxPoints})`));
        else if (s.teams > 1) sm.teamScores.forEach((v, i) => stats.append(el("div", { class: "stat", "data-testid": `res-team-${i}` }, pal(i, "happy"), el("b", {}, String(v)), `Team ${i + 1}`)));
        else stats.append(el("div", { class: "stat", "data-testid": "res-points" }, el("b", {}, String(sm.points)), `points (out of ${sm.maxPoints})`));
      }
    }
    const badges = earnedBadges(ctx);
    return el("div", { class: "screen", "data-testid": "results" }, el("div", { class: "cheerrow" }, pal(0, "cheer", "hop"), el("h2", { "data-autofocus": "" }, "Results")), stats,
      el("div", { "data-testid": "badges" }, el("h3", {}, "Badges earned"), el("ul", { class: "badges", style: "list-style:none;padding:0;margin:var(--space-3) 0 0" }, ...badges.map((b) => { const li = el("li", { class: "badge", "data-badge": b.id }); const ic = el("span", {}); ic.innerHTML = b.svg; li.append(ic.firstElementChild as Node, el("div", {}, el("b", {}, b.name), el("span", {}, b.why))); return li; }))),
      sm.revisit.length && s.mode !== "memory" ? el("div", {}, el("h3", {}, "Let's practise these next"), el("ul", { class: "revisit", "data-testid": "revisit" }, ...sm.revisit.map((t) => el("li", {}, t)))) : null,
      el("div", { class: "row" }, el("button", { class: "btn primary", "data-testid": "play-again", onclick: () => dispatch({ type: "REPLAY" }) }, "Play again"), el("button", { class: "btn", onclick: () => dispatch({ type: "EXIT" }) }, "Finish")));
  }
  function replay() {
    return el("div", { class: "screen" }, el("h2", { "data-autofocus": "" }, "Play again?"),
      el("div", { class: "row" }, el("button", { class: "btn primary", "data-testid": "replay-same", onclick: () => dispatch({ type: "REPLAY_SAME" }) }, "Same settings"), el("button", { class: "btn", "data-testid": "replay-settings", onclick: () => dispatch({ type: "REPLAY_SETTINGS" }) }, "Change settings"), el("button", { class: "btn", "data-testid": "replay-mode", onclick: () => dispatch({ type: "REPLAY_MODE" }) }, "Pick another game")));
  }
  function exitScreen() {
    if (window.parent !== window) { try { window.parent.postMessage({ type: "kayclass:exit" }, "*"); } catch { /* ignore */ } }
    return el("div", { class: "screen" }, el("h2", { "data-autofocus": "" }, "Thanks for playing!"), el("p", { class: "lead" }, "You can start again any time."), el("div", { class: "row" }, el("button", { class: "btn primary", "data-testid": "restart", onclick: () => dispatch({ type: "RESTART" }) }, "Start again")));
  }

  // ---------- keyboard ----------
  let keyNav: ((k: string) => void) | null = null;
  document.addEventListener("keydown", (e) => {
    if (e.target instanceof HTMLInputElement || e.ctrlKey || e.metaKey || e.altKey) return;
    if (ctx.state === "question" && /^[1-4]$/.test(e.key)) keyNav?.(e.key);
  });

  // ---------- boot ----------
  root.setAttribute("data-state", "loading");
  draw();
  const loaded = () => { if (ctx.state === "loading") { dispatch({ type: "LOADED" }); if (opts.mode && modeAvailable(bank, opts.mode)) dispatch({ type: "SELECT_MODE", mode: opts.mode }); } };
  const fonts = (document as Document & { fonts?: { ready: Promise<unknown> } }).fonts;
  if (fonts?.ready) { fonts.ready.then(loaded, loaded); later(loaded, 1500); } else later(loaded, 0);
  return { getCtx: () => ctx, dispatch };
}

export { DEFAULT_SETTINGS };
