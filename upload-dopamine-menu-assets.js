// Uploads the ADHD dopamine menu PDF + preview JPGs to WP media.
// Usage: node upload-dopamine-menu-assets.js
const fs = require('fs');
const path = require('path');

const env = {};
fs.readFileSync(path.join(__dirname, '.env'), 'utf8').split(/\r?\n/).forEach(l => {
  if (!l || l.trim().startsWith('#')) return;
  const i = l.indexOf('=');
  if (i > 0) env[l.slice(0, i).trim()] = l.slice(i + 1).trim();
});

const HOST = env.WP_HOST.replace(/\/$/, '');
const BASE = HOST.startsWith('http') ? HOST : 'https://' + HOST;
const AUTH = 'Basic ' + Buffer.from(env.WP_USER + ':' + env.WP_APP_PASSWORD).toString('base64');

const FILES = [
  { file: 'printable/adhd-dopamine-menu-template.pdf', name: 'adhd-dopamine-menu-template-foco.pdf', type: 'application/pdf', title: 'ADHD Dopamine Menu Template (FOCO)', alt: 'ADHD dopamine menu free printable template PDF' },
  { file: 'printable/dopamine-menu-preview-1.jpg', name: 'adhd-dopamine-menu-template-preview.jpg', type: 'image/jpeg', title: 'ADHD dopamine menu template preview', alt: 'Printable ADHD dopamine menu template with appetizers, entrees, sides, desserts and specials sections' },
  { file: 'printable/dopamine-menu-preview-2.jpg', name: 'adhd-dopamine-menu-starter-order-preview.jpg', type: 'image/jpeg', title: 'Dopamine menu starter order preview', alt: 'The Starter Order page: four steps that use a dopamine menu to start a task you keep avoiding' },
];

(async () => {
  for (const f of FILES) {
    const buf = fs.readFileSync(path.join(__dirname, f.file));
    const res = await fetch(BASE + '/wp-json/wp/v2/media', {
      method: 'POST',
      headers: {
        Authorization: AUTH,
        'Content-Type': f.type,
        'Content-Disposition': 'attachment; filename="' + f.name + '"',
      },
      body: buf,
    });
    const j = await res.json();
    if (!res.ok) { console.error('FAIL', f.name, res.status, JSON.stringify(j).slice(0, 300)); continue; }
    // set title + alt
    await fetch(BASE + '/wp-json/wp/v2/media/' + j.id, {
      method: 'POST',
      headers: { Authorization: AUTH, 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: f.title, alt_text: f.alt }),
    });
    console.log('OK  id=' + j.id + '  ' + j.source_url);
  }
})();
