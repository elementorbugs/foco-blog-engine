// Hebrew page /he/timer/10-minute/ (from /visual-timer/10-minute/). Target: "טיימר 10 דקות". Draft for Adi's review.
const T = require('./strings-timer.js');
const EN = ' (באנגלית)';
module.exports = {
  seo: {
    title: 'טיימר 10 דקות: טיימר ויזואלי אונליין בחינם | פוקו',
    description: 'טיימר 10 דקות חינמי שרואים בעיניים: ספרינט קצר שאפשר באמת לסיים. כותבים את המשימה, לוחצים התחלה ורואים את הצבע נעלם. בלי הרשמה.',
  },
  keepAsIs: T.keepAsIs, attrs: T.attrs, svgText: T.svgText, jsReplace: T.jsReplace,
  text: Object.assign({}, T.text, require('./strings-timer-lengths.js'), {
    '10 minute': 'טיימר 10 דקות',
    'visual timer.': 'ויזואלי.',
    'A free ten minute visual timer: a short sprint you can actually finish. Name the task, press Start, watch the colour go.': 'טיימר ויזואלי חינמי של עשר דקות: ספרינט קצר שאפשר באמת לסיים. כותבים את המשימה, לוחצים התחלה ורואים את הצבע נעלם.',
    'What is a 10 minute timer good for?': 'למה טוב טיימר של 10 דקות?',
    'A short sprint on email or admin': 'ספרינט קצר על מיילים או סידורים',
    'A ten-minute room reset': 'סידור חדר של עשר דקות',
    'Reading a few pages before bed': 'לקרוא כמה עמודים לפני השינה',
    'Classroom activities and group work': 'פעילויות בכיתה ועבודה בקבוצות',
    'What can I get done in 10 minutes?': 'מה אפשר להספיק ב-10 דקות?',
    'More than it feels like: one email thread, one load of dishes, one page of notes. The trick is to choose the task before you press Start, then stop when the colour is gone.': 'יותר ממה שנדמה: שרשור מיילים אחד, כיור כלים אחד, עמוד סיכום אחד. הטריק הוא לבחור את המשימה לפני שלוחצים התחלה, ולעצור כשהצבע נעלם.',
    'See our': 'רעיונות במדריך',
    '10-minute timer for ADHD guide': 'טיימר 10 הדקות להפרעת קשב' + EN,
    'for ideas.': 'שלנו.',
    'How do I stay on task for ten minutes?': 'איך נשארים על המשימה עשר דקות?',
    'Turn on the halfway cue so a soft sound tells you when five minutes are left. If your attention drifts, glancing at the wedge brings you back.': 'מפעילים את הצליל של חצי הזמן, וצליל רך יגיד לכם שנשארו חמש דקות. אם הקשב בורח, מבט אחד על הפרוסה מחזיר אתכם.',
    'Is 10 minutes better than 5 for ADHD?': '10 דקות עדיף על 5 להפרעת קשב?',
    'It depends on the day. Five is easier to start; ten gets more done once you have started. Try five first and add +5 if you are rolling.': 'תלוי ביום. עם חמש קל יותר להתחיל, ועם עשר מספיקים יותר אחרי שהתחלתם. נסו קודם חמש, ואם זה זורם, הוסיפו 5+.',
    'Can I hear a sound halfway?': 'אפשר לשמוע צליל בחצי הזמן?',
    'Yes. The halfway cue is on by default and plays a soft tone at five minutes left.': 'כן. הצליל של חצי הזמן פועל כברירת מחדל ומשמיע צליל רך כשנשארות חמש דקות.',
    'Does it work on a phone?': 'זה עובד בטלפון?',
    'Yes, in any browser. Turn on Keep screen awake so your phone does not dim.': 'כן, בכל דפדפן. מפעילים "להשאיר את המסך דולק" כדי שהטלפון לא יחשיך.',
  }),
};
