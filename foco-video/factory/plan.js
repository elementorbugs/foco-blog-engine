// Shorts factory planner: picks N varied Shorts for a day and writes props + YouTube metadata for each.
// node factory/plan.js [count=6] [date=today] [--silent=all|02,05]   -> factory/days/<date>/<NN>/{props.json, meta.json}
// Rules baked in: FOCO always #1; only apps from factory/apps.json (verified, non-competing); no prices;
// "people with ADHD"; no combo (angle+format+hook), b-roll clip or app set reused within HISTORY_DAYS.
const fs = require('fs'), path = require('path');
const ROOT = __dirname;
const APPS = JSON.parse(fs.readFileSync(path.join(ROOT, 'apps.json'))).apps;
const BROLL = JSON.parse(fs.readFileSync(path.join(ROOT, 'broll.json')));
const MUSIC = JSON.parse(fs.readFileSync(path.join(ROOT, 'music.json')));
// mood per angle: calm topics get calm music, energy topics get upbeat
const MOODS = { start: ['upbeat', 'warm', 'piano'], phone: ['lofi', 'quirky', 'upbeat'], sleep: ['calm', 'piano'], students: ['lofi', 'upbeat'], moms: ['warm', 'upbeat', 'calm'], work: ['lofi', 'upbeat'], mood: ['calm', 'piano', 'warm'], morning: ['upbeat', 'warm'], mess: ['quirky', 'upbeat'] };
const HIST = path.join(ROOT, 'history.json');
const hist = fs.existsSync(HIST) ? JSON.parse(fs.readFileSync(HIST)) : [];
const HISTORY_DAYS = 10;

const ARGS = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const count = Number(ARGS[0] || 6);
const date = ARGS[1] || new Date().toISOString().slice(0, 10);
// --silent=all or --silent=02,05 -> those videos get no music
const silentArg = (process.argv.find((a) => a.startsWith('--silent=')) || '').slice(9);
const isSilent = (nn) => silentArg === 'all' || silentArg.split(',').includes(nn);
// seeded random so a re-run of the same day gives the same plan
let seed = [...date].reduce((a, c) => a * 31 + c.charCodeAt(0), 7) >>> 0;
const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 32);
const pick = (a) => a[Math.floor(rnd() * a.length)];
const shuffle = (a) => a.map((x) => [rnd(), x]).sort((p, q) => p[0] - q[0]).map((x) => x[1]);

// angle = who/what the Short is for: hooks, footage, which app categories fit, FOCO's job line, title, hashtags
const ANGLES = {
  start: { prefer: ['forest', 'brainfm', 'endel', 'opal'], hooks: ['ADHD making it impossible to start?', 'Know exactly what to do but still can\'t start?', 'Stuck before you even begin?'], broll: ['stuck-desk', 'overwhelmed'], cats: ['phone', 'focus-sound', 'calm', 'habits', 'mood'], foco: 'Beat task paralysis', title: 'ADHD Apps for When You Can\'t Start', tags: '#TaskParalysis #ADHD' },
  phone: { prefer: ['opal', 'onesec', 'forest', 'brick', 'freedom'], hooks: ['Your phone eats your whole day?', 'ADHD + doom scrolling?', 'Picked up your phone for one thing?'], broll: ['phone-scroll', 'bed-phone'], cats: ['phone', 'phone', 'calm', 'habits'], foco: 'Focus with a companion', title: 'ADHD Apps to Stop Doom Scrolling', tags: '#ADHD #ScreenTime' },
  sleep: { hooks: ['ADHD brain won\'t switch off at night?', 'Wide awake at 2am again?'], broll: ['bed-phone'], cats: ['sleep', 'calm', 'focus-sound', 'phone'], foco: 'Plan tomorrow, then rest', title: 'ADHD Apps for Better Sleep', tags: '#ADHD #Sleep' },
  students: { prefer: ['forest', 'brainfm', 'duolingo'], hooks: ['ADHD student? Save these apps.', 'Studying with ADHD feels impossible?'], broll: ['student', 'focus-write'], cats: ['learning', 'focus-sound', 'phone', 'habits'], foco: 'Tiny first steps', title: 'ADHD Apps Every Student Needs', tags: '#ADHDStudent #StudyTips' },
  moms: { prefer: ['medisafe', 'finch', 'howwefeel'], hooks: ['ADHD mom running on empty?', 'Mom brain + ADHD brain?'], broll: ['mom-home'], cats: ['meds', 'mood', 'self-care', 'calm', 'habits'], foco: 'Start tasks', title: 'ADHD Apps for Busy Moms', tags: '#ADHDMom #MomLife' },
  work: { hooks: ['ADHD at work? Try these.', 'Can\'t focus at work with ADHD?'], broll: ['work-laptop', 'stuck-desk'], cats: ['focus-sound', 'phone', 'mood', 'calm'], foco: 'Start tasks', title: 'ADHD Apps for Focus at Work', tags: '#ADHDatWork #Focus' },
  mood: { hooks: ['ADHD emotions all over the place?', 'One bad moment ruins the whole day?'], broll: ['overwhelmed'], cats: ['mood', 'mood', 'calm', 'self-care'], foco: 'Tiny first steps', title: 'ADHD Apps for Big Emotions', tags: '#ADHD #EmotionalRegulation' },
  morning: { hooks: ['Mornings with ADHD feel impossible?', 'Late again this morning?'], broll: ['morning', 'bed-phone'], cats: ['sleep', 'habits', 'self-care', 'meds'], foco: 'Start tasks', title: 'ADHD Apps for Easier Mornings', tags: '#ADHD #MorningRoutine' },
  mess: { prefer: ['habitica', 'finch'], hooks: ['ADHD + a messy room?', 'The mess keeps growing?'], broll: ['messy-room'], cats: ['self-care', 'focus-sound', 'calm'], foco: 'Tiny first steps', title: 'ADHD Apps to Finally Clean Up', tags: '#ADHD #ADHDCleaning' },
};
const FORMATS = ['applist', 'applist', 'ranking', 'aesthetic']; // applist weighted: shortest won in the refs
const SIZE = { applist: 5, ranking: 5, aesthetic: 4 };

const cutoff = new Date(Date.parse(date) - HISTORY_DAYS * 864e5).toISOString().slice(0, 10);
const recent = hist.filter((h) => h.date >= cutoff && h.date !== date);
const usedCombos = new Set(recent.map((h) => `${h.angle}|${h.format}|${h.hook}`));
const usedBroll = new Set(recent.map((h) => h.broll));
const usedSets = new Set(recent.map((h) => h.apps.join(',')));
const usedMusic = new Set(recent.map((h) => h.music));
const dayMusic = new Set();

const foco = APPS.find((a) => a.key === 'foco');
// loose ADHD fits: only allowed in the angles where they make sense
const ONLY = { pikmin: ['morning', 'mess'], plantnanny: ['morning', 'moms'], wakingup: ['sleep', 'mood'], duolingo: ['students'] };
const fits = (a, angle) => !ONLY[a.key] || ONLY[a.key].includes(angle);
const others = APPS.filter((a) => a.key !== 'foco');
const out = [];
const dayBroll = new Set(), dayAngles = [];
for (let n = 0; n < count; n++) {
  let tries = 0, plan;
  while (tries++ < 200) {
    // spread angles across the day before repeating one
    const fresh = Object.keys(ANGLES).filter((a) => !dayAngles.includes(a));
    const angle = pick(fresh.length ? fresh : Object.keys(ANGLES));
    const A = ANGLES[angle];
    const format = pick(FORMATS), hook = pick(A.hooks);
    if (usedCombos.has(`${angle}|${format}|${hook}`)) continue;
    const clips = A.broll.flatMap((t) => (BROLL[t] || []).map((c) => `factory/broll/${c.file}`)).filter((c) => !usedBroll.has(c) && !dayBroll.has(c));
    if (!clips.length) continue;
    const broll = pick(clips);
    // apps: fill category slots in order, then any non-duplicate
    const chosen = shuffle((A.prefer || []).map((k) => others.find((a) => a.key === k)).filter(Boolean)).slice(0, 2);
    for (const cat of shuffle(A.cats)) {
      const c = shuffle(others.filter((a) => a.category === cat && !chosen.includes(a) && fits(a, angle)))[0];
      if (c && chosen.length < SIZE[format] - 1) chosen.push(c);
    }
    while (chosen.length < SIZE[format] - 1) {
      const c = pick(others); if (!chosen.includes(c) && fits(c, angle)) chosen.push(c);
    }
    const apps = [foco, ...chosen];
    if (usedSets.has(apps.map((a) => a.key).join(','))) continue;
    // music: the angle's moods, unused today and in the history window (falls back to any unused today)
    const fit = MUSIC.filter((m) => MOODS[angle].includes(m.mood) && !dayMusic.has(m.key));
    const pool = fit.filter((m) => !usedMusic.has(m.key));
    const music = pick(pool.length ? pool : fit.length ? fit : MUSIC.filter((m) => !dayMusic.has(m.key)));
    plan = { angle, format, hook, broll, apps, music };
    break;
  }
  if (!plan) { console.log('ran out of fresh combos at', n); break; }
  dayAngles.push(plan.angle); dayBroll.add(plan.broll); dayMusic.add(plan.music.key);
  out.push(plan);
}

const DAY = path.join(ROOT, 'days', date);
fs.mkdirSync(DAY, { recursive: true });
const playLink = (camp) => `https://play.google.com/store/apps/details?id=com.adiben.foco&referrer=utm_source%3Dyoutube%26utm_medium%3Dshorts%26utm_campaign%3D${camp}`;
out.forEach((p, i) => {
  const nn = String(i + 1).padStart(2, '0');
  const dir = path.join(DAY, nn); fs.mkdirSync(dir, { recursive: true });
  const A = ANGLES[p.angle];
  const items = p.apps.map((a) => ({ name: a.name, job: a.key === 'foco' ? A.foco : pick(a.jobs), icon: a.icon, key: a.key, iosId: a.iosId, android: a.android }));
  const props = { format: p.format, hook: p.hook, items: items.map(({ name, job, icon }) => ({ name, job, icon })), broll: p.broll, music: isSilent(nn) ? 'none' : p.music.file, end: 'Links in the description' };
  const camp = `factory-${date}-${nn}`;
  const title = `${items.length} ${A.title} #shorts`;
  const list = items.map((it, k) => `${k + 1}. ${it.name}: ${it.job}${it.key === 'foco' ? '' : `\n   iPhone: https://apps.apple.com/app/id${it.iosId}${it.android ? `\n   Android: https://play.google.com/store/apps/details?id=${it.android}` : ''}`}`).join('\n');
  const description = `${p.hook} These ${items.length} apps help people with ADHD.\n\n📲 #1 FOCO, the ADHD planner that gets you started:\n🍎 iPhone: https://apps.apple.com/app/id6762489184\n🤖 Android: ${playLink(camp)}\n\n📋 The list\n${list}\n\n🧠 Every ADHD app we reviewed: https://www.tryfoco.com/best-adhd-app/\n⚡ Can't start anything? https://www.tryfoco.com/adhd-task-paralysis/\n\n${A.tags} #ADHDApps #shorts${isSilent(nn) ? '' : `

🎵 Music: ${p.music.credit}`}`;
  const tags = ['adhd apps', 'best adhd apps', 'adhd app', 'apps for adhd', 'adhd tips', 'foco app', ...items.slice(1).map((it) => `${it.name.toLowerCase()} app`)];
  fs.writeFileSync(path.join(dir, 'props.json'), JSON.stringify(props, null, 1));
  fs.writeFileSync(path.join(dir, 'meta.json'), JSON.stringify({ n: nn, date, angle: p.angle, format: p.format, title, description, tags, camp }, null, 1));
  console.log(nn, p.format.padEnd(9), p.angle.padEnd(9), p.music.title.padEnd(16), '|', p.hook, '|', items.map((x) => x.name).join(', '));
});
// history: replace this day's entries (re-plans don't stack)
const kept = hist.filter((h) => h.date !== date);
fs.writeFileSync(HIST, JSON.stringify([...kept, ...out.map((p) => ({ date, angle: p.angle, format: p.format, hook: p.hook, broll: p.broll, apps: p.apps.map((a) => a.key), music: p.music.key }))], null, 1));
