// Renders every planned Short of a day, then writes the approval page.
// node factory/render.js [date=today]  -> factory/days/<date>/<NN>/short.mp4 + factory/days/<date>/queue.html
// Bundles once, then renders each props.json against the bundle (concurrency 4: higher crashed Chrome before).
const fs = require('fs'), path = require('path'); const { execSync } = require('child_process');
const ROOT = __dirname, PROJ = path.join(ROOT, '..');
const date = process.argv[2] || new Date().toISOString().slice(0, 10);
const DAY = path.join(ROOT, 'days', date);
if (!fs.existsSync(DAY)) { console.error('no plan for', date, '- run factory/plan.js first'); process.exit(1); }
const BUNDLE = path.join(ROOT, 'bundle');
console.log('bundling...');
execSync(`npx remotion bundle src/index.ts --out-dir="${BUNDLE}"`, { cwd: PROJ, stdio: 'ignore' });
const dirs = fs.readdirSync(DAY).filter((d) => /^\d\d$/.test(d)).sort();
for (const d of dirs) {
  const dir = path.join(DAY, d), out = path.join(dir, 'short.mp4');
  if (fs.existsSync(out)) { console.log(d, 'already rendered'); continue; }
  console.log(d, 'rendering...');
  execSync(`npx remotion render "${BUNDLE}" FactoryShort "${out}" --props="${path.join(dir, 'props.json')}" --concurrency=4 --timeout=120000 --log=error`, { cwd: PROJ, stdio: 'inherit' });
  execSync(`npx remotion still "${BUNDLE}" FactoryShort "${path.join(dir, 'thumb.jpg')}" --props="${path.join(dir, 'props.json')}" --frame=150 --log=error`, { cwd: PROJ, stdio: 'ignore' });
}
// approval page: watch each, tick the good ones, copy the approve line back to Claude
const cards = dirs.map((d) => {
  const m = JSON.parse(fs.readFileSync(path.join(DAY, d, 'meta.json')));
  return `<div class="c"><video src="${d}/short.mp4" controls preload="metadata" poster="${d}/thumb.jpg"></video>
<label><input type="checkbox" class="ok" value="${d}" checked> <b>#${d}</b> ${m.format} · ${m.angle}</label>
<label style="display:block;font-size:13px;color:#aaa;margin-top:4px"><input type="checkbox" class="mute" value="${d}"> 🔇 make it silent</label><p>${m.title.replace(/</g, '&lt;')}</p></div>`;
}).join('\n');
fs.writeFileSync(path.join(DAY, 'queue.html'), `<!doctype html><meta charset="utf-8"><title>Shorts queue ${date}</title>
<style>body{font-family:system-ui;background:#111;color:#eee;margin:20px}.g{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:18px}
.c{background:#1c1c1e;border-radius:14px;padding:10px}video{width:100%;border-radius:10px;aspect-ratio:9/16;background:#000}p{font-size:13px;color:#aaa;margin:6px 0}
#out{font:16px monospace;background:#000;padding:12px;border-radius:8px;margin:16px 0;user-select:all}button{font-size:16px;padding:10px 18px;border-radius:10px;border:0;background:#e8590c;color:#fff}</style>
<h1>Shorts for ${date}</h1><p>Untick what you don't want, press the button, and paste the line back to Claude.</p>
<div class="g">${cards}</div>
<p><button onclick="document.getElementById('out').textContent='approve ${date}: '+[...document.querySelectorAll('input.ok:checked')].map(x=>x.value).join(',')+((m=>m.length?' | silent: '+m.join(','):'')([...document.querySelectorAll('input.mute:checked')].map(x=>x.value)))">Make the approve line</button></p><div id="out"></div>`);
console.log('queue:', path.join(DAY, 'queue.html'));
