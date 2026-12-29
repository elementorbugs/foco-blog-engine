// Synthesizes the TalkingHeadExplainer sound effects with ffmpeg (no sample library needed) -> public/explainer-sfx/<name>.wav
// Covers the events in a CapCut-style explainer edit: card pops, typing, stamps, swipes, payment, CTA.
// Usage: node scripts/make-explainer-sfx.js
const { execSync } = require("child_process");
const fs = require("fs");
const path = require("path");

const out = path.join(__dirname, "../public/explainer-sfx");
fs.mkdirSync(out, { recursive: true });

const noise = "(random(0)*2-1)";
const SFX = {
  // badge / card pop-in: quick upward bubble blip
  pop: [`0.6*sin(2*PI*(380+2200*t)*t)*exp(-38*t)`, 0.18],
  // softer pop for secondary elements (list rows, chips)
  "pop-soft": [`0.35*sin(2*PI*(600+1500*t)*t)*exp(-45*t)`, 0.14],
  // single keyboard key: short filtered click
  key: [`0.45*${noise}*exp(-180*t)+0.25*sin(2*PI*1800*t)*exp(-120*t)`, 0.06],
  // typing run: ~11 keystrokes/sec with slight jitter, for a prompt typing itself
  typing: [`(0.4*${noise}*exp(-180*mod(t,0.09))+0.2*sin(2*PI*1700*t)*exp(-120*mod(t,0.09)))*lt(mod(t,0.09),0.05)*(0.7+0.3*sin(2*PI*3.1*t))`, 1.6],
  // transition swipe: band-swept noise rising then falling
  swipe: [`0.4*${noise}*sin(PI*t/0.35)*(0.5+0.5*sin(2*PI*(200+1800*t)*t))`, 0.35],
  // whoosh-up riser before a reveal
  riser: [`(0.25*${noise}+0.2*sin(2*PI*(200+900*t*t)*t))*(t/0.9)`, 0.9],
  // heavy thud for hard cuts / big text slams
  thud: [`0.9*sin(2*PI*(80-40*t)*t)*exp(-18*t)+0.25*${noise}*exp(-80*t)`, 0.4],
  // strike-through / error: short descending buzz
  wrong: [`0.3*sgn(sin(2*PI*(320-180*t)*t))*exp(-6*t)`, 0.35],
  // check / success: two rising soft tones
  check: [`0.32*sin(2*PI*880*t)*exp(-14*t)*lt(t,0.09)+0.32*sin(2*PI*1320*(t-0.08))*exp(-9*(t-0.08))*gte(t,0.08)`, 0.5],
  // payment received: bright three-note chime
  cash: [`0.3*sin(2*PI*1568*t)*exp(-10*t)+0.25*sin(2*PI*2093*(t-0.09))*exp(-8*(t-0.09))*gte(t,0.09)+0.22*sin(2*PI*2637*(t-0.18))*exp(-6*(t-0.18))*gte(t,0.18)`, 0.9],
};

for (const [name, [expr, dur]] of Object.entries(SFX)) {
  // commas inside the expression must be escaped or the filter parser splits on them
  execSync(`ffmpeg -y -v error -f lavfi -i "aevalsrc=${expr.replace(/,/g, "\\,")}:s=44100:d=${dur}" -af "afade=t=out:st=${dur - 0.03}:d=0.03" "${out}/${name}.wav"`);
  console.log(name);
}
