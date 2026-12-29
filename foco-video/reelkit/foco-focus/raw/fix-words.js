// one-off: re-time the cut to the validating script (new words), drop the clock and the "10 min" note from the hook
const fs = require("fs");
let v = fs.readFileSync("src/Video.tsx", "utf8");
let n = 0;
const rep = (a, b) => { if (v.includes(a)) { v = v.split(a).join(b); n++; } else console.log("MISSING:", a.slice(0, 70)); };
rep('cut2: onWord(hook, "at"), clock: onWord(hook, "three"), cut4: onWord(hook, "it\'s"), note: onWord(hook, "ten"),', 'cut2: onWord(hook, "you\'ve"), clock: onWord(hook, "hours"), cut4: onWord(hook, "and"),');
rep('focusP: onWord(problem, "focus"),', 'focusP: onWord(problem, "laziness"),');
rep('lands: onWord(tell, "lands"),', 'lands: onWord(tell, "puts"),');
rep('    { at: hook.startFrame + t.clock, sound: "shutter", volume: 0.26 },\n', '');
rep('    { at: hook.startFrame + t.note, sound: "pop", volume: 0.22 },\n', '');
rep('<Shot src={stills.slump} at="60% 40%" seed={3} grey={g} dim={0.3} /><Clock at={0} /></Sequence>', '<Shot src={stills.slump} at="60% 40%" seed={3} grey={g} dim={0.18} /></Sequence>');
rep('<Shot src={stills.stuck} at="38% 40%" seed={4} base={1.45} dim={0.12} /><TapedNote at={t.note - t.cut4} text="the task:" em="10 min" /></Sequence>', '<Shot src={stills.stuck} at="38% 40%" seed={4} base={1.45} dim={0.1} /></Sequence>');
rep('<HandNote text="a focus problem" at={t.focusP}', '<HandNote text="lazy" at={t.focusP}');
rep('<HandNote text="a starting problem" at={t.startP}', '<HandNote text="stuck at the start" at={t.startP}');
rep('const phone = { aspect: PHONE, width: 0.42, x: 0.3, y: 0.715, body: palette.body };', 'const phone = { aspect: PHONE, width: 0.42, x: 0.27, y: 0.74, body: palette.body };');
rep('<Burst origin={{ x: 0.3, y: 0.715 }}', '<Burst origin={{ x: 0.27, y: 0.74 }}');
fs.writeFileSync("src/Video.tsx", v);
console.log("replacements:", n, "| non-ascii:", (v.match(/[^\x00-\x7F]/g) || []).length);
