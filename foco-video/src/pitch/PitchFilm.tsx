// FOCO investor-deck opener (16:9). A presenter (Arcads talking actor, public/pitch/presenter.mp4) tells the story;
// she opens big in a portrait card, then shrinks into a glowing circle while single features, cut from the App Store
// screenshot layers (public/storevid-hd, store-screens/layers.js --hd), jump forward on a dark stage.
// Every beat is keyed to a spoken word: src/pitch/words.json (word -> second), built by tts/../pitch-words.mjs from the SRT.
import React from "react";
import { AbsoluteFill, Easing, Img, Sequence, continueRender, delayRender, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import { Audio, Video } from "@remotion/media";
import { BODY } from "../Composition";
import LAYERS from "../storevid/layers-hd.json";
import WORDS from "./words.json";

export const P_FPS = 30;
// Fredoka: the round wordmark face for the end-card logo (the 329px logo PNG is too small and too dark for a 1080p end card)
const fontHandle = delayRender("fredoka");
new FontFace("Fredoka", `url(${staticFile("fonts/Fredoka.ttf")})`, { weight: "300 700" }).load().then((ff) => { document.fonts.add(ff); continueRender(fontHandle); });
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const sp = (f: number, from: number, damping = 14, mass = 1) => spring({ frame: f - from, fps: P_FPS, config: { damping, mass } });
const GRAD = "linear-gradient(90deg,#E9D5FF,#A78BFA 60%,#C4B5FD)";
const ACC = "#C4B5FD";

type Word = { w: string; t: number; e: number };
const W = WORDS as { words: Word[]; duration: number };
// frame where `phrase` starts (nth occurrence), matched on lowercase words without punctuation
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9']/g, "");
export const T = (phrase: string, nth = 0) => {
  const p = phrase.split(" ").map(norm);
  let hit = 0;
  for (let i = 0; i <= W.words.length - p.length; i++) {
    if (!p.every((x, k) => norm(W.words[i + k].w) === x)) continue;
    if (hit++ === nth) return Math.round(W.words[i].t * P_FPS);
  }
  throw new Error(`phrase not in transcript: ${phrase}`);
};
const TAIL = 75;
export const P_TOTAL = Math.ceil(W.duration * P_FPS) + TAIL;

// ── store-screen layer crops ──
type L = { src: string; kind: string; box: number[] };
const ALL = (LAYERS as { id: string; layers: L[] }[]).flatMap((s) => s.layers);
const lay = (n: string) => ALL.find((l) => l.src.endsWith(`/${n}.png`))!;
// a layer cut out of its 1613x2868 frame (box + glow padding), drawn `w` px wide centred on (cx, cy)
const Cut: React.FC<{ n: string; w: number; cx: number; cy: number; pad?: number; style?: React.CSSProperties; inner?: React.ReactNode; also?: string[]; beam?: string; at?: number }> = ({ n, w, cx, cy, pad = 60, style, inner, also = [], beam, at = 0 }) => {
  const l = lay(n);
  const [x, y, bw, bh] = l.box;
  const k = w / (bw + pad * 2);
  const h = (bh + pad * 2) * k;
  return (
    <div style={{ position: "absolute", left: cx - w / 2, top: cy - h / 2, width: w, height: h, overflow: "hidden", ...style }}>
      {[n, ...also].map((m) => (
        <Img key={m} src={staticFile(lay(m).src)} style={{ position: "absolute", width: 1613 * k, height: 2868 * k, left: -(x - pad) * k, top: -(y - pad) * k, maxWidth: "none" }} />
      ))}
      {beam ? (() => { const [bx, by, bw, bh] = lay(beam).box; return <Beam at={at} x={(bx - x + pad + bw * 0.1) * k} y={(by - y + pad + bh * 0.1) * k} w={bw * 0.8 * k} h={bh * 0.8 * k} />; })() : null}
      {inner}
    </div>
  );
};
// pop-forward entrance: from deep (small, blurred, tilted) to the front, then a slow float
const Pop: React.FC<{ at: number; out?: number; children: React.ReactNode; tilt?: number; float?: number; from?: "up" | "down" | "left" | "right" | "deep" }> = ({ at, out = 1e9, children, tilt = 0, float = 1, from = "deep" }) => {
  const f = useCurrentFrame();
  const q = sp(f, at, 13);
  const o = interpolate(f, [out, out + 10], [1, 0], clamp);
  const dx = from === "left" ? -260 : from === "right" ? 260 : 0;
  const dy = from === "up" ? -220 : from === "down" ? 260 : 0;
  const t = f / P_FPS;
  return (
    <AbsoluteFill style={{ perspective: 1600, opacity: Math.min(1, q * 1.6) * o, filter: `blur(${(1 - Math.min(1, q)) * 14}px)`,
      transform: `translate(${(1 - q) * dx}px, ${(1 - q) * dy + Math.sin(t * 1.2 + at) * 6 * float}px) scale(${(0.55 + 0.45 * q) * (1 - (1 - o) * 0.06)}) rotateY(${(1 - q) * tilt}deg)` }}>
      {children}
    </AbsoluteFill>
  );
};

// ── background: near-black, drifting purple glows, the store screens' light stream ──
const Stage: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / P_FPS;
  const d = (ph: number) => `M -100 ${930 + Math.sin(t * 0.6 + ph) * 18} C 500 ${840 + Math.sin(t * 0.8 + ph) * 40}, 1300 ${1010 + Math.cos(t * 0.7 + ph) * 40}, 2020 ${905 + Math.sin(t * 0.5 + ph) * 20}`;
  return (
    <AbsoluteFill style={{ background: "#05030a" }}>
      <AbsoluteFill style={{ background: `radial-gradient(900px 700px at ${70 + Math.sin(t * 0.3) * 6}% ${30 + Math.cos(t * 0.25) * 8}%, rgba(124,58,237,.30), transparent 70%), radial-gradient(800px 600px at ${15 + Math.cos(t * 0.2) * 5}% 85%, rgba(192,38,211,.16), transparent 70%), linear-gradient(rgba(124,58,237,0) 55%, rgba(124,58,237,.28))` }} />
      <svg width={1920} height={1080} style={{ position: "absolute" }}>
        <defs><filter id="pb"><feGaussianBlur stdDeviation="9" /></filter></defs>
        <path d={d(0)} stroke="#A78BFA" strokeOpacity={0.6} strokeWidth={22} fill="none" filter="url(#pb)" />
        <path d={d(0)} stroke="#F3E8FF" strokeOpacity={0.85} strokeWidth={3} fill="none" />
        <path d={d(2)} stroke="#C4B5FD" strokeOpacity={0.25} strokeWidth={2} fill="none" />
      </svg>
    </AbsoluteFill>
  );
};

// ── the presenter: big portrait card -> glowing circle (bottom left) -> centre stage at the end ──
const Presenter: React.FC<{ toCircle: number; toEnd: number; hide?: number[][] }> = ({ toCircle, toEnd, hide = [] }) => {
  const f = useCurrentFrame();
  const shown = hide.reduce((v, [p, q]) => v * (1 - interpolate(f, [p, p + 6, q, q + 6], [0, 1, 1, 0], clamp)), 1);
  const a = sp(f, toCircle, 16, 1.1);
  const b = sp(f, toEnd, 16, 1.1);
  const lerp = (p: number, q: number, r: number) => p + (q - p) * a + (r - (p + (q - p) * a)) * b;
  const w = lerp(560, 330, 300), h = lerp(996, 330, 300);
  const x = lerp(150, 120, 810), y = lerp(42, 640, 120);
  const r = lerp(36, 165, 150);
  const pulse = 0.5 + 0.5 * Math.sin((f / P_FPS) * 5);
  const intro = sp(f, 0, 18);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, borderRadius: r, overflow: "hidden", opacity: intro * shown, transform: `scale(${0.92 + 0.08 * intro})`,
      boxShadow: `0 0 0 ${3 + a * 3}px rgba(196,181,253,.85), 0 0 ${60 + pulse * 50 * a}px rgba(124,58,237,${0.55 + 0.25 * pulse * a}), 0 40px 120px rgba(0,0,0,.7)` }}>
      <Video src={staticFile("pitch/presenter.mp4")} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: `50% ${lerp(30, 22, 22)}%` }} />
    </div>
  );
};

// big kinetic words on the right while she opens
const Line: React.FC<{ at: number; out: number; y: number; size: number; children: React.ReactNode; color?: string }> = ({ at, out, y, size, children, color = "#fff" }) => {
  const f = useCurrentFrame();
  const q = sp(f, at, 15);
  const o = interpolate(f, [out, out + 8], [1, 0], clamp);
  return (
    <div style={{ position: "absolute", left: 830, right: 90, top: y, fontFamily: BODY, fontWeight: 800, fontSize: size, lineHeight: 1.04, letterSpacing: -2, color,
      opacity: Math.min(1, q * 1.5) * o, transform: `translateY(${(1 - q) * 40 - (1 - o) * 30}px)` }}>
      {children}
    </div>
  );
};
const G: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ background: GRAD, WebkitBackgroundClip: "text", color: "transparent" }}>{children}</span>;
const Strike: React.FC<{ at: number; children: React.ReactNode }> = ({ at, children }) => {
  const f = useCurrentFrame();
  const q = interpolate(f, [at, at + 9], [0, 1], { ...clamp });
  return (
    <span style={{ position: "relative", color: interpolate(q, [0, 1], [255, 120]) > 200 ? "#fff" : "#8f88a8" }}>
      {children}
      <span style={{ position: "absolute", left: -6, top: "54%", height: 10, width: `calc(${q * 100}% + 12px)`, background: "#A78BFA", borderRadius: 5, boxShadow: "0 0 24px rgba(167,139,250,.9)" }} />
    </span>
  );
};

// FOCO reveal: mascot + wordmark with a light burst
const Reveal: React.FC<{ at: number; out: number }> = ({ at, out }) => {
  const f = useCurrentFrame();
  const q = sp(f, at, 11);
  const burst = interpolate(f, [at, at + 22], [0, 1], clamp);
  const o = interpolate(f, [out, out + 10], [1, 0], clamp) * (f >= at ? 1 : 0);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", opacity: o }}>
      <div style={{ position: "absolute", width: 1400, height: 1400, borderRadius: "50%", background: "radial-gradient(circle, rgba(167,139,250,.55), rgba(124,58,237,.18) 35%, transparent 62%)", transform: `scale(${0.2 + burst * 1.1})`, opacity: 1 - burst * 0.5 }} />
      <div style={{ position: "absolute", width: 900, height: 900, borderRadius: "50%", border: "3px solid rgba(233,213,255,.8)", transform: `scale(${0.2 + burst * 1.4})`, opacity: 1 - burst }} />
      <Img src={staticFile("mascots/foco_state_2_alignment.png")} style={{ width: 360, transform: `scale(${0.4 + 0.6 * q}) translateY(${-40 + (1 - q) * 60}px)`, opacity: Math.min(1, q * 2), filter: "drop-shadow(0 0 60px rgba(124,58,237,.8))" }} />
      <Img src={staticFile("foco-logo.png")} style={{ height: 120, marginTop: 470, position: "absolute", opacity: sp(f, at + 8), transform: `scale(${0.85 + 0.15 * sp(f, at + 8)})` }} />
    </AbsoluteFill>
  );
};

// section label above the stage
const Label: React.FC<{ at: number; out: number; children: React.ReactNode }> = ({ at, out, children }) => {
  const f = useCurrentFrame();
  const q = sp(f, at, 15);
  const o = interpolate(f, [out, out + 8], [1, 0], clamp);
  return (
    <div style={{ position: "absolute", left: 120, top: 120, width: 600, fontFamily: BODY, fontWeight: 800, fontSize: 92, lineHeight: 1.02, letterSpacing: -2.5,
      opacity: Math.min(1, q * 1.5) * o, transform: `translateX(${(1 - q) * -50}px)` }}>
      {children}
    </div>
  );
};

// scanner beam over the scan phone crop
const Beam: React.FC<{ at: number; x: number; y: number; w: number; h: number }> = ({ at, x, y, w, h }) => {
  const f = useCurrentFrame();
  const p = ((f - at) % 46) / 46;
  const by = y + h * (p < 0.5 ? p * 2 : 2 - p * 2);
  return <div style={{ position: "absolute", left: x, width: w, top: by, height: 6, borderRadius: 3, background: "linear-gradient(90deg,transparent,#fff 50%,transparent)", boxShadow: "0 0 30px 10px rgba(167,139,250,.75)" }} />;
};

// a 5-step card that writes itself row by row (s5-5), clip revealed top to bottom
const Steps: React.FC<{ at: number }> = ({ at }) => {
  const f = useCurrentFrame();
  const reveal = interpolate(f, [at, at + 40], [18, 100], { ...clamp });
  return (
    <div style={{ position: "absolute", inset: 0, clipPath: `inset(0 0 ${100 - reveal}% 0)` }}>
      <Cut n="s5-5" w={1000} cx={1210} cy={560} pad={70} />
    </div>
  );
};

// captions: the line being spoken, small, bottom centre
const Captions: React.FC = () => {
  const f = useCurrentFrame();
  const s = f / P_FPS;
  const i = W.words.findIndex((w) => w.t <= s && s < w.e + 0.25);
  if (i < 0) return null;
  let a = i, b = i;
  while (a > 0 && i - a < 6 && !/[.?!,]$/.test(W.words[a - 1].w)) a--;
  while (b < W.words.length - 1 && b - a < 7 && !/[.?!,]$/.test(W.words[b].w)) b++;
  return (
    <div style={{ position: "absolute", left: 760, right: 60, bottom: 52, textAlign: "center", fontFamily: BODY, fontWeight: 700, fontSize: 38, color: "rgba(255,255,255,.9)", textShadow: "0 4px 20px rgba(0,0,0,.9)" }}>
      {W.words.slice(a, b + 1).map((w, k) => (
        <span key={k} style={{ color: a + k === i ? ACC : undefined }}>{w.w} </span>
      ))}
    </div>
  );
};

// VSL atmosphere cutaway: graded full-screen footage (public/pitch/broll) while her voice runs on, big words over it.
// Enters with a zoom-blur whip and a soft flash, drifts in slowly while it plays.
const Cutaway: React.FC<{ src: string; from: number; to: number; children?: React.ReactNode; dim?: number }> = ({ src, from, to, children, dim = 0.35 }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f > to + 8) return null;
  const q = interpolate(f, [from, from + 7], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const o = interpolate(f, [to, to + 7], [1, 0], clamp);
  const push = interpolate(f, [from, to], [1.04, 1.12], clamp);
  return (
    <AbsoluteFill style={{ opacity: (from <= 0 ? 1 : q) * o }}>
      <AbsoluteFill style={{ transform: `scale(${push + (1 - q) * 0.12})`, filter: `blur(${from <= 0 ? 0 : (1 - q) * 12}px) saturate(.85) contrast(1.06)` }}>
        <Sequence from={from - 1} layout="none">
          <Video src={staticFile(`pitch/broll/${src}.mp4`)} muted style={{ width: 1920, height: 1080, objectFit: "cover" }} />
        </Sequence>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: `linear-gradient(90deg, rgba(5,3,10,${0.55 + dim * 0.4}) 0%, rgba(5,3,10,${dim * 0.5}) 55%, rgba(5,3,10,.15) 100%), linear-gradient(rgba(124,58,237,.14), rgba(124,58,237,.22))` }} />
      <AbsoluteFill style={{ boxShadow: "inset 0 0 260px rgba(0,0,0,.85)" }} />
      {from > 0 ? <AbsoluteFill style={{ background: "#fff", opacity: interpolate(f, [from, from + 4], [0.3, 0], clamp) }} /> : null}
      {children}
    </AbsoluteFill>
  );
};
const Hi: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: "#C9B6FF", textShadow: "0 0 40px rgba(124,58,237,.9), 0 8px 40px rgba(0,0,0,.6)" }}>{children}</span>;
// words over the footage, left side
const Over: React.FC<{ at: number; size?: number; y?: number; children: React.ReactNode; small?: boolean }> = ({ at, size = 120, y = 560, children, small }) => {
  const f = useCurrentFrame();
  const q = sp(f, at, 15);
  return (
    <div style={{ position: "absolute", left: 120, top: y, width: 1300, fontFamily: BODY, fontWeight: small ? 700 : 800, fontSize: size, lineHeight: 1.03, letterSpacing: small ? 0 : -3,
      color: small ? "#D8D0EE" : "#fff", textShadow: "0 8px 40px rgba(0,0,0,.6)", opacity: Math.min(1, q * 1.5), transform: `translateY(${(1 - q) * 40}px)` }}>
      {children}
    </div>
  );
};

export const PitchFilm: React.FC = () => {
  const built = T("so we built");
  const head = T("get it out");
  const turns = T("turns it into");
  const big = T("a task feels");
  const tap = T("one tap");
  const stays = T("then foco stays");
  const timer = T("a focus timer");
  const still = T("and still");
  const another = T("and another");
  const tag = T("foco the adhd");
  const end = P_TOTAL;
  // atmosphere cutaways: [footage, from, to]; she is hidden while they play
  const cuts: [string, number, number][] = [["stuck", 0, still - 2], ["list", another - 2, built - 2], ["overwhelm", big - 2, tap], ["focus", stays - 2, timer - 2]];
  return (
    <AbsoluteFill style={{ color: "#fff", fontFamily: BODY }}>
      <Stage />

      {/* ── 1. the problem ── */}
      <Line at={still} out={T("it's not") - 6} y={300} size={140}><G>And still<br />can't start.</G></Line>
      <Line at={T("it's not")} out={another - 4} y={260} size={112}><Strike at={T("laziness") + 8}>It's not laziness.</Strike></Line>
      <Line at={T("it's task")} out={another - 4} y={420} size={112}>It's <G>task paralysis.</G></Line>

      {/* ── 2. FOCO ── */}
      <Reveal at={built + 2} out={head - 4} />

      {/* ── 3. capture: type, say, snap ── */}
      <Label at={head} out={turns - 6}>Get it out<br /><G>of your head.</G></Label>
      <Pop at={T("type it")} out={turns - 6} from="left" tilt={-20}><Cut n="s0-9" w={900} cx={1250} cy={230} pad={50} /></Pop>
      <Pop at={T("say it")} out={turns - 6} from="up" tilt={18}><Cut n="s3-6" w={520} cx={1600} cy={600} pad={60} /></Pop>
      <Pop at={T("snap a")} out={turns - 6} from="down" tilt={-14}>
        <Cut n="s2-2" also={["s2-3"]} beam="s2-3" at={T("snap a")} w={420} cx={1110} cy={830} pad={30} style={{ height: 640, maskImage: "linear-gradient(#000 85%, transparent)" }} />
      </Pop>

      {/* ── 4. calendar ── */}
      <Label at={turns} out={big - 6}>Tasks, right<br /><G>in your calendar.</G></Label>
      <Pop at={turns + 4} out={big - 6} from="down" float={0.6}><Cut n="s4-2" w={560} cx={1250} cy={690} pad={30} style={{ height: 760 }} /></Pop>
      {["s4-3", "s4-4", "s4-5", "s4-6"].map((n, k) => (
        <Pop key={n} at={turns + 14 + k * 6} out={big - 6} from="left">
          <Cut n={n} w={230} cx={900} cy={430 + k * 110} pad={30} />
        </Pop>
      ))}

      {/* ── 5. AI breakdown ── */}
      <Label at={tap} out={stays - 6}>Big task?<br /><G>Tiny steps.</G></Label>
      <Pop at={tap + 6} out={stays - 6} float={0.4}><Steps at={tap + 6} /></Pop>

      {/* ── 6. focus + streak ── */}
      <Label at={timer} out={tag - 6}>Foco<br /><G>stays with you.</G></Label>
      <Pop at={timer} out={tag - 6} from="down" float={0.6}><Cut n="s6-4" w={500} cx={1140} cy={690} pad={30} style={{ height: 780 }} /></Pop>
      <Pop at={T("calm sounds")} out={tag - 6} from="right" tilt={16}><Cut n="s6-5" w={640} cx={1560} cy={880} pad={50} /></Pop>
      <Pop at={T("a streak")} out={tag - 6} from="up" tilt={-16}><Cut n="s7-5" w={620} cx={1520} cy={280} pad={60} /></Pop>

      {/* ── atmosphere cutaways (her voice runs on) ── */}
      <Cutaway src="stuck" from={0} to={still - 2}>
        <Over at={T("millions")} small size={56} y={400}>Millions of adults with ADHD</Over>
        <Over at={T("know exactly")} y={480}>know exactly<br />what to do.</Over>
      </Cutaway>
      <Cutaway src="list" from={another - 2} to={built - 2}>
        <Over at={another} y={420}>Another<br /><Strike at={T("doesn't fix")}>to-do list</Strike></Over>
        <Over at={T("doesn't fix")} small size={64} y={700}>doesn't fix it.</Over>
      </Cutaway>
      <Cutaway src="overwhelm" from={big - 2} to={tap}>
        <Over at={big} y={430}>A task feels<br /><Hi>too big?</Hi></Over>
        <Pop at={big + 14} from="right" tilt={14}><Cut n="s5-2" w={620} cx={1450} cy={560} pad={60} /></Pop>
      </Cutaway>
      <Cutaway src="focus" from={stays - 2} to={timer - 2}>
        <Over at={stays} y={440}>Then Foco<br /><Hi>stays with you.</Hi></Over>
      </Cutaway>

      {/* ── 7. end card over the last footage ── */}
      <Cutaway src="win" from={tag - 2} to={end + 20} dim={0.9}>
        <AbsoluteFill style={{ background: "rgba(5,3,10,.55)" }} />
        <Sequence from={tag} layout="none">
          <EndCard />
        </Sequence>
      </Cutaway>

      <Presenter toCircle={built} toEnd={tag} hide={cuts.map(([, a, b]) => [a, b])} />
      <Captions />

      <Audio src={staticFile("music/dreamscape.mp3")} volume={(f) => interpolate(f, [0, 30, end - 50, end], [0, 0.12, 0.12, 0], clamp)} />
      {[built + 2, head, turns, tap, timer, tag, ...cuts.slice(1).map(([, a]) => a), ...cuts.map(([, , b]) => b)].map((at, k) => (
        <Sequence key={k} from={at}><Audio src={staticFile("sfx/whoosh.wav")} volume={0.22} /></Sequence>
      ))}
      <Sequence from={tap + 6}><Audio src={staticFile("sfx/ding.wav")} volume={0.25} /></Sequence>
    </AbsoluteFill>
  );
};

const EndCard: React.FC = () => {
  const f = useCurrentFrame();
  const a = sp(f, 6), b = sp(f, 20), c = sp(f, 34);
  return (
    <AbsoluteFill style={{ alignItems: "center" }}>
      <div style={{ position: "absolute", top: 448, display: "flex", alignItems: "center", gap: 26, opacity: a, transform: `scale(${0.8 + 0.2 * a})` }}>
        <Img src={staticFile("mascots/foco_state_2_alignment.png")} style={{ height: 250, margin: "-50px -30px -50px -40px", filter: "brightness(1.25) drop-shadow(0 0 40px rgba(167,139,250,.95))" }} />
        <div style={{ fontFamily: "Fredoka", fontWeight: 700, fontSize: 128, letterSpacing: 10, color: "#fff", transform: "skewX(-8deg)", textShadow: "0 0 50px rgba(167,139,250,.95), 0 0 14px rgba(196,181,253,.7)" }}>FOCO</div>
      </div>
      <div style={{ position: "absolute", top: 610, fontFamily: BODY, fontWeight: 800, fontSize: 84, letterSpacing: -2, textAlign: "center", opacity: b, transform: `translateY(${(1 - b) * 30}px)` }}>
        The ADHD planner that <G>helps you start.</G>
      </div>
      <div style={{ position: "absolute", top: 760, display: "flex", gap: 26, opacity: c, transform: `translateY(${(1 - c) * 24}px)` }}>
        <Img src={staticFile("badges/app-store.png")} style={{ height: 84 }} />
        <Img src={staticFile("badges/google-play-cropped.png")} style={{ height: 84 }} />
      </div>
    </AbsoluteFill>
  );
};
