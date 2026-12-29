// Hands-on recordings for the "same 5 tasks, 5 apps" video (tasks/video-plan-same-5-tasks.md).
// Drives the real web apps (no account needed) in Chromium with a visible cursor and human-speed typing, and
// records each run to public/handson/<app>.webm plus <app>.json (event times in seconds, for cutting).
// Usage: node scripts/record-web-apps.js <app> [<app> ...]   apps: pomofocus, superprod, tweek, goblin
const path = require("path");
const fs = require("fs");
const { chromium } = require(path.join(__dirname, "../../node_modules/playwright"));

const OUT = path.join(__dirname, "../public/handson");
const W = 1440, H = 900;
const TASKS = [
  "Clean the kitchen",
  "Submit the report every Friday at 4pm",
  "Call the dentist tomorrow",
  "Reply to the emails I've been avoiding",
  "Plan the week",
];
const STEPS = ["Clear the counters", "Load the dishwasher", "Wipe the surfaces"];

// visible cursor + click ripple (headless recordings have no pointer of their own)
const CURSOR = `
  window.addEventListener('DOMContentLoaded', () => {
    const c = document.createElement('div');
    c.id = '__cur';
    c.style.cssText = 'position:fixed;left:0;top:0;width:26px;height:26px;z-index:2147483647;pointer-events:none;transform:translate(-4px,-2px);transition:transform .08s';
    c.innerHTML = '<svg width="26" height="26" viewBox="0 0 24 24"><path d="M3 2 L3 20 L8 15 L11.5 22 L14.5 20.6 L11 13.8 L18 13.8 Z" fill="#111" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg>';
    document.documentElement.appendChild(c);
    document.addEventListener('mousemove', e => { c.style.left = e.clientX + 'px'; c.style.top = e.clientY + 'px'; }, true);
    document.addEventListener('mousedown', e => {
      const r = document.createElement('div');
      r.style.cssText = 'position:fixed;z-index:2147483646;pointer-events:none;width:44px;height:44px;border-radius:50%;background:rgba(124,58,237,.35);border:2px solid rgba(124,58,237,.8);left:' + (e.clientX - 22) + 'px;top:' + (e.clientY - 22) + 'px;transition:all .45s ease-out';
      document.documentElement.appendChild(r);
      requestAnimationFrame(() => { r.style.transform = 'scale(1.8)'; r.style.opacity = '0'; });
      setTimeout(() => r.remove(), 600);
    }, true);
  });`;

function rig(page) {
  const t0 = Date.now();
  const events = [];
  // trace for the edit: cursor path, clicks and typing spans (camera follow + click/typing sounds)
  const trace = { moves: [], clicks: [], typing: [] };
  const now = () => (Date.now() - t0) / 1000;
  let mx = W / 2, my = H / 2;
  const mark = (name) => { events.push({ name, t: (Date.now() - t0) / 1000 }); console.log("  ", name, ((Date.now() - t0) / 1000).toFixed(1)); };
  const moveTo = async (x, y) => {
    const steps = 22;
    for (let i = 1; i <= steps; i++) {
      const k = i / steps, e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      await page.mouse.move(mx + (x - mx) * e, my + (y - my) * e);
      if (i % 3 === 0 || i === steps) trace.moves.push([+now().toFixed(2), Math.round(mx + (x - mx) * e), Math.round(my + (y - my) * e)]);
      await page.waitForTimeout(14);
    }
    mx = x; my = y;
  };
  const click = async (loc) => {
    await loc.scrollIntoViewIfNeeded();
    const b = await loc.boundingBox();
    await moveTo(b.x + b.width / 2, b.y + b.height / 2);
    await page.waitForTimeout(180);
    trace.clicks.push([+now().toFixed(2), Math.round(mx), Math.round(my)]);
    await page.mouse.down(); await page.waitForTimeout(70); await page.mouse.up();
    await page.waitForTimeout(350);
  };
  const clickXY = async (x, y) => {
    await moveTo(x, y);
    await page.waitForTimeout(180);
    trace.clicks.push([+now().toFixed(2), Math.round(x), Math.round(y)]);
    await page.mouse.down(); await page.waitForTimeout(70); await page.mouse.up();
    await page.waitForTimeout(350);
  };
  const type = async (text) => {
    const a = now();
    await page.keyboard.type(text, { delay: 55 });
    trace.typing.push([+a.toFixed(2), +now().toFixed(2), text.length, Math.round(mx), Math.round(my)]);
    await page.waitForTimeout(300);
  };
  // open a site from a blank tab, so the recording shows it loading (and the edit can type the URL)
  const open = async (url, opts = {}) => {
    mark("nav");
    await page.goto(url, { waitUntil: "domcontentloaded", timeout: 60000, ...opts });
  };
  return { events, trace, open, mark, moveTo, click, clickXY, type, wait: (ms) => page.waitForTimeout(ms) };
}

// ---- "5 ADHD timers" video: one task, get a focus session running ----
const FOCUS_TASK = "Reply to the emails I've been avoiding";
const RUNS = {
  async visualtimer(page, r) {
    await r.wait(800);
    await r.open("https://visualtimer.net/");
    await r.wait(2500);
    r.mark("open");
    await r.clickXY(823, 515); // 25m
    await r.wait(600);
    await r.clickXY(823, 579); // Start
    r.mark("start");
    await r.wait(5000);
    await r.moveTo(500, 470);
    await r.wait(4000);
    r.mark("end");
  },
  async pomodor(page, r) {
    await r.wait(800);
    await r.open("https://pomodor.app/timer");
    await r.wait(2500);
    r.mark("open");
    await r.clickXY(847, 512); // start
    r.mark("start");
    await r.wait(5000);
    await r.click(page.getByText("Settings", { exact: true }).first());
    await r.wait(2500);
    r.mark("settings");
    await page.mouse.wheel(0, 500);
    await r.wait(2500);
    r.mark("end");
  },
  async mynoise(page, r) {
    await r.wait(800);
    await r.open("https://mynoise.net/NoiseMachines/whiteNoiseGenerator.php");
    await r.wait(3000);
    r.mark("open");
    await r.click(page.locator("a, span").filter({ hasText: /^Brown$/ }).first());
    r.mark("brown");
    await r.wait(1200);
    await r.clickXY(716, 273); // Play
    r.mark("play");
    await r.wait(2500);
    await r.clickXY(854, 274); // Timer [T]
    await r.wait(2000);
    r.mark("timer");
    await r.wait(3000);
    r.mark("end");
  },
  async flocus(page, r) {
    await r.wait(800);
    await r.open("https://app.flocus.com/");
    await r.wait(5000);
    r.mark("open");
    await r.click(page.getByText("Stay logged out"));
    await r.wait(3000);
    await page.getByText("Skip for now").click({ timeout: 3000 }).catch(() => {});
    await page.getByText("Okay, got it!").click({ timeout: 3000 }).catch(() => {});
    await r.wait(800);
    await r.clickXY(1286, 842); // Focus mode
    await r.wait(1500);
    r.mark("focus-mode");
    await r.click(page.getByText("What do you want to focus on?"));
    await r.wait(800);
    await r.click(page.getByPlaceholder("Type your priority").first()); // opens the task list; type into its first line
    await r.type(FOCUS_TASK);
    await page.keyboard.press("Enter");
    await r.wait(800);
    r.mark("task");
    await r.clickXY(110, 842); // sounds
    await r.wait(1500);
    await r.click(page.getByRole("button", { name: /Rain/ }).first());
    await r.wait(1500);
    r.mark("sound");
    await r.clickXY(110, 842); // close the sounds panel
    await r.wait(1000);
    await r.click(page.getByRole("button", { name: "Start timer" }));
    r.mark("start");
    await r.wait(7000);
    r.mark("end");
  },

  async pomofocus(page, r) {
    await page.goto("https://pomofocus.io/", { waitUntil: "networkidle" });
    await r.wait(1500);
    r.mark("open");
    // the add form stays open after Save, so "Add Task" is clicked once
    await r.click(page.getByText("Add Task", { exact: true }).first());
    for (const t of TASKS) {
      await r.click(page.getByPlaceholder("What are you working on?"));
      await r.type(t);
      await r.click(page.getByRole("button", { name: "Save", exact: true }).first());
      r.mark("added:" + t);
    }
    await r.click(page.getByRole("button", { name: "Cancel", exact: true }).first());
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "smooth" }));
    await r.wait(1500);
    r.mark("list-done");
    await r.click(page.getByText(TASKS[0], { exact: true }).first());
    r.mark("select-kitchen");
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "smooth" }));
    await r.wait(1000);
    await r.click(page.getByRole("button", { name: "START" }));
    r.mark("start");
    await r.wait(7000);
    r.mark("end");
  },
  async goblin(page, r) {
    await page.goto("https://goblin.tools/ToDo", { waitUntil: "networkidle", timeout: 60000 });
    await page.locator(".gt-pro-banner-close").click({ timeout: 3000 }).catch(() => {});
    await r.wait(1200);
    r.mark("open");
    await r.click(page.locator("#new-item"));
    for (const t of TASKS) {
      await r.type(t);
      await page.keyboard.press("Enter");
      await r.wait(500);
      r.mark("added:" + t);
    }
    await r.wait(1000);
    r.mark("list-done");
    const row = page.locator("li, .list-group-item, [class*=item]").filter({ hasText: TASKS[0] }).filter({ has: page.locator("button.magic") }).last();
    await r.click(row.locator("button.magic").first());
    r.mark("breakdown-click");
    // wait for the AI steps to appear under the item
    await page.waitForFunction(() => document.querySelectorAll("input[type=checkbox]").length > 6, null, { timeout: 45000 }).catch(() => console.log("   (no steps yet)"));
    r.mark("steps");
    await r.wait(3500);
    await r.click(page.getByRole("link", { name: "Taskmaster" }).first().or(page.getByText("Taskmaster", { exact: true }).first()));
    await r.wait(2500);
    r.mark("taskmaster");
    // Play = first button on the timer row (the row whose text is a countdown like 30:00)
    const play = await page.evaluate(() => {
      const t = [...document.querySelectorAll("body *")].find((e) => e.children.length === 0 && /^d{1,2}:d{2}(:d{2})?$/.test(e.textContent.trim()) && e.offsetParent);
      if (!t) return null;
      const y = t.getBoundingClientRect().top + t.getBoundingClientRect().height / 2;
      const bs = [...document.querySelectorAll("button")].map((b) => b.getBoundingClientRect()).filter((r) => r.width && Math.abs(r.top + r.height / 2 - y) < 20).sort((p, q) => p.left - q.left);
      return bs.length ? { x: bs[0].left + bs[0].width / 2, y: bs[0].top + bs[0].height / 2 } : null;
    });
    await r.clickXY(play ? play.x : 1254, play ? play.y : 514);
    r.mark("start");
    await r.wait(6000);
    r.mark("end");
  },
  async tweek(page, r) {
    await page.goto("https://tweek.so/", { waitUntil: "domcontentloaded", timeout: 60000 });
    await r.wait(5000);
    await r.click(page.getByText("Start now"));
    await r.wait(2500);
    await r.clickXY(1396, 47); // next week: a clean page
    await r.wait(1500);
    r.mark("open");
    // Monday lines, Friday, Someday (the week view is a paper-like grid)
    const spots = [[130, 207], [1074, 207], [130, 249], [130, 291], [240, 711]];
    for (let i = 0; i < TASKS.length; i++) {
      await r.clickXY(...spots[i]);
      await r.wait(300);
      await r.type(TASKS[i]);
      await page.keyboard.press("Enter");
      await r.wait(300);
      await page.keyboard.press("Escape");
      await r.wait(400);
      r.mark("added:" + TASKS[i]);
    }
    await r.wait(1200);
    r.mark("list-done");
    await r.click(page.getByText(TASKS[0], { exact: true }).first());
    await r.wait(900);
    r.mark("detail");
    await r.clickXY(512, 416); // checklist = subtasks, which opens Tweek's Premium screen (prices get blurred in the edit)
    await r.wait(1200);
    r.mark("paywall");
    await r.wait(3000);
    await page.keyboard.press("Escape");
    await r.wait(400);
    await page.keyboard.press("Escape");
    await r.wait(1500);
    r.mark("end");
  },
  async superprod(page, r) {
    await page.goto("https://app.super-productivity.com/", { waitUntil: "networkidle" });
    await r.wait(2500);
    // close the first-run hint if it is there
    await page.locator("button[aria-label*='lose'], .mat-mdc-snack-bar-action button").first().click({ timeout: 1500 }).catch(() => {});
    r.mark("open");
    await r.click(page.getByRole("button", { name: /add more/i }).first().or(page.locator("button:has-text('Add more')").first()));
    for (const t of TASKS) {
      await r.type(t);
      await page.keyboard.press("Enter");
      await r.wait(500);
      r.mark("added:" + t);
    }
    await page.keyboard.press("Escape");
    await r.wait(1200);
    r.mark("list-done");
    // break the big one down: select it, "a" adds a subtask
    await r.click(page.locator("task").filter({ hasText: TASKS[0] }).first().locator(".task-title, .title").first());
    await page.keyboard.press("Escape");
    await r.wait(400);
    await page.keyboard.press("a");
    await r.wait(600);
    for (const s of STEPS) {
      await r.type(s);
      await page.keyboard.press("Enter");
      await r.wait(500);
    }
    await page.keyboard.press("Escape");
    r.mark("subtasks");
    await r.wait(1500);
    // start tracking the first step
    const first = page.locator("task").filter({ hasText: STEPS[0] }).last();
    await first.hover();
    await r.wait(400);
    await r.click(first.locator("button.start-task-btn, button[title*='tart'], button:has(mat-icon:text('play_arrow'))").first());
    r.mark("start");
    await r.wait(6000);
    r.mark("end");
  },
};

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const which = process.argv.slice(2);
  const browser = await chromium.launch();
  for (const name of which) {
    console.log(name);
    const dir = path.join(OUT, "_raw", name);
    fs.rmSync(dir, { recursive: true, force: true });
    const ctx = await browser.newContext({ locale: "en-US", timezoneId: "America/New_York", viewport: { width: W, height: H }, recordVideo: { dir, size: { width: W, height: H } } });
    await ctx.addInitScript(CURSOR);
    const page = await ctx.newPage();
    const r = rig(page);
    try { await RUNS[name](page, r); } catch (e) { console.log("  FAILED:", e.message.split("\n")[0]); await page.screenshot({ path: path.join(OUT, name + "-fail.png") }); }
    const video = page.video();
    await ctx.close();
    const src = await video.path();
    fs.copyFileSync(src, path.join(OUT, name + ".webm"));
    fs.writeFileSync(path.join(OUT, name + ".json"), JSON.stringify(r.events, null, 1));
    fs.writeFileSync(path.join(OUT, name + ".trace.json"), JSON.stringify(r.trace));
  }
  await browser.close();
})();
