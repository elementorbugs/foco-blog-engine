// Tests for the "Order a video" tab's status texts (worker heartbeat -> what a waiting order says).
// Run: serve the folder (npx http-server factory/studio/web -p 8765 -s) then: node factory/studio/test-orders.js [screenshot.png]
const { chromium } = require('playwright');
const URL = process.env.STUDIO_URL || 'http://localhost:8765/studio.html';
let pass = 0, fail = 0;
const ok = (cond, name, detail = '') => { if (cond) pass++; else { fail++; console.log('FAIL', name, detail); } };

(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1100, height: 1500 } });
  const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(URL); await p.waitForTimeout(1500);
  // a fake db: the test pushes worker + jobs documents and reads what the page says
  await p.evaluate(() => {
    const mk = (d) => ({ exists: !!d, data: () => d });
    window.__w = null; window.__jobs = [];
    window.claude = { use: async (n) => n !== 'db' ? null : {
      doc: () => ({ onSnapshot: (next) => { window.__pushW = () => next(mk(window.__w)); window.__pushW(); return () => {}; } }),
      collection: () => { const q = { orderBy: () => q, limit: () => q, add: async () => ({}), onSnapshot: (next) => { window.__pushJ = () => next({ docs: window.__jobs.map((j) => ({ id: j.id, data: () => j })) }); window.__pushJ(); return () => {}; } }; return q; } } };
  });
  await p.click('[data-tab=order]'); await p.waitForTimeout(500);
  const iso = (m) => new Date(Date.now() - m * 60000).toISOString();
  const set = async (w, jobs) => {
    await p.evaluate(([w, jobs]) => { window.__w = w; window.__jobs = jobs; window.__pushW(); window.__pushJ(); }, [w, jobs]);
    await p.waitForTimeout(200);
    return { title: await p.textContent('#workerTitle'), text: await p.textContent('#workerText'), cls: await p.getAttribute('#worker', 'class'), notes: await p.locator('#jobs .note').allTextContents() };
  };
  const queued = [{ id: 'a', format: 'foco', input: {}, status: 'queued', createdAt: iso(4) }];

  let s = await set(null, queued);
  ok(/not picked up automatically/.test(s.title), 'no worker: says orders are not automatic', s.title);
  ok(/Ordered 4 min ago/.test(s.notes[0]) && /open Claude Code/.test(s.notes[0]), 'no worker: waiting order says what to do', s.notes[0]);

  s = await set({ lastSeen: iso(3), everyMin: 10, state: 'idle' }, queued);
  ok(s.cls.includes(' on') && /checks every 10 min/.test(s.text), 'worker on: banner shows the interval', s.text);
  ok(/next check, in about 7 min/.test(s.notes[0]), 'worker on: waiting order shows time to next check', s.notes[0]);

  const making = { id: 'b', format: 'foco', input: { brief: 'dishes' }, status: 'making', step: 'Step 3 of 5: drawing the scenes', startedAt: iso(12), createdAt: iso(20) };
  s = await set({ lastSeen: iso(25), everyMin: 10, state: 'making' }, [making, ...queued]);
  ok(s.cls.includes('busy') && /making a video/.test(s.title), 'worker busy: stays on while silent for 25 min', s.title);
  ok(/Step 3 of 5/.test(s.notes[0]) && /Started 12 min ago/.test(s.notes[0]), 'being made: shows the step and elapsed time', s.notes[0]);
  ok(/starts right after/.test(s.notes[1]), 'worker busy: next order says it is in line', s.notes[1]);

  s = await set({ lastSeen: iso(200), everyMin: 10, state: 'idle' }, queued);
  ok(/off right now/.test(s.title) && /Last seen 3 h 20 min ago/.test(s.text), 'worker off: says off + last seen', s.text);
  ok(/off or asleep/.test(s.notes[0]), 'worker off: waiting order says why', s.notes[0]);

  s = await set({ lastSeen: iso(1), everyMin: 10, state: 'idle' }, [{ id: 'c', format: 'foco', input: {}, status: 'ready', note: 'Ready. 34 s reel.', createdAt: iso(90), outputs: [] }]);
  ok(s.notes[0] === 'Ready. 34 s reel.', 'ready: shows the note', s.notes[0]);
  ok((await p.locator('#jobs .job b').first().textContent()).includes('Claude picks the idea'), 'empty brief reads as "Claude picks the idea"');

  ok(errs.length === 0, 'no page errors', JSON.stringify(errs));
  if (process.argv[2]) { await set({ lastSeen: iso(3), everyMin: 10, state: 'idle' }, [making, ...queued]); await p.screenshot({ path: process.argv[2] }); }
  console.log(`${pass} passed, ${fail} failed`);
  await b.close(); process.exit(fail ? 1 : 0);
})();
