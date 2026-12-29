// Tests for the Shorts Studio page (factory/studio/web/studio.html).
// Run: serve the folder (npx http-server factory/studio/web -p 8765 -s) then: node factory/studio/test-studio.js
const { chromium } = require('playwright');
const URL = process.env.STUDIO_URL || 'http://localhost:8765/studio.html';
const COMPETITORS = ['tiimo', 'structured', 'goblin', 'llamalife', 'todoist', 'ticktick', 'sunsama', 'motion', 'notion', 'things', 'focusfriend', 'focusmate', 'saner'];
let pass = 0, fail = 0;
const ok = (cond, name, detail = '') => { if (cond) pass++; else { fail++; console.log('FAIL', name, detail); } };

(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 1000 } });
  const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(URL); await p.waitForTimeout(2500);

  // 1. nothing is generated before Create
  ok((await p.locator('.card').count()) === 0, 'no Shorts before Create');

  // 2. rows: 5 focus + 4 students + 4 cleaning = exactly 13, per topic
  await p.evaluate(() => { rows = [{ n: 5, angle: 'focus', format: 'mix', size: 0 }, { n: 4, angle: 'students', format: 'mix', size: 0 }, { n: 4, angle: 'mess', format: 'mix', size: 0 }]; renderRows(); });
  ok((await p.textContent('#create')).includes('13'), 'Create button shows the total');
  await p.click('#create'); await p.waitForTimeout(800);
  const topics = await p.$$eval('.card .meta span:last-child', (els) => els.map((e) => e.textContent));
  ok(topics.length === 13, 'exactly 13 Shorts made', topics.length);
  const count = (t) => topics.filter((x) => x === t).length;
  ok(count('Focus') === 5 && count('Students') === 4 && count('Cleaning & messy home') === 4, 'right number per topic', JSON.stringify(topics));

  // 3. a second Create replaces the batch instead of piling up
  await p.evaluate(() => { rows = [{ n: 2, angle: 'sleep', format: 'applist', size: 3 }]; renderRows(); });
  await p.click('#create'); await p.waitForTimeout(500);
  ok((await p.locator('.card').count()) === 2, 'second Create replaces the first batch');

  // 4. planning rules, every topic x format x size, many times
  const report = await p.evaluate((COMP) => {
    const issues = [];
    const formats = ['applist', 'ranking', 'aesthetic'];
    for (const angle of Object.keys(ANGLES)) for (const fmt of formats) for (const size of [0, 3, 4, 5, 6, 7]) for (let k = 0; k < 15; k++) {
      const x = plan({ angle, format: fmt, music: 'auto', hook: '', must: [], size });
      const keys = x.items.map((i) => i.key);
      const fit = TOPIC_APPS[angle];
      const want = Math.min(size || SIZE[fmt], 1 + Object.keys(fit).length);
      if (keys[0] !== 'foco') issues.push(`${angle}/${fmt}: FOCO not first`);
      if (keys.length !== want) issues.push(`${angle}/${fmt}/${size}: ${keys.length} apps, wanted ${want}`);
      if (new Set(keys).size !== keys.length) issues.push(`${angle}: duplicate app ${keys}`);
      keys.slice(1).forEach((key, i) => { if (!fit[key]) issues.push(`${angle}: ${key} does not fit the topic`); else if (x.items[i + 1].job !== fit[key]) issues.push(`${angle}: ${key} job "${x.items[i + 1].job}"`); });
      if (keys.some((kk) => COMP.includes(kk))) issues.push(`${angle}: competitor in list`);
      if (!x.music || !MOODS[angle].includes(x.music.mood)) issues.push(`${angle}: music mood ${x.music && x.music.mood}`);
      if (!ANGLES[angle].broll.some((t) => (FDATA.broll[t] || []).includes(x.broll))) issues.push(`${angle}: footage ${x.broll} not from the topic`);
      if (x.format !== fmt) issues.push(`format ${x.format} != ${fmt}`);
    }
    // cleaning Shorts hold cleaning apps only (plus chores/self-care), never focus or sleep apps
    for (let k = 0; k < 30; k++) { const x = plan({ angle: 'mess', format: 'aesthetic', music: 'auto', hook: '', must: [], size: 6 }); const bad = x.items.slice(1).filter((i) => !['cleaning', 'habits', 'self-care'].includes(FDATA.apps.find((a) => a.key === i.key).cat)); if (bad.length) issues.push('cleaning got ' + bad.map((b) => b.key)); if (x.items.length !== 6) issues.push('cleaning size ' + x.items.length); }
    // must include: chosen apps right after FOCO, even outside the topic
    for (let k = 0; k < 20; k++) {
      const x = plan({ angle: 'sleep', format: 'applist', music: 'none', hook: '', must: ['duolingo', 'forest'], size: 3 });
      const keys = x.items.map((i) => i.key).join(',');
      if (keys !== 'foco,duolingo,forest') issues.push('must include gave ' + keys);
      if (x.music) issues.push('silent still has music');
    }
    // own hook is used
    const h = plan({ angle: 'work', format: 'ranking', music: 'auto', hook: 'My own hook?', must: [], size: 0 });
    if (h.hook !== 'My own hook?') issues.push('own hook ignored');
    return issues;
  }, COMPETITORS);
  ok(report.length === 0, 'planning rules (topic fit, sizes, FOCO first, music, footage, must include)', '\n  ' + [...new Set(report)].slice(0, 15).join('\n  '));

  // 5. description: FOCO block + both store links at the top and again at the end, every app linked, credit
  const desc = await p.evaluate(() => { const x = plan({ angle: 'focus', format: 'applist', music: 'auto', hook: '', must: [], size: 5 }); return { d: description(x), x }; });
  const d = desc.d;
  ok(d.indexOf('📲 #1 FOCO') > -1 && d.indexOf('📲 #1 FOCO') < d.indexOf('📋'), 'FOCO block before the list');
  ok((d.match(/apps\.apple\.com\/app\/id6762489184/g) || []).length === 2 && (d.match(/com\.adiben\.foco/g) || []).length === 2, 'FOCO store links at top and end');
  ok(desc.x.items.slice(1).every((i) => d.includes('id' + i.ios)), 'every other app has its store link');
  ok(d.includes('Kevin MacLeod'), 'music credit present');
  ok(!/—/.test(d) && !/free trial|free to download|free version/i.test(d), 'no em dash, no free claims');

  // 6. every frame of every format draws without errors, end card included
  const drawErr = await p.evaluate(() => {
    const cv = document.createElement('canvas'); cv.width = 1080; cv.height = 1920; const ctx = cv.getContext('2d');
    try { for (const fmt of ['applist', 'ranking', 'aesthetic']) for (const size of [3, 7]) { const x = plan({ angle: 'mood', format: fmt, music: 'auto', hook: '', must: [], size }); for (let f = 0; f < duration(x); f += 7) draw(ctx, x, f, null); } return null; } catch (e) { return e.message; }
  });
  ok(!drawErr, 'all frames draw', drawErr || '');

  // 6b. Download really records a file and hands it over (fake downloads capability, the rest is real)
  await p.evaluate(() => { window.claude = { use: async (n) => (n === 'downloads' ? { save: async ({ filename, data }) => { window.__saved = { filename, size: data.size, type: data.type }; } } : null) }; });
  await p.evaluate(() => { rows = [{ n: 1, angle: 'focus', format: 'applist', size: 3 }]; renderRows(); });
  await p.click('#create'); await p.waitForTimeout(800);
  const t0 = Date.now();
  await p.click('.card .dl');
  await p.waitForFunction(() => window.__saved || document.querySelector('.card .dl').textContent.includes('Download'), null, { timeout: 60000 }).catch(() => {});
  await p.waitForFunction(() => window.__saved, null, { timeout: 60000 }).catch(() => {});
  const saved = await p.evaluate(() => window.__saved);
  ok(saved && saved.size > 100000, 'Download records a real video file', JSON.stringify(saved));
  console.log('  export took', Math.round((Date.now() - t0) / 1000), 's ->', saved && saved.filename, saved && Math.round(saved.size / 1024) + ' KB', saved && saved.type);
  ok((await p.textContent('.card .dl')).includes('Download'), 'button returns to normal after saving');

  // 7. order tab
  await p.click('[data-tab=order]'); await p.waitForTimeout(400);
  ok((await p.locator('.fcard').count()) === 5, 'order tab shows the 5 formats');

  ok(errs.length === 0, 'no page errors', errs.join(' | '));
  console.log(`\n${pass} passed, ${fail} failed`);
  await b.close(); process.exit(fail ? 1 : 0);
})();
