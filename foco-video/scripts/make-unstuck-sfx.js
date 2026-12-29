// Synthesizes the UnstuckRank sound effects with ffmpeg (no sample library needed) -> public/unstuck-sfx/<name>.wav
// Usage: node scripts/make-unstuck-sfx.js
const { execSync } = require("child_process");
const fs = require("fs");
const path = require("path");

const out = path.join(__dirname, "../public/unstuck-sfx");
fs.mkdirSync(out, { recursive: true });

const noise = "(random(0)*2-1)";
const SFX = {
  // tape rewind: rising warble chirp + hiss
  rewind: [`0.32*sin(2*PI*t*(250+1400*t))*(0.6+0.4*sin(2*PI*t*28))+0.12*${noise}`, 1.1],
  // digital glitch: gated noise bursts with a buzzing square
  glitch: [`(0.45*${noise}+0.25*sgn(sin(2*PI*180*t)))*lt(mod(t,0.075),0.04)`, 0.5],
  // ice: crack transient, then a cold shimmer
  freeze: [`0.7*${noise}*exp(-45*t)+0.22*(sin(2*PI*2400*t)+sin(2*PI*3170*t)+sin(2*PI*4100*t))/3*exp(-2.5*t)`, 1.6],
  // glass shatter: noise burst + bright pings
  shatter: [`0.6*${noise}*exp(-10*t)+0.2*sin(2*PI*5200*t)*exp(-6*t)+0.18*sin(2*PI*6300*t)*exp(-8*t)+0.15*sin(2*PI*3900*t)*exp(-5*t)`, 1.1],
  // phone notification: two-tone ding
  notif: [`0.35*sin(2*PI*1320*t)*exp(-9*t)*lt(t,0.14)+0.35*sin(2*PI*1760*(t-0.12))*exp(-6*(t-0.12))*gte(t,0.12)`, 0.8],
  // rubber stamp: low thump + click
  stamp: [`0.85*sin(2*PI*(95-55*t)*t)*exp(-14*t)+0.3*${noise}*exp(-60*t)`, 0.5],
  // #1 reveal: deep sub drop
  boom: [`0.9*sin(2*PI*(62-28*t)*t)*exp(-2.6*t)+0.2*${noise}*exp(-30*t)`, 1.6],
  // countdown tick
  tick: [`0.5*sin(2*PI*2000*t)*exp(-60*t)`, 0.15],
};

for (const [name, [expr, dur]] of Object.entries(SFX)) {
  // commas inside the expression must be escaped or the filter parser splits on them
  execSync(`ffmpeg -y -v error -f lavfi -i "aevalsrc=${expr.replace(/,/g, "\\,")}:s=44100:d=${dur}" -af "afade=t=out:st=${dur - 0.05}:d=0.05" "${out}/${name}.wav"`);
  console.log(name);
}
