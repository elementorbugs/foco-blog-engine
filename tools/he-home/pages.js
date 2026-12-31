// The Hebrew pages. Each is built from the live English page (src) with its own strings file.
//   key      file name in dist/ and the snippet's page map
//   src      the English page as saved by the Page Fetch workflow
//   en       the English URL path (for hreflang and the English switch)
//   path     the Hebrew URL path; slug + parentSlug create the WordPress page
//   menu     label in the Hebrew menu (pages without one stay out of it)
// The Hebrew blog index: the features page shell with its body swapped for post cards.
const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
function blogBody() {
  const posts = require('./blog-posts.js').filter((p) => p.live);
  const cards = posts.map((p) => '<a class="hb-card" href="https://www.tryfoco.com/' + p.slug + '/"><img src="' + p.image + '" alt="' + esc(p.title) + '" loading="lazy" width="1200" height="630"><div class="hb-body"><span class="hb-date">' + p.date + '</span><h2>' + esc(p.title) + '</h2><p>' + esc(p.excerpt) + '</p><span class="hb-more">לקריאה ←</span></div></a>').join('\n');
  return '<style>.hb{background:#faf8ff;color:#1c1530;padding:120px 0 96px;direction:rtl;text-align:right}.hb .hb-in{max-width:1100px;margin:0 auto;padding:0 24px}.hb h1{font-size:clamp(36px,5vw,56px) !important;line-height:1.1 !important;margin:0 0 14px !important;color:#1c1530}.hb .hb-lead{font-size:19px;color:#5b5370;max-width:640px;margin:0 0 48px}.hb-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:28px}.hb-card{display:flex;flex-direction:column;background:#fff;border:1px solid rgba(124,58,237,.14);border-radius:20px;overflow:hidden;text-decoration:none;color:inherit;transition:transform .2s,box-shadow .2s}.hb-card:hover{transform:translateY(-3px);box-shadow:0 14px 34px rgba(124,58,237,.16)}.hb-card img{width:100%;height:auto;aspect-ratio:1200/630;object-fit:cover;display:block}.hb-body{padding:22px 22px 24px;display:flex;flex-direction:column;flex:1}.hb-date{font-size:13px;color:#7d738f;margin-bottom:8px}.hb .hb-card h2{font-size:21px !important;line-height:1.35 !important;margin:0 0 10px !important;padding:0 !important;color:#1c1530;letter-spacing:0 !important}.hb .hb-card p{margin:0 0 18px !important}.hb-card p{font-size:16px;line-height:1.6;color:#5b5370;margin:0 0 18px;flex:1}.hb-more{color:#7C3AED;font-weight:600;font-size:15px}</style>\n<section class="hb"><div class="hb-in"><h1>הבלוג של פוקו</h1><p class="hb-lead">מדריכים על קשב וריכוז, דחיינות וניהול זמן, למי שיודע מה לעשות ומתקשה להתחיל.</p><div class="hb-grid">\n' + cards + '\n</div></div></section>\n';
}
module.exports = [
  {
    key: 'home', src: 'pages-live/4760.rendered.html', en: '/', path: '/he/', slug: 'he', parentSlug: null,
    title: 'FOCO בעברית', menu: 'בית', strings: 'strings.js',
    // "Do I need ADHD?" moves to second place in the FAQ, so visitors without a diagnosis see it early
    prepare(html) {
      // Hebrew headline with its own line breaks (Adi, 2026-12-29); the English h1 has a different shape.
      const line = (t) => '<span style="display:block;white-space:nowrap">' + t + '</span>';
      const h1 = /<h1 style="[^"]*">The ADHD planner that actually gets you [\s\S]*?<\/h1><p class="sub" style="margin:16px 0 0">/;
      if (!h1.test(html)) throw new Error('home: hero headline not found');
      html = html.replace(h1, () => '<h1 style="font-size:clamp(27px,4.6vw,60px) !important;line-height:1.12 !important">' + line('היצור החמוד שיעזור לכם')
        + ' <span class="accent" style="font-size:inherit !important;line-height:inherit !important;display:block !important;margin:0 !important;font-weight:inherit !important">' + line('להתחיל כל משימה תקועה') + ' ' + line('ולשים קץ לדחיינות.') + '</span></h1><p class="sub" style="margin:16px 0 0;text-wrap:balance">');
      const m = html.match(/<details><summary>Do I need ADHD\?<\/summary>[\s\S]*?<\/details>/);
      const first = html.match(/<details open><summary>What is task paralysis\?<\/summary>[\s\S]*?<\/details>/);
      if (!m || !first) throw new Error('home: FAQ items not found for reordering');
      return html.replace(m[0], '').replace(first[0], first[0] + m[0]);
    },
  },
  {
    key: 'about', src: 'pages-live/283.rendered.html', en: '/about/', path: '/he/about/', slug: 'about', parentSlug: 'he',
    title: 'על FOCO', menu: 'על פוקו', strings: 'strings-about.js',
  },
  {
    key: 'get', src: 'pages-live/1152.rendered.html', en: '/get-foco/', path: '/he/get-foco/', slug: 'get-foco', parentSlug: 'he',
    title: 'להורדת FOCO', strings: 'strings-get.js',
  },
  {
    key: 'features', src: 'pages-live/1157.rendered.html', en: '/features/', path: '/he/features/', slug: 'features', parentSlug: 'he',
    title: "הפיצ'רים של FOCO", menu: "פיצ'רים", strings: 'strings-features.js',
  },
  {
    key: 'timer', src: 'pages-live/5565.rendered.html', en: '/visual-timer/', path: '/he/timer/', slug: 'timer', parentSlug: 'he',
    title: 'טיימר אונליין', menu: 'טיימר', strings: 'strings-timer-hub.js',
    // a line to the white noise post, at the end of "how long should I set the timer"
    prepare(html) {
      const next = '<h2 id="vt-vs-h">';
      if (html.split(next).length !== 2) throw new Error('timer: place for the white noise line not found');
      return html.replace(next, () => '<p>הרעשים מסביב מפריעים לכם? הפעילו <a href="https://www.tryfoco.com/raash-lavan/">רעש לבן ברקע</a> לפני שמתחילים את הטיימר.</p><p>רוצים למדוד כמה זמן עבר, ולא כמה נשאר? יש לנו גם <a href="https://www.tryfoco.com/he/stopper/">סטופר אונליין</a>.</p>' + next);
    },
  },
  {
    // The live focus room. Same room and same people as /body-doubling/, only the words are Hebrew.
    // After every room deploy: fetch page 5453 again, rebuild and deploy, or this page keeps the old room code.
    key: 'room', src: 'pages-live/5453.rendered.html', en: '/body-doubling/', path: '/he/focus-room/', slug: 'focus-room', parentSlug: 'he',
    title: 'חדר פוקוס', menu: 'חדר פוקוס', strings: 'strings-room.js',
    prepare(html) {
      const swap = (re, to) => { if (!re.test(html)) throw new Error('room: not found: ' + re); html = html.replace(re, () => to); };
      html = html.replace(/&[lr]dquo;/g, '"').replace(/&rsquo;/g, "'").replace(/&times;/g, '×');
      // the room page has no robots tag; build.js fills this one in
      swap(/<link rel="canonical"/, '<meta name="robots" content="noindex"/><link rel="canonical"');
      // lines that point to English-only pages, and the list of tools: Hebrew pages only
      swap(/<p class="bdr-prose">If even the first step[\s\S]*?<\/p>/, '<p class="bdr-prose">גם הצעד הראשון מרגיש גדול מדי? <a href="https://www.tryfoco.com/shituk-mesimot/">כך שוברים שיתוק משימות</a>.</p>');
      swap(/<p class="bdr-faq-more">[\s\S]*?<\/p>/, '<p class="bdr-faq-more">דוחים שוב ושוב? <a href="https://www.tryfoco.com/dachyanut/">למה דוחים משימות ואיך מתחילים בכל זאת</a>.</p>');
      swap(/<p class="bdr-more-h" id="more-h">[\s\S]*?<\/ul>/, '<p class="bdr-more-h" id="more-h">עוד דברים שעוזרים להתרכז</p><ul>'
        + [['/he/timer/', 'טיימר ויזואלי'], ['/he/timer/25-minute/', 'טיימר 25 דקות'], ['/shitat-pomodoro/', 'שיטת פומודורו'], ['/hesachot-daat/', 'הסחות דעת'], ['/nihul-zman-adhd/', 'ניהול זמן']]
          .map(([u, t]) => '<li><a href="https://www.tryfoco.com' + u + '">' + t + '</a></li>').join('') + '</ul>');
      return html;
    },
  },
  {
    // Hebrew only: no English stopwatch, so no "en" (build and deploy skip hreflang for it)
    key: 'stopper', src: 'pages-live/5565.rendered.html', path: '/he/stopper/', slug: 'stopper', parentSlug: 'he',
    title: 'סטופר אונליין', strings: require('./stopper.js').strings, prepare: require('./stopper.js').prepare,
  },
  {
    key: 'timer-5', src: 'pages-live/5578.rendered.html', en: '/visual-timer/5-minute/', path: '/he/timer/5-minute/', slug: '5-minute', parentSlug: 'timer',
    title: 'טיימר 5 דקות', strings: 'strings-timer-5.js',
  },
  {
    key: 'timer-10', src: 'pages-live/5579.rendered.html', en: '/visual-timer/10-minute/', path: '/he/timer/10-minute/', slug: '10-minute', parentSlug: 'timer',
    title: 'טיימר 10 דקות', strings: 'strings-timer-10.js',
  },
  {
    key: 'blog', src: 'pages-live/1157.rendered.html', en: '/blog/', path: '/he/blog/', slug: 'blog', parentSlug: 'he',
    title: 'הבלוג של פוקו', menu: 'בלוג', strings: 'strings-blog.js',
    prepare(html) {
      // drop the features FAQ schema, then swap everything between the nav and the footer for the post cards
      html = html.replace(/<script type="application\/ld\+json"[^>]*>\s*\{"@context":"https:\/\/schema.org","@type":"FAQPage"[\s\S]*?<\/script>/, '');
      const a = html.indexOf('<div class="blog-single">'); const b = html.indexOf('<footer>');
      if (a < 0 || b < a) throw new Error('blog: page body or footer not found');
      return html.slice(0, a) + blogBody() + html.slice(b);
    },
  },
  // the other timer lengths: one Hebrew page each, text in strings-timer-presets.js
  ...[[1, 5575], [2, 5576], [3, 5577], [15, 5580], [20, 5581], [25, 5582], [30, 5583], [45, 5584], [60, 5585]].map(([n, id]) => ({
    key: 'timer-' + n, src: 'pages-live/' + id + '.rendered.html', en: '/visual-timer/' + n + '-minute/', path: '/he/timer/' + n + '-minute/',
    slug: n + '-minute', parentSlug: 'timer', title: n === 1 ? 'טיימר דקה' : 'טיימר ' + n + ' דקות', strings: require('./strings-timer-presets.js')[n],
  })),
];
