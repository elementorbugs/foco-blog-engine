// The Hebrew stopwatch page /he/stopper/. Hebrew only: there is no English stopwatch, so no hreflang pair.
// It borrows the timer page's shell (bar, styles, footer) and swaps the page body and the script.
// Targets "סטופר" (8,100 a month in Israel), "שעון עצר" (6,600) and "סטופר אונליין" (880), 2026-12-31.
const fs = require('fs');
const path = require('path');
const T = require('./strings-timer.js');
const S = 'https://www.tryfoco.com';
const a = (u, t) => '<a href="' + S + u + '">' + t + '</a>';
const ext = (u, t) => '<a href="' + u + '" target="_blank" rel="noopener">' + t + '</a>';

const seo = {
  title: 'סטופר אונליין: שעון עצר חינם על המסך, עם הקפות | פוקו',
  description: 'סטופר אונליין חינמי בעברית: מתחילים, עוצרים, מודדים הקפות ומעתיקים את התוצאות. שעון עצר במסך מלא, למחשב ולטלפון, בלי הרשמה ובלי להתקין.',
};

const steps = [
  ['<circle class="st-mini-ring" r="86"/><path d="M-22 -34 L38 0 L-22 34 Z" fill="#fff"/>', 'מתחילים', 'לוחצים על "התחלה" או על מקש הרווח. הטבעת מתמלאת פעם אחת בכל דקה.'],
  ['<circle class="st-mini-ring" r="86"/><path class="st-mini-arc" d="M0 -86 A86 86 0 0 1 86 0"/><text class="st-mini-s" text-anchor="middle" y="-14">1 · 00:42</text><text class="st-mini-s" text-anchor="middle" y="16">2 · 00:39</text><text class="st-mini-s" text-anchor="middle" y="46">3 · 00:45</text>', 'מסמנים הקפות', 'כל לחיצה על "הקפה" שומרת את הזמן, והסטופר ממשיך לרוץ.'],
  ['<circle class="st-mini-ring" r="86"/><path class="st-mini-arc" d="M0 -86 A86 86 0 1 1 -74.5 -43"/><rect x="-26" y="-32" width="18" height="64" rx="4" fill="#fff"/><rect x="8" y="-32" width="18" height="64" rx="4" fill="#fff"/>', 'עוצרים או ממשיכים', 'עוצרים להפסקה וממשיכים מאותה נקודה, בלי לאבד את מה שכבר מדדתם.'],
  ['<circle class="st-mini-ring" r="86"/><text class="st-mini-t" text-anchor="middle" y="14">00:00</text>', 'מעתיקים ומאפסים', 'מעתיקים את ההקפות לגיליון או להודעה, ולוחצים על "איפוס" כדי להתחיל מחדש.'],
];

const faq = [
  ['הסטופר הזה חינמי?', 'כן. הוא חינמי, בלי הרשמה, בלי פרסומות ובלי הגבלה על מספר השימושים.'],
  ['מה ההבדל בין סטופר לשעון עצר?', 'אין הבדל. שעון עצר הוא השם העברי וסטופר הוא השם המדובר. שניהם סופרים קדימה מאפס ומראים כמה זמן עבר.'],
  ['הסטופר ממשיך לרוץ כשעוברים ללשונית אחרת?', 'כן. הזמן מחושב לפי שעון המכשיר, ולכן הוא נשאר נכון גם ברקע. הזמן מופיע גם בכותרת הלשונית.'],
  ['מה קורה אם סגרתי את העמוד בטעות?', 'הזמן וההקפות נשמרים בדפדפן שלכם. פותחים את העמוד שוב באותו מכשיר ובאותו דפדפן, והכול שם. אם הסטופר רץ כשסגרתם, גם הזמן שעבר בינתיים נספר. בגלישה בסתר זה לא נשמר.'],
  ['אפשר להציג את הסטופר במסך מלא?', 'כן. לוחצים על כפתור המסך המלא או על המקש F. מתאים למקרן, ללוח חכם או למסך שני.'],
  ['איך מודדים הקפות?', 'לוחצים על "הקפה" או על המקש L בזמן שהסטופר רץ. ברשימה רואים את הזמן של כל הקפה ואת הזמן הכולל, ומשלוש הקפות ומעלה מסומנות גם ההקפה הכי מהירה והכי איטית.'],
  ['יש סטופר שסופר לאחור?', 'ספירה לאחור עושים עם טיימר. ב' + a('/he/timer/', 'טיימר הוויזואלי שלנו') + ' בוחרים כמה דקות רוצים, ובסוף מתנגן צליל.'],
  ['עד כמה הסטופר מדויק?', 'הוא מציג מאיות שנייה, אבל זמן התגובה של האצבע משפיע יותר מהן. ללימודים, לאימון ולבישול זה מספיק. לתחרות רשמית צריך ציוד מדידה ייעודי.'],
];

const len = [[1, 'דקה'], [2, '2 דקות'], [3, '3 דקות'], [5, '5 דקות'], [10, '10 דקות'], [15, '15 דקות'], [20, '20 דקות'], [25, '25 דקות'], [30, '30 דקות'], [45, '45 דקות'], [60, '60 דקות']];

function hero() {
  let ticks = '';
  for (let i = 0; i < 60; i++) ticks += '<line' + (i % 5 ? '' : ' class="st-big"') + ' y1="-' + (i % 5 ? 86 : 83) + '" y2="-90" transform="rotate(' + i * 6 + ')"/>';
  return `<section class="vt-hero" aria-labelledby="vt-h1">
  <div class="vt-wrap vt-hero-in">
    <div class="vt-hero-text">
      <span class="vt-eyebrow">כלי חינמי</span>
      <h1 id="vt-h1"><span class="vt-line">סטופר אונליין</span> <span class="vt-line vt-accent">שרואים מרחוק.</span></h1>
      <p class="vt-lede">שעון עצר עם הקפות ומסך מלא. לוחצים על "התחלה" והוא רץ, במחשב ובטלפון. חינם, בלי הרשמה.</p>
      <label class="vt-step-label" for="vt-step">מה אתם מודדים? (לא חובה)</label>
      <input class="vt-step" id="vt-step" type="text" maxlength="48" autocomplete="off" placeholder="לענות על כל המיילים">
      <div class="st-guess-row"><label for="st-guess">כמה דקות זה ייקח, לדעתכם?</label><input id="st-guess" type="number" min="1" max="999" inputmode="numeric" placeholder="10"></div>
    </div>
    <div class="vt-device-wrap">
      <div class="vt-device" id="vt-stage" translate="no">
        <div class="vt-corner"><button class="vt-icon" id="vt-set-btn" type="button" aria-label="הגדרות סטופר" aria-expanded="false" aria-controls="vt-settings"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/></svg></button><button class="vt-icon" id="vt-full-btn" type="button" aria-label="מסך מלא"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg></button></div>
        <div class="vt-disc-wrap">
          <svg class="st-ring" viewBox="-104 -104 208 208" aria-hidden="true"><defs><linearGradient id="stGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7C3AED"/><stop offset="1" stop-color="#A78BFA"/></linearGradient></defs><circle class="st-track" r="97"/><circle class="st-arc" id="st-arc" r="97" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100" transform="rotate(-90)"/><g class="st-ticks">${ticks}</g><g id="st-hand"><circle class="st-hand" cy="-97" r="5"/></g></svg>
          <div class="vt-hub-text">
            <img class="vt-mascot" src="${S}/wp-content/uploads/2026/10/foco-foco-focus.png" alt="" width="120" height="120">
            <div id="st-time" role="timer" aria-live="off" aria-label="הזמן שעבר"><span id="st-main">00:00</span><span id="st-cs">.00</span></div>
            <span class="st-task" id="st-task"></span>
          </div>
        </div>
        <div class="vt-controls"><button class="vt-btn vt-btn-go" id="st-go" type="button">התחלה</button><button class="vt-btn" id="st-lap" type="button" hidden>הקפה</button><button class="vt-btn" id="st-reset" type="button" hidden>איפוס</button></div>
        <p class="st-line" id="st-line">רווח להתחלה ולעצירה, L להקפה, R לאיפוס אחרי עצירה</p>
        <div class="st-laps" id="st-laps" hidden>
          <div class="st-laps-head"><span>ההקפה הנוכחית: <span id="st-cur" dir="ltr">00:00</span></span><button class="st-copy" id="st-copy" type="button">העתקה</button></div>
          <div class="st-scroll" tabindex="0" role="region" aria-label="רשימת ההקפות"><table><thead><tr><th scope="col">הקפה</th><th scope="col">זמן</th><th scope="col">סך הכול</th></tr></thead><tbody id="st-list"></tbody></table></div>
        </div>
        <div class="vt-sheet" id="vt-settings" role="dialog" aria-label="הגדרות סטופר" hidden>
          <div class="vt-sheet-head"><p>הגדרות</p><button type="button" class="vt-sheet-done" id="vt-sheet-done">סיימתי</button></div>
          <div class="vt-group"><label class="vt-row"><span>להציג מאיות שנייה</span><input type="checkbox" class="vt-ios" id="st-o-cs" checked></label><label class="vt-row"><span>להשאיר את המסך דולק</span><input type="checkbox" class="vt-ios" id="st-o-awake"></label></div>
          <div class="vt-group"><label class="vt-row"><span>צליל שמזכיר שהזמן עובר</span><select id="st-o-beep"><option value="0">בלי צליל</option><option value="1">כל דקה</option><option value="5">כל 5 דקות</option><option value="10">כל 10 דקות</option><option value="15">כל 15 דקות</option></select></label></div>
        </div>
        <p class="vt-live vt-sr" id="vt-live" aria-live="polite"></p>
        <noscript><p class="vt-noscript">צריך להפעיל JavaScript כדי שהסטופר יעבוד.</p></noscript>
      </div>
    </div>
  </div>
</section>`;
}

function article() {
  return `<section class="vt-read" aria-labelledby="st-what-h">
  <div class="vt-wrap vt-read-in">
  <div class="vt-read-col">
    <h2 id="st-what-h">מה זה סטופר ומתי משתמשים בו?</h2>
    <p><strong>סטופר</strong>, או בעברית <strong>שעון עצר</strong>, סופר קדימה מאפס ומראה כמה זמן עבר מרגע שהתחלתם. משתמשים בו כשרוצים לדעת כמה זמן משהו לוקח.</p>
    <p>אם אתם כבר יודעים כמה זמן יש לכם ורוצים צליל בסוף, אתם צריכים ${a('/he/timer/', 'טיימר')}.</p>

    <h2 id="st-vs-h">סטופר או טיימר: מה מתאים לכם?</h2>
    <div class="st-cmp-wrap"><table class="st-cmp"><thead><tr><th scope="col">&nbsp;</th><th scope="col">סטופר</th><th scope="col">טיימר</th></tr></thead><tbody>
      <tr><th scope="row">איך סופר</th><td>קדימה, מאפס</td><td>לאחור, מהזמן שבחרתם</td></tr>
      <tr><th scope="row">על מה עונה</th><td>כמה זמן זה לקח?</td><td>כמה זמן נשאר?</td></tr>
      <tr><th scope="row">מתי נגמר</th><td>כשאתם עוצרים</td><td>לבד, עם צליל</td></tr>
      <tr><th scope="row">דוגמאות לשימוש</th><td>תרגול, ריצה, בדיקה כמה זמן לוקחת משימה</td><td>הפסקה, בישול, מבחן, התחלה של משימה תקועה</td></tr>
    </tbody></table></div>

    <h2 id="st-len-h">מחפשים סטופר ל-5 או ל-10 דקות?</h2>
    <p>כשיודעים מראש את הזמן, נוח יותר עם ספירה לאחור. בוחרים כמה זמן ולוחצים על "התחלה":</p>
    <p class="vt-lengths">${len.map(([n, t]) => a('/he/timer/' + n + '-minute/', t)).join('')}</p>

    <h2 id="st-guess-h">למה כדאי לנחש כמה זמן זה ייקח?</h2>
    <p>כי רובנו מנחשים פחות מדי. במחקר משנת 1994, סטודנטים העריכו שיסיימו את עבודת הגמר שלהם בתוך 34 יום בממוצע. בפועל זה לקח להם בערך 56 יום (${ext('https://doi.org/10.1037/0022-3514.67.3.366', 'Journal of Personality and Social Psychology')}).</p>
    <p>לכן יש כאן שדה לניחוש. כותבים כמה דקות זה ייקח לדעתכם, מודדים, וכשעוצרים רואים את ההפרש.</p>
    <p>אחרי כמה מדידות יש לכם מספרים אמיתיים לתכנן לפיהם. זה עוזר במיוחד למי שמתמודד עם ${a('/ivaron-zman/', 'עיוורון זמן')}, ולכל מי שהיום שלו תמיד צפוף יותר ממה שתכנן.</p>

    <h2 id="st-use-h">מה אפשר לעשות עם סטופר אונליין?</h2>
    <h3>לימודים ותרגול למבחן</h3>
    <p>מודדים כמה זמן לוקחת כל שאלה: לוחצים על "הקפה" בסוף כל אחת, ורואים איפה נתקעתם. זה מתאים גם לתרגול לפסיכומטרי בבית. מה מותר להכניס לבחינה עצמה, בודקים בהנחיות של המרכז הארצי לבחינות ולהערכה.</p>
    <h3>משימות בעבודה ובבית</h3>
    <p>כמה זמן באמת לוקח לענות על המיילים, לקפל כביסה או להכין הצעת מחיר? מודדים פעם אחת, ואז משבצים ב${a('/yoman-mesimot/', 'יומן המשימות')} זמן שמתאים למציאות.</p>
    <h3>אימון וריצה</h3>
    <p>כל סיבוב או סט הוא הקפה. בסוף מעתיקים את הרשימה ושומרים אותה איפה שנוח לכם.</p>
    <h3>כיתה, משחקים ומצגת</h3>
    <p>מעבירים למסך מלא על הלוח או על המקרן. במצגת אפשר להוסיף קישור לעמוד הזה ולפתוח אותו בלחיצה, או להשאיר את הסטופר על מסך שני.</p>

    <h2 id="st-keys-h">אילו קיצורי מקלדת יש?</h2>
    <div class="st-cmp-wrap"><table class="st-cmp"><thead><tr><th scope="col">מקש</th><th scope="col">מה הוא עושה</th></tr></thead><tbody>
      <tr><th scope="row">רווח</th><td>התחלה, עצירה והמשך</td></tr>
      <tr><th scope="row">L</th><td>הקפה</td></tr>
      <tr><th scope="row">R</th><td>איפוס, כשהסטופר עצור</td></tr>
      <tr><th scope="row">F</th><td>מסך מלא</td></tr>
    </tbody></table></div>
    <p>המקשים עובדים גם כשהמקלדת בעברית.</p>
  </div>
  </div>
</section>`;
}

function prepare(html) {
  const cut = (from, to, by) => { const i = html.indexOf(from); const j = html.indexOf(to, i); if (i < 0 || j < 0) throw new Error('stopper: not found: ' + from); html = html.slice(0, i) + by + html.slice(j); };
  const how = '\n\n<section class="vt-how vt-dark" aria-labelledby="vt-how-h">\n  <div class="vt-wrap">\n    <h2 class="vt-h2 vt-center" id="vt-how-h">איך משתמשים <span class="vt-accent">בסטופר?</span></h2>\n    <ol class="vt-steps">'
    + steps.map(([svg, h, p], i) => '<li><div class="vt-step-fig"><svg viewBox="-110 -110 220 220" aria-hidden="true">' + svg + '</svg></div><span class="vt-num">' + (i + 1) + '</span><h3>' + h + '</h3><p>' + p + '</p></li>').join('') + '</ol>\n  </div>\n</section>\n\n';
  const items = faq.map(([q, t], i) => '<h3 class="vt-faq-h"><button class="vt-faq-q" type="button" aria-expanded="false" aria-controls="vt-faq-a' + i + '" id="vt-faq-q' + i + '">' + q + '</button></h3><div class="vt-faq-a" id="vt-faq-a' + i + '" role="region" aria-labelledby="vt-faq-q' + i + '"><p>' + t + '</p></div>').join('');
  const faqHtml = '\n\n<section class="vt-faq vt-dark" aria-labelledby="vt-faq-h">\n  <div class="vt-wrap vt-faq-in">\n    <div class="vt-faq-list">\n      <h2 class="vt-h2" id="vt-faq-h">שאלות <span class="vt-accent">ותשובות.</span></h2>\n      <div id="vt-faq-items">' + items + '</div>\n    </div>\n    <div class="vt-faq-pane" id="vt-faq-pane"></div>\n  </div>\n</section>\n\n';
  cut('<section class="vt-hero"', '<section class="vt-cta', hero() + how + article() + faqHtml);
  // closing section: own headline, Hebrew app image, own store campaign
  const swap = (re, to) => { if (!re.test(html)) throw new Error('stopper: not found: ' + re); html = html.replace(re, () => to); };
  swap(/<h2 class="vt-h2" id="vt-cta-h">[\s\S]*?<\/h2>\s*<p>[\s\S]*?<\/p>/, '<h2 class="vt-h2" id="vt-cta-h">יודעים כמה זמן זה לוקח, <span class="vt-accent">ועדיין קשה להתחיל?</span></h2>\n      <p>פוקו הוא יצור חמוד שיעזור לכם להתחיל. הוא מפרק את המשימה לצעדים קטנים עם זמן, שם אותם ביומן ונשאר איתכם, עם מוזיקה רגועה, עד שמסיימים. האפליקציה בעברית ובאנגלית.</p>');
  swap(/<figure class="vt-cta-fig">[\s\S]*?<\/figure>/, '<figure class="vt-cta-fig"><img src="' + S + '/wp-content/uploads/2026/12/foco-baner-ivrit-2.webp" alt="אפליקציית פוקו בעברית: יומן עם משימות, הכנת מצגת שמפורקת לצעדים עם זמן, ובחירת מוזיקה לריכוז" loading="lazy"></figure>');
  if (!html.includes('utm_campaign%3Dvisual-timer')) throw new Error('stopper: store campaign not found');
  html = html.split('utm_campaign%3Dvisual-timer').join('utm_campaign%3Dhe-stopper');
  // the timer's preset, FAQ and engine scripts give way to the stopwatch engine
  html = html.replace(/<script>\s*window\.VT_[\s\S]*?<\/script>/g, '');
  let hit = 0;
  html = html.replace(/<script>\/\/ FOCO visual timer engine[\s\S]*?<\/script>/, () => { hit++; return '<script>' + fs.readFileSync(path.join(__dirname, 'stopper-engine.js'), 'utf8') + '</script>'; });
  if (!hit) throw new Error('stopper: timer engine not found');
  return html;
}

const plain = (t) => t.replace(/<[^>]+>/g, '');
const url = S + '/he/stopper/';
const schema = [
  { '@context': 'https://schema.org', '@type': 'WebApplication', name: 'סטופר אונליין של פוקו', url, inLanguage: 'he', description: seo.description, applicationCategory: 'UtilitiesApplication', operatingSystem: 'Any', browserRequirements: 'Requires JavaScript', isAccessibleForFree: true, offers: { '@type': 'Offer', price: '0', priceCurrency: 'ILS' }, publisher: { '@id': S + '/#organization' } },
  { '@context': 'https://schema.org', '@type': 'FAQPage', inLanguage: 'he', mainEntity: faq.map(([q, t]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: plain(t) } })) },
  { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'פוקו', item: S + '/he/' }, { '@type': 'ListItem', position: 2, name: 'סטופר אונליין', item: url }] },
];

module.exports = { prepare, strings: { seo, schema, ogImage: ['https://www.tryfoco.com/wp-content/uploads/2026/12/foco-og-stopper.png', 'סטופר אונליין של פוקו מציג 14:23, לצד הכותרת סטופר אונליין שרואים מרחוק'], css: 'stopper.css', keepAsIs: T.keepAsIs.concat(['L', 'R', 'F', 'Journal of Personality and Social Psychology', ').']), attrs: T.attrs, svgText: T.svgText, shared: T.text, text: {} } };
