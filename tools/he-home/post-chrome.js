// Hebrew chrome for the Hebrew blog posts (Adi, 2026-12-19: Hebrew pages link only to Hebrew pages).
// The posts are ordinary WordPress posts, so the theme gives them the English menu, footer, meta line,
// author box, comment form and app bar. deploy.js turns these rules into PHP that rewrites the page
// for the post ids in blog-posts.js. The same rules run in preview-post.js, so a preview shows exactly
// what the snippet will serve.
// Each rule is [pattern, flags, replacement]. Patterns must work in both JS and PHP (PCRE): no lookbehind,
// no named groups, replacements use $1.
const fs = require('fs');
const path = require('path');

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const HE_MONTHS = ['בינואר', 'בפברואר', 'במרץ', 'באפריל', 'במאי', 'ביוני', 'ביולי', 'באוגוסט', 'בספטמבר', 'באוקטובר', 'בנובמבר', 'בדצמבר'];

// the Hebrew menu and footer, taken from the built Hebrew blog page so they never drift apart
function pieces() {
  const he = fs.readFileSync(path.join(__dirname, 'dist', 'blog.html'), 'utf8');
  const nav = he.match(/<nav class="foco-nav"[\s\S]*?<\/nav>/)[0].replace(/ current-menu-item/g, '');
  const footer = he.match(/<footer>[\s\S]*?<\/footer>/)[0];
  const css = fs.readFileSync(path.join(__dirname, 'rtl.css'), 'utf8').replace(/\s*\n\s*/g, ' ');
  return { nav, footer, css: css + ' html[dir=rtl] .saboxplugin-wrap{direction:rtl;text-align:right} html[dir=rtl] #respond{direction:rtl;text-align:right}' };
}

function rules() {
  const { nav, footer, css } = pieces();
  const r = [
    ['<html lang="en-US"', '', '<html lang="he" dir="rtl"'],
    ['<nav class="foco-nav"[\\s\\S]*?<\\/nav>', '', nav],
    ['<footer>[\\s\\S]*?<\\/footer>', '', footer],
    ['<\\/head>', '', '<style id="foco-he">' + css + '</style></head>'],
    // meta line: Hebrew date and name, no English category
    ['(<div class="post-meta">[\\s\\S]*?)<span>·<\\/span>\\s*<span><a href="[^"]*\\/category\\/[^"]*"[^>]*>[^<]*<\\/a><\\/span>', '', '$1'],
    ['<span>ADI BEN ELYAHU<\\/span>', '', '<span>עדי בן אליהו</span>'],
    // author box
    ["alt='ADI BEN ELYAHU'", '', "alt='עדי בן אליהו'"],
    ['<a class="vcard author" href="https:\\/\\/www\\.tryfoco\\.com\\/author\\/adi\\/" rel="author"><span class="fn">ADI BEN ELYAHU<\\/span><\\/a>', '', '<a class="vcard author" href="https://www.tryfoco.com/he/about/" rel="author"><span class="fn">עדי בן אליהו</span></a>'],
    ['(<div class="saboxplugin-desc"><div itemprop="description">)[\\s\\S]*?(<\\/div><\\/div>)', '', '$1<p>עדי בן אליהו היא המייסדת של פוקו ושל RemindHer, אפליקציות שמורידות עומס מהראש ועוזרות למוחות מוצפים להתחיל בקלות.</p>$2'],
    // comment form
    ['Leave a Reply', '', 'השארת תגובה'],
    ['>Cancel reply<', '', '>ביטול<'],
    ['Your email address will not be published\\.', '', 'כתובת המייל לא תפורסם.'],
    ['Required fields are marked', '', 'שדות חובה מסומנים'],
    ['(<label for="comment">)Comment', '', '$1תגובה'],
    ['(<label for="author">)Name', '', '$1שם'],
    ['(<label for="email">)Email', '', '$1מייל'],
    ['(<label for="url">)Website', '', '$1אתר'],
    ['Save my name, email, and website in this browser for the next time I comment\\.', '', 'לשמור את השם, המייל והאתר בדפדפן הזה לתגובה הבאה.'],
    ['value="Post Comment"', '', 'value="שליחת תגובה"'],
    // app bar
    ['aria-label="Get the FOCO app"', '', 'aria-label="להורדת פוקו"'],
    ['(class="fb-x" type="button" aria-label=")Close"', '', '$1סגירה"'],
    ['alt="FOCO app icon"', '', 'alt="האייקון של פוקו"'],
    ['<b>Stuck\\? Take step one\\.<\\/b>', '', '<b>תקועים? מתחילים בצעד אחד.</b>'],
    ['aria-label="Rated ([\\d.]+) out of 5 from (\\d+) ratings on the App Store"', '', 'aria-label="דירוג $1 מתוך 5, מ-$2 דירוגים ב-App Store"'],
    ['FOCO &middot; ADHD Task Planner', '', 'פוקו &middot; יומן משימות לקשב וריכוז'],
    // skip link
    ['>Skip to content<', '', '>דילוג לתוכן<'],
  ];
  MONTHS.forEach((m, i) => r.push(['<span>' + m + ' (\\d{1,2}), (\\d{4})<\\/span>', '', '<span>$1 ' + HE_MONTHS[i] + ' $2</span>']));
  return r;
}

function apply(html) {
  // $1..$9 are filled in by hand, so a $ anywhere else in a replacement stays as it is (PHP does the same)
  for (const [p, f, to] of rules()) html = html.replace(new RegExp(p, 'g' + f), (...g) => to.replace(/\$(\d)/g, (m, n) => g[+n] || ''));
  return html;
}

module.exports = { rules, apply };
