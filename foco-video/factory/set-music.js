// Change one planned Short's music after planning, then re-render just that one.
// node factory/set-music.js <date> <NN> silent|<track key from music.json>   (then: node factory/render.js <date>)
const fs = require('fs'), path = require('path');
const [date, nn, choice] = process.argv.slice(2);
const dir = path.join(__dirname, 'days', date, nn);
const props = JSON.parse(fs.readFileSync(path.join(dir, 'props.json')));
const meta = JSON.parse(fs.readFileSync(path.join(dir, 'meta.json')));
meta.description = meta.description.replace(/\n\n🎵 Music: .*$/s, '');
if (choice === 'silent') props.music = 'none';
else {
  const m = JSON.parse(fs.readFileSync(path.join(__dirname, 'music.json'))).find((x) => x.key === choice);
  if (!m) { console.error('unknown track', choice); process.exit(1); }
  props.music = m.file; meta.description += `\n\n🎵 Music: ${m.credit}`;
}
fs.writeFileSync(path.join(dir, 'props.json'), JSON.stringify(props, null, 1));
fs.writeFileSync(path.join(dir, 'meta.json'), JSON.stringify(meta, null, 1));
for (const f of ['short.mp4', 'thumb.jpg']) fs.rmSync(path.join(dir, f), { force: true });
console.log(date, nn, '->', choice, '(run render.js to rebuild it)');
