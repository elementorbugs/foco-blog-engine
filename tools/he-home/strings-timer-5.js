// Hebrew page /he/timer/5-minute/ (from /visual-timer/5-minute/). Target: "טיימר 5 דקות". Draft for Adi's review.
const T = require('./strings-timer.js');
const EN = ' (באנגלית)';
module.exports = {
  seo: {
    title: 'טיימר 5 דקות: טיימר ויזואלי אונליין בחינם | פוקו',
    description: 'טיימר 5 דקות חינמי שרואים בעיניים: הצבע מתכווץ ככל שהדקות עוברות. להתחיל משימה, להפסקה קצרה או לכיתה. בלי הרשמה.',
  },
  keepAsIs: T.keepAsIs, attrs: T.attrs, svgText: T.svgText, jsReplace: T.jsReplace,
  text: Object.assign({}, T.text, require('./strings-timer-lengths.js'), {
    '5 minute': 'טיימר 5 דקות',
    'visual timer.': 'ויזואלי.',
    'A free five minute visual timer: the colour shrinks as the five minutes pass. The easiest way to start something you have been putting off.': 'טיימר ויזואלי חינמי של חמש דקות: הצבע מתכווץ ככל שהדקות עוברות. הדרך הכי קלה להתחיל משהו שדחיתם.',
    'What is a 5 minute timer good for?': 'למה טוב טיימר של 5 דקות?',
    'Starting a task you are stuck on': 'להתחיל משימה שנתקעתם בה',
    'A five-minute tidy or kitchen reset': 'סידור מהיר או ניקוי מטבח של חמש דקות',
    'A short break between focus sessions': 'הפסקה קצרה בין סשנים של ריכוז',
    'Countdowns in class before the next activity': 'ספירה לאחור בכיתה לפני הפעילות הבאה',
    'Why do 5 minutes work so well for getting started?': 'למה 5 דקות עובדות כל כך טוב כדי להתחיל?',
    'Five minutes feels doable even on a bad day, so it lowers the wall that makes starting hard. Once you are moving, keeping going is usually easier, and you can press Keep going +5.': 'חמש דקות מרגישות אפשריות גם ביום רע, אז הן מנמיכות את החומה שהופכת את ההתחלה לקשה. אחרי שמתחילים לזוז, בדרך כלל קל יותר להמשיך, ואפשר ללחוץ "ממשיכים 5+".',
    'More in our': 'עוד במדריך',
    '5-minute timer for ADHD guide': 'טיימר 5 הדקות להפרעת קשב' + EN,
    'and on': 'ועל',
    'ADHD task paralysis': 'שיתוק משימות' + EN,
    'How do I set a 5 minute visual timer?': 'איך מכוונים טיימר ויזואלי של 5 דקות?',
    'It is already set: press Start. To change it, tap another preset, drag around the circle or type a time.': 'הוא כבר מכוון: לוחצים התחלה. כדי לשנות, לוחצים על זמן אחר, גוררים סביב העיגול או מקלידים זמן.',
    'Is a 5 minute timer good for ADHD?': 'טיימר של 5 דקות טוב להפרעת קשב?',
    'Many people with ADHD find a short, visible block makes it easier to start. It is a tool, not a treatment, and works best with one small, clear step.': 'הרבה אנשים עם הפרעת קשב מגלים שבלוק קצר וגלוי מקל להתחיל. זה כלי, לא טיפול, והוא עובד הכי טוב עם צעד אחד קטן וברור.',
    'Can I make it a 5 minute break timer?': 'אפשר להפוך אותו לטיימר הפסקה של 5 דקות?',
    'Yes. Name the step Break, or turn on Pomodoro rounds so a 5-minute break follows each focus session automatically.': 'כן. כותבים "הפסקה" בתור הצעד, או מפעילים סבבי פומודורו כך שהפסקה של 5 דקות תבוא אוטומטית אחרי כל סשן ריכוז.',
    'Can I use it full screen in a classroom?': 'אפשר להשתמש בו במסך מלא בכיתה?',
    'Yes. Press F or the full-screen button and hide the numbers for younger children.': 'כן. לוחצים F או על כפתור המסך המלא, ומסתירים את המספרים לילדים קטנים.',
    'Does the tab show the time left?': 'הלשונית מראה כמה זמן נשאר?',
    'Yes. The tab title and its small icon count down, so you can see it from another tab.': 'כן. כותרת הלשונית והאייקון הקטן שלה סופרים לאחור, כך שרואים את זה גם מלשונית אחרת.',
  }),
};
