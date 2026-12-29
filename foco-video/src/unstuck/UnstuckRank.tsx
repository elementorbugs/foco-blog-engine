// "8 ADHD planner apps, ranked by one question: does it help you start?" (16:9 YouTube). #1 comes first.
// Concept: the video has ADHD. The countdown skips straight to #1, the frame freezes on a stuck task and shatters
// into steps, a notification derails the ranking mid-sentence, the speed round runs at 1.2x, and the end loops into the start.
// Voice: tts/unstuck-vo.mjs -> public/unstuck-vo + vo.json. SFX: scripts/make-unstuck-sfx.js -> public/unstuck-sfx.
// Facts: planners/COMPARISON.md (official store listings). No prices anywhere.
import React from "react";
import { AbsoluteFill, Easing, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import { BODY, BODY_STACK, C, CAP, HEAD } from "../Composition";
import VO_LINES from "./vo-lines.json";
import VO from "./vo.json";
import LAYERS from "../storevid/layers-hd.json";

export const UR_FPS = 30;
const FPS = UR_FPS;
const LINES = (VO_LINES as { lines: Record<string, string> }).lines;
const DUR = VO as Record<string, number>;
const GAP = 0.35; // breath after each line (s)
const s2f = (s: number) => Math.round(s * FPS);

type AppId = "foco" | "goblin" | "llamalife" | "tiimo" | "structured" | "sunsama" | "motion" | "todoist";
// shot = [screenshot number, focus x, focus y, zoom]
type Shot = [number, number, number, number];
const APPS: Record<AppId, { name: string; color: string; ratio: number; shot: Shot; good: string; watch: string }> = {
  foco: { name: "FOCO", color: C.primary2, ratio: 1000 / 2173, shot: [3, 0.5, 0.5, 1], good: "", watch: "" },
  goblin: { name: "Goblin Tools", color: "#4ADE80", ratio: 1000 / 1778, shot: [1, 0.5, 0.5, 1], good: "Turns a task into steps", watch: "Helpers, not a planner" },
  llamalife: { name: "Llama Life", color: "#FACC15", ratio: 1000 / 1778, shot: [5, 0.5, 0.55, 1.5], good: "A countdown on every task", watch: "You still build the list" },
  tiimo: { name: "Tiimo", color: "#C4B5FD", ratio: 1000 / 2173, shot: [5, 0.5, 0.5, 1], good: "Visual day + AI brain dump", watch: "Built around the whole day" },
  structured: { name: "Structured", color: "#FB7185", ratio: 1000 / 2171, shot: [2, 0.5, 0.45, 1.05], good: "Your day as one timeline", watch: "AI subtasks: newest iPhones" },
  sunsama: { name: "Sunsama", color: "#60A5FA", ratio: 1000 / 1778, shot: [3, 0.5, 0.5, 1.05], good: "A calm daily planning ritual", watch: "Easy to skip on a bad day" },
  motion: { name: "Motion", color: "#E879F9", ratio: 1000 / 1778, shot: [3, 0.5, 0.68, 1.4], good: "AI auto-schedules your calendar", watch: "A lot of system to set up" },
  todoist: { name: "Todoist", color: "#F87171", ratio: 1000 / 2173, shot: [2, 0.5, 0.45, 1.3], good: "Catches everything", watch: "Doesn't help you start it" },
};

// ---------- TIMELINE ----------
// pre = silence before the line (for transitions), post = silence after it (for gags that play without words)
type BeatDef = { vo: string; pre?: number; post?: number };
type SegKind = "hook" | "one" | "drift" | "rank" | "speed" | "outro";
type SegDef = { kind: SegKind; beats: BeatDef[]; app?: AppId; rank?: number };
const SEGS: SegDef[] = [
  { kind: "hook", beats: [{ vo: "k1", pre: 0.4 }, { vo: "k2" }, { vo: "k3", post: 1.6 }, { vo: "k4" }, { vo: "k5" }] },
  { kind: "one", beats: [{ vo: "f1", pre: 0.6 }, { vo: "f2", post: 1.0 }, { vo: "f3", post: 0.4 }, { vo: "f4" }, { vo: "f5" }, { vo: "f6", post: 0.4 }, { vo: "f7" }, { vo: "f8", post: 0.3 }] },
  { kind: "drift", beats: [{ vo: "d1", post: 2.8 }, { vo: "d2" }] },
  { kind: "rank", app: "goblin", rank: 2, beats: [{ vo: "g1", pre: 0.7 }, { vo: "g2" }] },
  { kind: "rank", app: "llamalife", rank: 3, beats: [{ vo: "l1", pre: 0.7 }, { vo: "l2" }] },
  { kind: "rank", app: "tiimo", rank: 4, beats: [{ vo: "t1", pre: 0.7 }, { vo: "t2" }] },
  { kind: "rank", app: "structured", rank: 5, beats: [{ vo: "s1", pre: 0.7 }, { vo: "s2" }] },
  { kind: "speed", beats: [{ vo: "x0" }, { vo: "x6", pre: 0.25 }, { vo: "x7", pre: 0.25 }, { vo: "x8", pre: 0.25 }] },
  { kind: "outro", beats: [{ vo: "o1", pre: 0.3 }, { vo: "o2", post: 1.5 }] },
];

type Beat = { vo: string; at: number; audio: number; len: number };
type Seg = SegDef & { from: number; len: number; b: Beat[] };
const SEG: Seg[] = [];
SEGS.reduce((cursor, d) => {
  let at = 0;
  const b = d.beats.map((x) => {
    const len = s2f((x.pre ?? 0) + DUR[x.vo] + GAP + (x.post ?? 0));
    const beat = { vo: x.vo, at, audio: at + s2f(x.pre ?? 0), len };
    at += len;
    return beat;
  });
  SEG.push({ ...d, from: cursor, len: at, b });
  return cursor + at;
}, 0);
export const UR_TOTAL = SEG[SEG.length - 1].from + SEG[SEG.length - 1].len;

const byVo = (vo: string) => {
  const s = SEG.find((x) => x.b.some((b) => b.vo === vo))!;
  return { seg: s, beat: s.b.find((b) => b.vo === vo)! };
};
const endOf = (vo: string) => byVo(vo).beat.audio + s2f(DUR[vo]); // segment-local frame the line stops

// Hook counter: 8, ticks down during k2, then fast-forwards to 1 during k3
const K2 = byVo("k2").beat.audio;
const TICKS = [K2 + 22, K2 + 52, K2 + 82];
const FF_A = byVo("k3").beat.audio + 6;
const FF_B = FF_A + 30;
const hookCount = (f: number) => {
  if (f >= FF_B) return 1;
  if (f >= FF_A) return Math.max(1, 5 - Math.floor(((f - FF_A) / (FF_B - FF_A)) * 4));
  return 8 - TICKS.filter((t) => f >= t).length;
};

// The freeze: from "freezes" (end of f2) until FOCO shatters the task (start of f3). Global frames.
const ONE = SEG.find((s) => s.kind === "one")!;
const FREEZE_A = ONE.from + byVo("f2").beat.audio + s2f(DUR.f2 * 0.84);
const SHATTER = ONE.from + byVo("f3").beat.audio + 8;
const SPEED = SEG.find((s) => s.kind === "speed")!;

// Background motion clock: stops dead while frozen, runs 3x in the speed round
const motionT = (f: number) => {
  let t = 0;
  for (let k = 0; k < f; k++) t += k >= FREEZE_A && k < SHATTER ? 0 : k >= SPEED.from && k < SPEED.from + SPEED.len ? 3 : 1;
  return t;
};

// ---------- HELPERS ----------
export const pop = (f: number, at: number, damping = 12) => spring({ frame: f - at, fps: FPS, config: { damping } });
export const ramp = (f: number, a: number, b: number, from = 0, to = 1, easing = Easing.inOut(Easing.cubic)) =>
  interpolate(f, [a, b], [from, to], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing });
const idx = (b: Beat[], f: number) => {
  let i = 0;
  while (i + 1 < b.length && f >= b[i + 1].at) i++;
  return i;
};
const icon = (id: AppId) => staticFile(`apps/${id}-icon.png`);
const shotSrc = (id: AppId, n: number | string) => staticFile(`apps/${id}-${n}.png`);
// deterministic jitter for shakes
export const jit = (f: number, seed: number) => Math.sin(f * 12.9898 + seed * 78.233) * Math.cos(f * 4.1 + seed);

const Voice: React.FC<{ b: Beat[] }> = ({ b }) => (
  <>
    {b.map((x) => (
      <Sequence key={x.vo} from={x.audio} durationInFrames={x.len - (x.audio - x.at)}>
        <Audio src={staticFile(`unstuck-vo/${x.vo}.wav`)} />
      </Sequence>
    ))}
  </>
);
export const Sfx: React.FC<{ at: number; name: string; vol?: number }> = ({ at, name, vol = 0.5 }) => (
  <Sequence from={Math.max(0, at)}>
    <Audio src={staticFile(name.includes("/") ? name : `unstuck-sfx/${name}.wav`)} volume={vol} />
  </Sequence>
);

// Word-by-word captions, 3 words at a time, spoken word in orange. Kokoro has no timestamps, so timing is
// spread by word length plus a pause after punctuation (same approach as PlannerReview).
export const WordCaption: React.FC<{ text: string; dur: number; top?: number }> = ({ text, dur, top = 930 }) => {
  const f = useCurrentFrame();
  const words = text.split(" ");
  const weight = words.map((w) => w.length + 2 + (/[.,?!]$/.test(w) ? 5 : 0));
  const total = weight.reduce((a, b) => a + b, 0);
  const startOf: number[] = [];
  weight.reduce((acc, w) => (startOf.push((acc / total) * dur * FPS), acc + w), 0);
  const chunks: number[][] = [[]];
  words.forEach((w, i) => {
    const cur = chunks[chunks.length - 1];
    cur.push(i);
    if ((cur.length === 3 || /[.,?!]$/.test(w)) && i < words.length - 1) chunks.push([]);
  });
  let active = 0;
  while (active + 1 < words.length && f >= startOf[active + 1]) active++;
  const chunk = chunks.find((c) => c.includes(active))!;
  const q = pop(f, startOf[chunk[0]], 14);
  return (
    <div style={{ position: "absolute", left: 140, right: 140, top, display: "flex", justifyContent: "center", gap: 28, transform: `translateY(${(1 - q) * 20}px)`, opacity: Math.min(1, q * 1.6) }}>
      {chunk.map((i) => {
        const on = i === active;
        return (
          <span key={i} style={{ fontFamily: CAP, fontWeight: 900, fontSize: 62, textTransform: "uppercase", letterSpacing: -1, color: on ? C.celebrate : "#fff", WebkitTextStroke: "10px #07030d", paintOrder: "stroke fill", transform: `scale(${on ? 1.06 : 1}) translateY(${on ? -4 : 0}px)`, display: "inline-block" }}>
            {words[i]}
          </span>
        );
      })}
    </div>
  );
};
const Caption: React.FC<{ vo: string; top?: number }> = ({ vo, top }) => <WordCaption text={LINES[vo]} dur={DUR[vo]} top={top} />;
const Captions: React.FC<{ b: Beat[]; top?: number }> = ({ b, top }) => (
  <>
    {b.map((x) => (
      <Sequence key={x.vo} from={x.audio} durationInFrames={x.len - (x.audio - x.at)}>
        <Caption vo={x.vo} top={top} />
      </Sequence>
    ))}
  </>
);

// Giant outlined number
export const BigNum: React.FC<{ n: number | string; size: number; color?: string; fill?: string; style?: React.CSSProperties }> = ({ n, size, color = C.primary2, fill = "transparent", style }) => (
  <div style={{ fontFamily: HEAD, fontWeight: 800, fontSize: size, lineHeight: 0.9, color: fill, WebkitTextStroke: `${Math.max(3, size / 70)}px ${color}`, ...style }}>{n}</div>
);

// Store screenshot as a floating card, zoomed in on one feature
export const ShotCard: React.FC<{ src: string; ratio: number; h: number; shot: Shot; zoomT?: number; style?: React.CSSProperties }> = ({ src, ratio, h, shot, zoomT = 1, style }) => {
  const [, fx, fy, z] = shot;
  return (
    <div style={{ width: h * ratio, height: h, borderRadius: 40, overflow: "hidden", border: "2px solid rgba(167,139,250,0.4)", boxShadow: "0 50px 120px rgba(0,0,0,0.65), 0 0 80px rgba(124,58,237,0.25)", ...style }}>
      <Img src={src} style={{ width: "100%", height: "100%", transform: `scale(${1 + (z - 1) * zoomT})`, transformOrigin: `${fx * 100}% ${fy * 100}%` }} />
    </div>
  );
};

// ---------- BACKGROUND: hypnotic rings + slow spiral ----------
export const Hypno: React.FC<{ t: number; tint?: string }> = ({ t, tint = "rgba(124,58,237,0.9)" }) => {
  const breathe = 1 + 0.035 * Math.sin(t / 22);
  return (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 50%, #1c0b33 0%, #0a0410 55%, #040208 100%)", overflow: "hidden" }}>
      <AbsoluteFill style={{ opacity: 0.16, background: `repeating-conic-gradient(from ${t * 0.35}deg at 50% 50%, ${tint} 0deg 5deg, transparent 5deg 15deg)` }} />
      <AbsoluteFill style={{ background: "radial-gradient(circle, transparent 20%, rgba(4,2,8,0.85) 75%)" }} />
      <svg width={1920} height={1080} style={{ position: "absolute", transform: `scale(${breathe})` }}>
        {Array.from({ length: 13 }, (_, k) => (
          <circle
            key={k} cx={960} cy={540} r={70 + k * 72} fill="none"
            stroke={k % 3 === 0 ? C.celebrate : C.primary2} strokeOpacity={0.2 - k * 0.012} strokeWidth={k % 3 === 0 ? 3 : 2}
            strokeDasharray={`${18 + k * 9} ${26 + k * 7}`}
            transform={`rotate(${t * (k % 2 ? 0.25 : -0.18) * (1 + k * 0.06)} 960 540)`}
          />
        ))}
      </svg>
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 8, background: `linear-gradient(90deg, ${C.primary}, ${C.primary2}, ${C.celebrate})` }} />
    </AbsoluteFill>
  );
};

// Rank tracker at the top: 1..8, the current rank lit
const Tracker: React.FC<{ rank: number; wobble?: number }> = ({ rank, wobble = 0 }) => (
  <div style={{ position: "absolute", top: 40, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 14, transform: `rotate(${wobble * 3}deg)` }}>
    {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => {
      const on = n === rank;
      return (
        <div key={n} style={{ width: on ? 64 : 44, height: 44, borderRadius: 999, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: HEAD, fontWeight: 800, fontSize: 22, background: on ? (n === 1 ? C.celebrate : C.primary) : "rgba(255,255,255,0.05)", color: on ? "#fff" : "rgba(214,208,228,0.5)", border: on ? "none" : "2px solid rgba(167,139,250,0.22)" }}>
          {n}
        </div>
      );
    })}
  </div>
);

// ---------- HOOK ----------
// Frame 0 is fully drawn (no pop-in) so the outro can loop seamlessly back into it.
const Opening: React.FC<{ count: number }> = ({ count }) => (
  <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingBottom: 140 }}>
    <div style={{ fontFamily: BODY, fontWeight: 800, fontSize: 34, letterSpacing: 10, color: C.celebrate }}>8 ADHD PLANNER APPS · RANKED</div>
    <BigNum n={count} size={460} color={count === 1 ? C.celebrate : C.primary2} fill={count === 1 ? "rgba(251,146,60,0.18)" : "transparent"} />
  </AbsoluteFill>
);

const HookSeg: React.FC<{ seg: Seg }> = ({ seg }) => {
  const f = useCurrentFrame();
  const at = (k: number) => seg.b[k].audio;
  const count = hookCount(f);
  const ff = f >= FF_A && f < FF_B + 4;
  const glitch = f >= FF_A - 6 && f < FF_A + 8;
  const landed = pop(f, FF_B, 9);
  const question = f >= seg.b[3].at;
  const shakeX = glitch ? jit(f, 1) * 26 : ff ? jit(f, 2) * 8 : 0;
  return (
    <AbsoluteFill>
      {!question && (
        <AbsoluteFill style={{ transform: `translateX(${shakeX}px) scale(${f >= FF_B ? 1 + 0.08 * landed : 1})` }}>
          <AbsoluteFill style={{ filter: glitch || ff ? "drop-shadow(-10px 0 #ff2d6f) drop-shadow(10px 0 #22e3ff)" : "none" }}>
            <Opening count={count} />
          </AbsoluteFill>
          {/* stretched motion trail while fast-forwarding */}
          {ff && <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingBottom: 140, opacity: 0.35, transform: "scaleY(1.6)", filter: "blur(10px)" }}><BigNum n={count} size={460} /></AbsoluteFill>}
        </AbsoluteFill>
      )}
      {/* VCR on-screen display + scanlines */}
      {(ff || glitch) && (
        <>
          <AbsoluteFill style={{ background: "repeating-linear-gradient(0deg, rgba(0,0,0,0.28) 0px, rgba(0,0,0,0.28) 2px, transparent 2px, transparent 5px)" }} />
          <div style={{ position: "absolute", top: 110, left: 120, fontFamily: "monospace", fontWeight: 700, fontSize: 64, color: "#fff", textShadow: "-4px 0 #ff2d6f, 4px 0 #22e3ff" }}>▶▶ SKIP TO #1</div>
        </>
      )}
      {/* k4 + k5: the one question, then the disclosure */}
      {question && (
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingBottom: 160, gap: 30 }}>
          <div style={{ fontFamily: BODY, fontWeight: 800, fontSize: 40, color: C.muted, opacity: pop(f, seg.b[3].at) }}>Ranked by one question:</div>
          <div style={{ fontFamily: HEAD, fontWeight: 800, fontSize: 104, color: "#fff", textAlign: "center", lineHeight: 1.05, transform: `scale(${pop(f, seg.b[3].at + 10)})` }}>
            Does it help you <span style={{ color: C.celebrate, display: "inline-block", transform: `scale(${1 + 0.06 * Math.sin(f / 5)})` }}>start?</span>
          </div>
          <div style={{ marginTop: 26, opacity: pop(f, at(4)), transform: `scale(${pop(f, at(4))}) rotate(-2deg)`, padding: "18px 34px", borderRadius: 18, border: `3px dashed ${C.celebrate}`, fontFamily: BODY_STACK, fontWeight: 700, fontSize: 38, color: "#fff" }}>
            ⚖️ Full disclosure: we make #1. Judge it harder.
          </div>
        </AbsoluteFill>
      )}
      {TICKS.map((t) => <Sfx key={t} at={t} name="tick" vol={0.6} />)}
      <Sfx at={FF_A - 6} name="glitch" vol={0.45} />
      <Sfx at={FF_A} name="rewind" vol={0.5} />
      <Sfx at={FF_B} name="boom" vol={0.7} />
      <Sfx at={seg.b[3].at} name="sfx/whoosh.wav" vol={0.3} />
      <Captions b={seg.b} />
      <Voice b={seg.b} />
    </AbsoluteFill>
  );
};

// ---------- #1 FOCO ----------
// Every FOCO visual is a layer of the v2 store screenshots (store-screens/build.js -> layers.js --hd), so phones, cards
// and chips look exactly as designed and can pop out one by one. Never the old foco-N store images: those already
// contain a phone, so framing them again reads as a phone inside a phone.
type L = { src: string; kind: string; box: number[] };
const ALL = (LAYERS as { id: string; layers: L[] }[]).flatMap((s) => s.layers);
const lay = (n: string) => ALL.find((l) => l.src.endsWith(`/${n}.png`))!;
// a layer cut out of its 1613x2868 frame (box + glow padding), drawn `h` px tall (or `w` wide) centred on (cx, cy)
export const Cut: React.FC<{ n: string; h?: number; w?: number; cx: number; cy: number; pad?: number; also?: string[]; style?: React.CSSProperties }> = ({ n, h, w, cx, cy, pad = 50, also = [], style }) => {
  const [x, y, bw, bh] = lay(n).box;
  const k = h ? h / (bh + pad * 2) : w! / (bw + pad * 2);
  const W = (bw + pad * 2) * k, H = (bh + pad * 2) * k;
  return (
    <div style={{ position: "absolute", left: cx - W / 2, top: cy - H / 2, width: W, height: H, overflow: "hidden", ...style }}>
      {[n, ...also].map((m) => (
        <Img key={m} src={staticFile(lay(m).src)} style={{ position: "absolute", width: 1613 * k, height: 2868 * k, left: -(x - pad) * k, top: -(y - pad) * k, maxWidth: "none" }} />
      ))}
    </div>
  );
};
// pop forward from deep (small, blurred, tilted), then float
export const popStyle = (f: number, at: number, tilt = 0, float = 1): React.CSSProperties => {
  const q = pop(f, at, 13);
  return {
    transform: `translateY(${(1 - q) * 120 + Math.sin((f - at) / 22) * 8 * float}px) scale(${0.55 + q * 0.45}) rotate(${(1 - q) * tilt + Math.sin((f - at) / 30) * 0.8 * float}deg)`,
    filter: q < 0.98 ? `blur(${(1 - q) * 10}px)` : undefined,
    opacity: Math.min(1, q * 1.8),
  };
};
// thoughts swirling around the stuck freelancer (slide 1 chips)
const ORBIT: [string, number, number][] = [["s0-5", 300, 250], ["s0-6", 640, 140], ["s0-7", 980, 230]];
const CAROUSEL: [string, string][] = [["s4-2", "Your day"], ["s6-4", "Focus sounds"], ["s7-4", "Streaks"], ["s0-8", "A companion"]];

const OneSeg: React.FC<{ seg: Seg }> = ({ seg }) => {
  const f = useCurrentFrame();
  const i = idx(seg.b, f);
  const B = (k: number) => seg.b[k];
  const freezeA = FREEZE_A - seg.from;
  const shatter = SHATTER - seg.from;
  // f1: zoom through the "1" into the FOCO icon
  const through = ramp(f, 0, B(0).audio + 4, 0, 1, Easing.in(Easing.cubic));
  const iconIn = pop(f, B(0).audio, 10);
  // f2: the task card trembles harder until it freezes
  const tremble = f < freezeA ? ramp(f, B(1).audio, freezeA) * 7 : 0;
  const frozen = f >= freezeA && f < shatter;
  const ice = ramp(f, freezeA, freezeA + 14, 0, 1, Easing.out(Easing.cubic));
  const sh = f - shatter; // frames since shatter
  const still = (n: number) => (frozen ? freezeA : n); // frozen frames stop every float
  // f5: say it (first half), then scan it
  const scanAt = B(4).audio + s2f(DUR.f5 * 0.5);
  return (
    <AbsoluteFill>
      {/* rank badge */}
      {i >= 1 && (
        <div style={{ position: "absolute", top: 110, left: 70, display: "flex", alignItems: "center", gap: 14, padding: "10px 24px 10px 12px", borderRadius: 999, background: "rgba(251,146,60,0.16)", border: `2px solid ${C.celebrate}88`, opacity: pop(f, B(1).at), zIndex: 5 }}>
          <Img src={icon("foco")} style={{ width: 48, height: 48, borderRadius: 12 }} />
          <span style={{ fontFamily: HEAD, fontWeight: 800, fontSize: 30, color: "#fff" }}>#1 FOCO</span>
        </div>
      )}
      {/* f1 */}
      {i === 0 && (
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingBottom: 120 }}>
          <BigNum n={1} size={460} color={C.celebrate} fill="rgba(251,146,60,0.18)" style={{ position: "absolute", transform: `scale(${1 + through * 9})`, opacity: 1 - ramp(f, B(0).audio - 6, B(0).audio + 4) }} />
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 26, transform: `scale(${iconIn})` }}>
            <Img src={icon("foco")} style={{ width: 300, height: 300, borderRadius: 70, boxShadow: `0 0 ${80 + 30 * Math.sin(f / 6)}px rgba(124,58,237,0.8)` }} />
            <div style={{ fontFamily: HEAD, fontWeight: 800, fontSize: 90, color: "#fff" }}>FOCO</div>
          </div>
        </AbsoluteFill>
      )}
      {/* f2: the stuck freelancer, her thoughts circling, then the deck freezes */}
      {i === 1 && sh < 0 && (
        <AbsoluteFill>
          <div style={popStyle(still(f), B(1).audio, -4)}>
            <Cut n="s0-4" h={860} cx={540} cy={500} pad={40} also={["s0-2"]} />
          </div>
          {ORBIT.map(([n, cx, cy], k) => {
            const lf = still(f) - B(1).audio;
            return (
              <div key={n} style={popStyle(still(f), B(1).audio + 8 + k * 7, k % 2 ? 8 : -8)}>
                <Cut n={n} w={n === "s0-6" ? 300 : 380} cx={cx + Math.sin(lf / 20 + k * 2) * 26} cy={cy + Math.cos(lf / 24 + k) * 16} pad={30} />
              </div>
            );
          })}
          <div style={{ position: "absolute", left: 930, top: 380, transform: `translate(${jit(f, 3) * tremble}px, ${jit(f, 4) * tremble}px) scale(${pop(f, B(1).audio + 30)})` }}>
            <div style={{ padding: "44px 70px", borderRadius: 34, background: "rgba(17,13,32,0.94)", border: `3px solid ${frozen ? "#bfe8ff" : C.primary2}`, fontFamily: `${HEAD}, "Noto Color Emoji"`, fontWeight: 800, fontSize: 74, color: "#fff", whiteSpace: "nowrap", boxShadow: frozen ? "0 0 120px rgba(160,220,255,0.55), inset 0 0 80px rgba(200,240,255,0.35)" : "0 0 90px rgba(124,58,237,0.45)" }}>
              📊 Finish the deck
            </div>
            <svg width={900} height={380} viewBox="0 0 900 380" style={{ position: "absolute", left: "50%", top: "50%", transform: "translate(-50%,-50%)", overflow: "visible" }}>
              {[[450, 190, 100, -10], [450, 190, 820, 50], [450, 190, 250, 370], [450, 190, 700, 360], [450, 190, 20, 230], [450, 190, 580, -20], [450, 190, 890, 210]].map(([x1, y1, x2, y2], k) => (
                <path key={k} d={`M${x1},${y1} L${(x1 + x2) / 2 + 25 * Math.sin(k * 3)},${(y1 + y2) / 2 + 20 * Math.cos(k * 2)} L${x2},${y2}`} stroke="#e6f7ff" strokeWidth={4} fill="none" strokeDasharray={900} strokeDashoffset={900 * (1 - ice)} opacity={frozen ? 0.9 : 0} />
              ))}
            </svg>
          </div>
          {/* buffering spinner: the only thing still moving */}
          {frozen && (
            <svg width={110} height={110} style={{ position: "absolute", left: 1240, top: 640, transform: `rotate(${(f - freezeA) * 14}deg)` }}>
              <circle cx={55} cy={55} r={40} fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth={10} />
              <circle cx={55} cy={55} r={40} fill="none" stroke="#fff" strokeWidth={10} strokeDasharray="64 300" strokeLinecap="round" />
            </svg>
          )}
          {frozen && <AbsoluteFill style={{ boxShadow: `inset 0 0 ${260 * ice}px rgba(190,230,255,0.55)` }} />}
        </AbsoluteFill>
      )}
      {/* f3: shards, then the real steps screen with its 5-step card popping out */}
      {(i === 1 || i === 2) && sh >= 0 && (
        <AbsoluteFill>
          {sh < 24 && Array.from({ length: 14 }, (_, k) => {
            const ang = (k / 14) * Math.PI * 2 + k;
            const d = sh * (28 + (k % 4) * 9);
            return <div key={k} style={{ position: "absolute", left: 1330, top: 450, width: 70 + (k % 3) * 40, height: 40 + (k % 4) * 22, background: "rgba(200,235,255,0.7)", clipPath: "polygon(0 0, 100% 20%, 70% 100%, 10% 80%)", transform: `translate(${Math.cos(ang) * d}px, ${Math.sin(ang) * d}px) rotate(${sh * (k % 2 ? 22 : -18)}deg)`, opacity: 1 - sh / 24 }} />;
          })}
          <div style={popStyle(f, shatter + 4)}><Cut n="s5-3" h={830} cx={700} cy={490} /></div>
          <div style={popStyle(f, shatter + 14, 6)}><Cut n="s5-5" w={880} cx={1180} cy={470} pad={40} /></div>
          <div style={popStyle(f, shatter + 24, -6)}><Cut n="s5-2" w={420} cx={330} cy={250} pad={30} /></div>
        </AbsoluteFill>
      )}
      {/* f4: one timer, one task, one sound */}
      {i === 3 && (
        <AbsoluteFill>
          <div style={popStyle(f, B(3).at)}><Cut n="s6-4" h={830} cx={760} cy={490} /></div>
          <div style={popStyle(f, B(3).at + 12, 5)}><Cut n="s6-5" w={760} cx={1220} cy={690} pad={30} also={["s6-6"]} /></div>
        </AbsoluteFill>
      )}
      {/* f5: say it (recorder), then whip to scan it (scanner pulling tasks off paper) */}
      {i === 4 && (
        <AbsoluteFill style={{ transform: `translateX(${-ramp(f, scanAt - 6, scanAt + 6) * 1920}px)` }}>
          <AbsoluteFill>
            <div style={popStyle(f, B(4).at)}><Cut n="s3-2" h={830} cx={760} cy={490} /></div>
            <div style={popStyle(f, B(4).at + 10, 6)}><Cut n="s3-6" w={560} cx={1240} cy={330} pad={30} /></div>
            <div style={popStyle(f, B(4).at + 20, -5)}><Cut n="s3-7" w={560} cx={1240} cy={680} pad={30} /></div>
          </AbsoluteFill>
          <AbsoluteFill style={{ left: 1920 }}>
            <div style={popStyle(f, scanAt)}><Cut n="s2-2" h={830} cx={960} cy={490} also={["s2-3"]} /></div>
            {["s2-5", "s2-6", "s2-7", "s2-8"].map((n, k) => (
              <div key={n} style={popStyle(f, scanAt + 10 + k * 6, k % 2 ? 7 : -7)}>
                <Cut n={n} w={340} cx={[520, 1420, 540, 1400][k]} cy={[260, 400, 700, 760][k]} pad={24} />
              </div>
            ))}
          </AbsoluteFill>
        </AbsoluteFill>
      )}
      {/* f6: a turning carousel of designed phones */}
      {i === 5 && (
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingBottom: 170, perspective: 2400 }}>
          <div style={{ position: "relative", width: 420, height: 760, transformStyle: "preserve-3d", transform: `rotateY(${-(f - B(5).at) * 1.5}deg) scale(${pop(f, B(5).at)})` }}>
            {CAROUSEL.map(([n, label], k) => (
              <div key={n} style={{ position: "absolute", inset: 0, transform: `rotateY(${k * 90}deg) translateZ(470px)`, backfaceVisibility: "hidden" }}>
                <Cut n={n} h={700} cx={210} cy={350} />
                <div style={{ position: "absolute", top: 715, left: 0, right: 0, textAlign: "center", fontFamily: BODY, fontWeight: 800, fontSize: 32, color: "#fff" }}>{label}</div>
              </div>
            ))}
          </div>
        </AbsoluteFill>
      )}
      {/* f7: talk it out, and it hands you the task */}
      {i === 6 && (
        <AbsoluteFill>
          <div style={popStyle(f, B(6).at)}><Cut n="s1-5" h={830} cx={760} cy={490} /></div>
          <div style={popStyle(f, B(6).at + 14, 6)}><Cut n="s1-6" w={700} cx={1230} cy={470} pad={30} /></div>
        </AbsoluteFill>
      )}
      {/* f8: the thesis */}
      {i === 7 && (
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingBottom: 170, gap: 40 }}>
          <div style={{ position: "relative", width: 260, height: 260, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${pop(f, B(7).at)})` }}>
            {[0, 1, 2].map((k) => {
              const p = ((f - B(7).at + k * 20) % 60) / 60;
              return <div key={k} style={{ position: "absolute", width: 260, height: 260, borderRadius: 999, border: `4px solid ${C.celebrate}`, transform: `scale(${1 + p * 1.4})`, opacity: 1 - p }} />;
            })}
            <Img src={icon("foco")} style={{ width: 220, height: 220, borderRadius: 52 }} />
          </div>
          <div style={{ fontFamily: HEAD, fontWeight: 800, fontSize: 78, color: "#fff", textAlign: "center", lineHeight: 1.1, opacity: pop(f, B(7).at + 8) }}>
            Built for the moment<br /><span style={{ color: C.celebrate }}>before</span> you start.
          </div>
        </AbsoluteFill>
      )}
      <Sfx at={B(0).audio - 4} name="sfx/whoosh.wav" vol={0.4} />
      <Sfx at={freezeA} name="freeze" vol={0.6} />
      <Sfx at={shatter} name="shatter" vol={0.6} />
      <Sfx at={shatter + 14} name="tick" vol={0.4} />
      <Sfx at={scanAt - 6} name="sfx/whoosh.wav" vol={0.35} />
      {[3, 4, 5, 6, 7].map((k) => <Sfx key={k} at={B(k).at} name="sfx/whoosh.wav" vol={0.25} />)}
      <Captions b={seg.b} />
      <Voice b={seg.b} />
    </AbsoluteFill>
  );
};

// ---------- THE DRIFT ----------
const THOUGHTS = ["🍕 snacks?", "📱 one quick scroll", "🎵 that song again", "🐈 cat video", "🛒 did I order that?", "💭 what was I doing"];
const DriftSeg: React.FC<{ seg: Seg }> = ({ seg }) => {
  const f = useCurrentFrame();
  const notifAt = endOf("d1") - 2;
  const back = seg.b[1].at; // snap back when d2 starts
  const drift = f < back ? ramp(f, notifAt + 12, back - 6, 0, 1, Easing.inOut(Easing.sin)) : 0;
  const banner = f < back ? pop(f, notifAt, 13) : 0;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ opacity: f < back ? 1 : 0, transform: `translateX(${drift * 220}px) translateY(${drift * 60}px) rotate(${drift * 7}deg) scale(${1 - drift * 0.22})`, filter: `blur(${drift * 9}px) hue-rotate(${drift * 50}deg)` }}>
        <Tracker rank={2} wobble={drift} />
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingBottom: 140 }}>
          <BigNum n={2} size={460} style={{ transform: `scale(${0.6 + 0.4 * pop(f, 4)})` }} />
        </AbsoluteFill>
      </AbsoluteFill>
      {/* the thoughts that win */}
      {f >= notifAt + 20 && f < back && THOUGHTS.map((t, k) => {
        const local = f - (notifAt + 20 + k * 9);
        if (local < 0) return null;
        const x = 160 + ((k * 337) % 1500);
        const y = 760 - local * (5 + (k % 3)) + (k % 2) * 120;
        return <div key={t} style={{ position: "absolute", left: x + Math.sin(local / 9 + k) * 40, top: y, fontFamily: BODY_STACK, fontWeight: 700, fontSize: 40, color: "#fff", padding: "14px 28px", borderRadius: 999, background: "rgba(255,255,255,0.1)", border: "2px solid rgba(255,255,255,0.2)", opacity: Math.min(1, local / 8) }}>{t}</div>;
      })}
      {/* iOS-ish notification */}
      <div style={{ position: "absolute", top: 50 + (1 - banner) * -260, left: "50%", transform: "translateX(-50%)", width: 900, padding: "26px 32px", borderRadius: 36, background: "rgba(245,245,250,0.95)", display: "flex", alignItems: "center", gap: 24, boxShadow: "0 30px 80px rgba(0,0,0,0.5)" }}>
        <div style={{ width: 76, height: 76, borderRadius: 18, background: "#34C759", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 44, fontFamily: BODY_STACK }}>💬</div>
        <div style={{ flex: 1 }}>
          <div style={{ display: "flex", justifyContent: "space-between", fontFamily: BODY, fontWeight: 700, fontSize: 26, color: "#555" }}><span>MESSAGES</span><span>now</span></div>
          <div style={{ fontFamily: BODY, fontWeight: 700, fontSize: 36, color: "#111" }}>Hey, is the deck done yet?</div>
        </div>
      </div>
      {f >= back && (
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingBottom: 160 }}>
          <div style={{ fontFamily: HEAD, fontWeight: 800, fontSize: 96, color: "#fff", textAlign: "center", lineHeight: 1.1, transform: `scale(${pop(f, back)})` }}>
            That's why <span style={{ color: C.celebrate }}>#1</span><br />went first.
          </div>
        </AbsoluteFill>
      )}
      <Sfx at={notifAt} name="notif" vol={0.7} />
      <Sfx at={back} name="sfx/switch.wav" vol={0.6} />
      <Captions b={seg.b} />
      <Voice b={seg.b} />
    </AbsoluteFill>
  );
};

// ---------- #2 - #5 ----------
const RankSeg: React.FC<{ seg: Seg }> = ({ seg }) => {
  const f = useCurrentFrame();
  const id = seg.app!;
  const a = APPS[id];
  const B1 = seg.b[0].audio;
  const B2 = seg.b[1].audio;
  // number tunnel: flies at the camera, then settles in the left column
  const tunnel = ramp(f, 0, B1, 0, 1, Easing.out(Easing.cubic));
  const settle = ramp(f, B1 - 6, B1 + 10);
  const stamp = pop(f, B2 + 4, 8);
  const sway = Math.sin(f / 26) * 9;
  return (
    <AbsoluteFill style={{ transform: f >= B2 + 4 && f < B2 + 12 ? `translate(${jit(f, 5) * 12}px, ${jit(f, 6) * 12}px)` : "none" }}>
      {/* tunnel number */}
      {settle < 1 && (
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingBottom: 120, opacity: 1 - settle }}>
          <BigNum n={seg.rank!} size={460} style={{ transform: `scale(${0.15 + tunnel * 1.1})`, filter: `blur(${(1 - tunnel) * 6}px)` }} />
        </AbsoluteFill>
      )}
      {/* left: number, icon, name, verdicts */}
      <div style={{ position: "absolute", left: 150, top: 180, width: 820, display: "flex", flexDirection: "column", gap: 26, opacity: settle }}>
        <div style={{ display: "flex", alignItems: "center", gap: 34 }}>
          <BigNum n={seg.rank!} size={250} color={a.color} />
          <Img src={icon(id)} style={{ width: 150, height: 150, borderRadius: 36, transform: `scale(${pop(f, B1)})`, boxShadow: `0 0 60px ${a.color}55` }} />
        </div>
        <div style={{ fontFamily: HEAD, fontWeight: 800, fontSize: 92, color: "#fff", transform: `translateX(${(1 - pop(f, B1 + 4)) * -80}px)` }}>{a.name}</div>
        <div style={{ display: "flex", alignItems: "center", gap: 16, fontFamily: BODY, fontWeight: 700, fontSize: 40, color: "#fff", opacity: pop(f, B1 + 14) }}>
          <span style={{ color: C.green, fontSize: 48 }}>✓</span> {a.good}
        </div>
        {f >= B2 && (
          <div style={{ alignSelf: "flex-start", marginTop: 10, padding: "16px 30px", borderRadius: 16, border: `4px solid ${C.celebrate}`, color: C.celebrate, fontFamily: BODY, fontWeight: 800, fontSize: 40, textTransform: "uppercase", transform: `scale(${2.2 - stamp * 1.2}) rotate(${-4 + (1 - stamp) * 10}deg)`, opacity: Math.min(1, stamp * 2), transformOrigin: "left center" }}>
            ⚠ {a.watch}
          </div>
        )}
      </div>
      {/* right: the screenshot, slowly swaying in 3D */}
      <div style={{ position: "absolute", left: 1040, right: 80, top: 0, bottom: 0, display: "flex", alignItems: "center", justifyContent: "center", paddingBottom: 120, perspective: 1600 }}>
        <ShotCard src={shotSrc(id, a.shot[0])} ratio={a.ratio} h={id === "goblin" || id === "llamalife" ? 700 : 760} shot={a.shot} zoomT={ramp(f, B1, B1 + 60)} style={{ transform: `rotateY(${-16 + sway}deg) rotateX(4deg) translateY(${(1 - settle) * 200}px)`, opacity: settle }} />
      </div>
      <Sfx at={0} name="sfx/whoosh.wav" vol={0.45} />
      <Sfx at={B2 + 4} name="stamp" vol={0.6} />
      <Captions b={seg.b} />
      <Voice b={seg.b} />
    </AbsoluteFill>
  );
};

// ---------- SPEED ROUND ----------
const SPEED_APPS: [AppId, number][] = [["sunsama", 6], ["motion", 7], ["todoist", 8]];
const SpeedSeg: React.FC<{ seg: Seg }> = ({ seg }) => {
  const f = useCurrentFrame();
  const i = idx(seg.b, f);
  return (
    <AbsoluteFill>
      {/* speed lines */}
      <AbsoluteFill style={{ opacity: 0.22, background: `repeating-linear-gradient(90deg, transparent 0px, transparent ${60 + (f % 7) * 4}px, rgba(167,139,250,0.7) ${60 + (f % 7) * 4}px, rgba(167,139,250,0.7) ${63 + (f % 7) * 4}px)`, transform: `translateX(${-(f * 90) % 400}px)` }} />
      <div style={{ position: "absolute", top: 110, right: 90, padding: "10px 26px", borderRadius: 14, background: C.celebrate, fontFamily: HEAD, fontWeight: 800, fontSize: 40, color: "#fff", transform: `rotate(4deg) scale(${1 + 0.05 * Math.sin(f / 3)})` }}>1.2×</div>
      {i === 0 && (
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingBottom: 140 }}>
          <div style={{ fontFamily: HEAD, fontWeight: 800, fontSize: 190, fontStyle: "italic", color: "#fff", letterSpacing: -4, transform: `skewX(-12deg) scale(${pop(f, 0, 9)})`, textShadow: `-14px 0 ${C.primary}, -28px 0 rgba(124,58,237,0.4)` }}>
            SPEED ROUND
          </div>
        </AbsoluteFill>
      )}
      {SPEED_APPS.map(([id, rank], k) => {
        const b = seg.b[k + 1];
        if (i !== k + 1) return null;
        const a = APPS[id];
        const slam = pop(f, b.at, 9);
        const lf = f - b.at;
        return (
          <AbsoluteFill key={id} style={{ alignItems: "center", justifyContent: "center", paddingBottom: 140, transform: lf < 8 ? `translate(${jit(f, k) * 16}px, ${jit(f, k + 9) * 16}px)` : "none" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 60, padding: "50px 70px", borderRadius: 44, background: "rgba(10,4,16,0.85)", border: `3px solid ${a.color}`, boxShadow: `0 0 90px ${a.color}44`, transform: `scale(${2.4 - slam * 1.4}) rotate(${(1 - slam) * -8}deg)`, opacity: Math.min(1, slam * 2) }}>
              <BigNum n={rank} size={220} color={a.color} />
              <div style={{ display: "flex", flexDirection: "column", gap: 18, width: 640 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
                  <Img src={icon(id)} style={{ width: 100, height: 100, borderRadius: 24 }} />
                  <span style={{ fontFamily: HEAD, fontWeight: 800, fontSize: 72, color: "#fff" }}>{a.name}</span>
                </div>
                <div style={{ fontFamily: BODY, fontWeight: 700, fontSize: 36, color: "#fff" }}><span style={{ color: C.green }}>✓</span> {a.good}</div>
                <div style={{ fontFamily: BODY, fontWeight: 700, fontSize: 36, color: C.celebrate, opacity: ramp(f, b.audio + s2f(DUR[b.vo] * 0.55), b.audio + s2f(DUR[b.vo] * 0.55) + 6) }}>⚠ {a.watch}</div>
              </div>
              <ShotCard src={shotSrc(id, a.shot[0])} ratio={a.ratio} h={420} shot={a.shot} zoomT={0.6} style={{ transform: "rotate(3deg)" }} />
            </div>
          </AbsoluteFill>
        );
      })}
      <Sfx at={0} name="rewind" vol={0.35} />
      {SPEED_APPS.map(([id], k) => <Sfx key={id} at={seg.b[k + 1].at} name="stamp" vol={0.65} />)}
      <Captions b={seg.b} />
      <Voice b={seg.b} />
    </AbsoluteFill>
  );
};

// ---------- OUTRO: back to #1, then loop into the opening frame ----------
const OutroSeg: React.FC<{ seg: Seg }> = ({ seg }) => {
  const f = useCurrentFrame();
  const loopA = endOf("o2") + 4;
  const toOpening = ramp(f, loopA, seg.len - 1);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingBottom: 170, gap: 30, opacity: 1 - toOpening }}>
        <div style={{ position: "relative", transform: `scale(${pop(f, seg.b[0].audio)})` }}>
          <div style={{ position: "absolute", inset: -60, borderRadius: 999, background: `conic-gradient(from ${f * 4}deg, ${C.celebrate}, ${C.primary}, ${C.primary2}, ${C.celebrate})`, filter: "blur(40px)", opacity: 0.6 }} />
          <Img src={icon("foco")} style={{ position: "relative", width: 260, height: 260, borderRadius: 60 }} />
        </div>
        <div style={{ fontFamily: HEAD, fontWeight: 800, fontSize: 84, color: "#fff", opacity: pop(f, seg.b[0].audio + 8) }}>
          Start with <span style={{ color: C.celebrate }}>#1</span>
        </div>
        <div style={{ fontFamily: BODY, fontWeight: 700, fontSize: 38, color: C.muted, opacity: pop(f, seg.b[0].audio + 16) }}>FOCO · ADHD Task Planner · App Store + Google Play</div>
        {f >= seg.b[1].audio && (
          <div style={{ marginTop: 10, fontFamily: BODY_STACK, fontWeight: 800, fontSize: 44, color: "#fff", transform: `rotate(${f * 6}deg)`, display: "inline-block" }}>🔁</div>
        )}
      </AbsoluteFill>
      <AbsoluteFill style={{ opacity: toOpening }}>
        <Opening count={8} />
      </AbsoluteFill>
      <Sfx at={seg.b[0].audio - 4} name="boom" vol={0.5} />
      <Sfx at={loopA} name="rewind" vol={0.35} />
      <Captions b={seg.b} />
      <Voice b={seg.b} />
    </AbsoluteFill>
  );
};

const rankAt = (f: number) => {
  const s = SEG.find((x) => f >= x.from && f < x.from + x.len) ?? SEG[SEG.length - 1];
  const lf = f - s.from;
  if (s.kind === "hook") return hookCount(lf);
  if (s.kind === "rank") return s.rank!;
  if (s.kind === "speed") return lf < s.b[1].at ? 5 : 6 + Math.min(2, idx(s.b, lf) - 1);
  if (s.kind === "outro") return lf >= endOf("o2") + 4 ? 8 : 1;
  return 1;
};

export const UnstuckRank: React.FC = () => {
  const f = useCurrentFrame();
  const t = motionT(f);
  const frozen = f >= FREEZE_A && f < SHATTER;
  const gray = frozen ? ramp(f, FREEZE_A, FREEZE_A + 10) : 0;
  const drift = SEG.find((s) => s.kind === "drift")!;
  const inDrift = f >= drift.from && f < drift.from + drift.len;
  const musicVol = interpolate(f, [0, 20, UR_TOTAL - 40, UR_TOTAL], [0.05, 0.08, 0.08, 0.05], { extrapolateRight: "clamp" }) * (frozen ? 0.25 : 1);
  return (
    <AbsoluteFill style={{ background: C.bg, filter: gray ? `grayscale(${gray * 0.85}) brightness(${1 - gray * 0.15})` : "none" }}>
      <Hypno t={t} tint={frozen ? "rgba(180,220,255,0.9)" : undefined} />
      <Audio src={staticFile("music/dreamscape.mp3")} volume={musicVol} loop />
      {!inDrift && <Tracker rank={rankAt(f)} />}
      {SEG.map((s, k) => (
        <Sequence key={k} from={s.from} durationInFrames={s.len}>
          {s.kind === "hook" && <HookSeg seg={s} />}
          {s.kind === "one" && <OneSeg seg={s} />}
          {s.kind === "drift" && <DriftSeg seg={s} />}
          {s.kind === "rank" && <RankSeg seg={s} />}
          {s.kind === "speed" && <SpeedSeg seg={s} />}
          {s.kind === "outro" && <OutroSeg seg={s} />}
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
