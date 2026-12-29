// Builds posts-new/post-day-to-day-planner-app.html (new page /day-to-day-planner-app/, 2026-10-20) from the .src.html:
// fills {{GRID}} with the "which planner fits how you plan" cards (scripts/visual-components.js) and appends the
// JSON-LD @graph (ItemList of the 8 apps + FAQPage built from the visible FAQ, so they always match).
// Then lint: node tasks/review-format/lint.js posts-new/post-day-to-day-planner-app.html
const fs = require('fs');
const path = require('path');
const { style, gridHtml } = require('./scripts/visual-components');

const src = fs.readFileSync(path.join(__dirname, 'posts-new', 'post-day-to-day-planner-app.src.html'), 'utf8');

const GRID = gridHtml([
  { emoji: '🕘', head: 'You think in time', text: 'You picture the day as hours and blocks.', fix: 'Structured or Google Calendar', bg: '#DBEAFE', ink: '#1E40AF' },
  { emoji: '📝', head: 'You think in lists', text: 'You start from a to-do list and sort it into days.', fix: 'TickTick, Todoist or Any.do', bg: '#FEF3C7', ink: '#92400E' },
  { emoji: '🌈', head: 'You want it gentle', text: 'Busy screens stress you out and you like seeing the day as pictures.', fix: 'Tiimo or Ellie', bg: '#EDE4FF', ink: '#5B21B6' },
  { emoji: '🧊', head: 'You plan, then freeze', text: "The plan is fine. Starting the first task is what doesn't happen.", fix: 'FOCO', bg: '#FFE4D6', ink: '#9A3412' },
], 2);

const APPS = [
  ['FOCO', 'iOS, Android', 'https://www.tryfoco.com/', '$59 per year with a 7-day free trial, or $9 per month'],
  ['Structured', 'iOS, macOS, Android, Web', 'https://structured.app/', 'Free to start; Pro price shown in the app'],
  ['Tiimo', 'iOS, Android, Web', 'https://www.tiimoapp.com/', 'Free version on mobile; Pro price varies by location'],
  ['TickTick', 'iOS, Android, Web, macOS, Windows', 'https://ticktick.com/', 'Free plan; Premium $49.99 per year'],
  ['Todoist', 'iOS, Android, Web, macOS, Windows', 'https://www.todoist.com/', 'Free plan; Pro $6.99 per month or $59.99 per year on the US App Store'],
  ['Google Calendar', 'iOS, Android, Web', 'https://calendar.google.com/', 'Free for personal use'],
  ['Any.do', 'iOS, Android, Web, macOS, Windows', 'https://www.any.do/', 'Free personal plan; Premium $4.99 per month billed yearly or $7.99 monthly'],
  ['Ellie', 'iOS, macOS, Windows, Web', 'https://ellieplanner.com/', 'Free plan; Pro $9.99 per month or $99.99 per year on the US App Store'],
];

const faq = src.split('<h2>FAQ</h2>')[1].split('<h2')[0];
const qs = [...faq.matchAll(/<h3>([\s\S]*?)<\/h3>\s*<p>([\s\S]*?)<\/p>/g)].map(m => ({
  '@type': 'Question', name: m[1].trim(),
  acceptedAnswer: { '@type': 'Answer', text: m[2].replace(/<[^>]+>/g, '').trim() },
}));
const ld = {
  '@context': 'https://schema.org',
  '@graph': [
    { '@type': 'ItemList', name: 'Best day planner apps', itemListOrder: 'https://schema.org/ItemListOrderAscending', numberOfItems: APPS.length,
      itemListElement: APPS.map(([name, os, url, desc], i) => ({ '@type': 'ListItem', position: i + 1,
        item: { '@type': 'SoftwareApplication', name, applicationCategory: 'ProductivityApplication', operatingSystem: os, url,
          offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD', description: desc } } })) },
    { '@type': 'FAQPage', mainEntity: qs },
  ],
};

if (!src.includes('{{GRID}}')) throw new Error('{{GRID}} placeholder missing');
const out = style() + '\n' + src.replace('{{GRID}}', () => GRID).trim()
  + `\n\n<!-- wp:html --><script type="application/ld+json">${JSON.stringify(ld)}</script><!-- /wp:html -->\n`;
fs.writeFileSync(path.join(__dirname, 'posts-new', 'post-day-to-day-planner-app.html'), out);
console.log('wrote post-day-to-day-planner-app.html', out.length, 'chars,', qs.length, 'FAQ');
