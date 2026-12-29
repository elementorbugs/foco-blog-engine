// Uploads the ADHD visual schedule PDFs (Letter + A4) + mascot-free preview JPGs to WP media.
// Usage: node upload-visual-schedule-assets.js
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
  { file: 'printable/adhd-visual-schedule-foco.pdf', name: 'adhd-visual-schedule-template-foco.pdf', type: 'application/pdf', title: 'ADHD Visual Schedule Templates, US Letter (FOCO)', alt: 'Free printable ADHD visual schedule templates for adults and kids, US Letter PDF' },
  { file: 'printable/adhd-visual-schedule-foco-a4.pdf', name: 'adhd-visual-schedule-template-foco-a4.pdf', type: 'application/pdf', title: 'ADHD Visual Schedule Templates, A4 (FOCO)', alt: 'Free printable ADHD visual schedule templates for adults and kids, A4 PDF' },
  { file: 'printable/visual-schedule-preview-1.jpg', name: 'adhd-visual-schedule-template-adults.jpg', type: 'image/jpeg', title: 'ADHD visual schedule template for adults', alt: 'Blank ADHD visual schedule for adults with morning, midday, afternoon and evening blocks and 15-minute buffers' },
  { file: 'printable/visual-schedule-preview-2.jpg', name: 'adhd-visual-schedule-example-work-from-home.jpg', type: 'image/jpeg', title: 'ADHD visual schedule example: work-from-home day', alt: 'Filled-in ADHD visual schedule example for a work-from-home day with icons, times and a first tiny step under hard tasks' },
  { file: 'printable/visual-schedule-preview-3.jpg', name: 'adhd-visual-schedule-kids-morning-routine.jpg', type: 'image/jpeg', title: 'ADHD visual schedule for kids: morning routine', alt: 'Kids ADHD visual schedule for the morning routine with nine picture cards and stars to color in' },
  { file: 'printable/visual-schedule-preview-4.jpg', name: 'adhd-visual-schedule-kids-after-school-bedtime.jpg', type: 'image/jpeg', title: 'ADHD visual schedule for kids: after school and bedtime', alt: 'Kids ADHD visual schedule for after school and bedtime routines with picture steps' },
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
