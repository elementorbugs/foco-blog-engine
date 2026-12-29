// CapCut-style talking-head explainer (9:16), from a viral Hebrew Claude-skill reel (2026-10-27): the presenter sits in
// the lower half, an animated UI card above swaps on every sentence, 2-3 word captions sit under the presenter, and every
// on-screen event has its own sound (pop, typing, stamp, tick, chime). Presenter = FOCO on the rig by default, or a real
// face clip via `face` (path under public/, cropped to the lower half).
// New video: src/talkinghead/<slug>/flow.json {text, scenes: [cue, beatId]} -> `cd tts && python edge-flow.py talkinghead/<slug>`
// -> config with one Beat per scene id -> Root. Card timing inside a beat comes from cue words, so pops land on speech.
import React from "react";
import { AbsoluteFill, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio, Video } from "@remotion/media";
import { BODY } from "../Composition";
import { FocoRig, type FocoMotion, type FocoState } from "../foco/FocoRig";

export const TH_FPS = 30;
const HOLD = 1.0; // seconds after the last word
const INK = "#1b1230", PURPLE = "#7C3AED", LILAC = "#A78BFA", ORANGE = "#FB923C", RED = "#e5484d", GREEN = "#22c55e";
const CARD: React.CSSProperties = { background: "#fbfaff", borderRadius: 34, boxShadow: "0 30px 60px rgba(0,0,0,0.35)", fontFamily: BODY, color: INK };

type Word = { w: string; t: number; e: number };
export type THTiming = { duration: number; words: Word[]; scenes: { img: string; t: number }[] };

export type Card =
  | { kind: "badge"; big: string; small: string }
  | { kind: "strike"; from: string; to: string; toCue: string }
  | { kind: "prompt"; label: string; text: string; cue: string }
  | { kind: "slam"; text: string; sub?: string; tint: string; sfx: string }
  | { kind: "phone"; src: string; srcW: number; crop: [number, number, number, number]; label: string }
  | { kind: "steps"; title: string; items: { text: string; min: number; cue: string }[] }
  | { kind: "calendar"; day: string; items: { time: string; text: string; cue: string }[] }
  | { kind: "stamps"; stamp: string; items: { text: string; cue: string }[] }
  | { kind: "timer"; label: string; toMin: number; pill: string }
  | { kind: "done"; title: string; sub: string }
  | { kind: "comment"; handle: string; avatar: string; word: string };

export type Beat = { card: Card; foco: FocoState; motion?: FocoMotion };
export type TalkingHeadCfg = { audio: string; timing: THTiming; beats: Record<string, Beat>; highlight: string[]; bg: string; face?: string };

export const thTotal = (c: TalkingHeadCfg) => Math.round((c.timing.duration + HOLD) * TH_FPS);

const norm = (w: string) => w.toLowerCase().replace(/[^a-z0-9']/g, "");
const clean = (w: string) => w.replace(/[^A-Za-z0-9'?!-]/g, "").toUpperCase();

// frame (relative to the beat) where a cue word is first spoken after the beat starts
type CueFn = (word: string) => number;
const makeCue = (words: Word[], start: number, fps: number): CueFn => (word) => {
  const w = words.find((x) => x.t >= start - 0.01 && norm(x.w) === norm(word));
  return w ? Math.round((w.t - start) * fps) : 0;
};

// SFX_BUS: effects stacked on the voice peaked +0.4 dB (clipping) at 1.0; 0.7 keeps the mix under 0 dB
const SFX_BUS = 0.7;
const Sfx: React.FC<{ at: number; name: string; vol?: number }> = ({ at, name, vol = 0.55 }) => (
  <Sequence from={Math.max(0, at)} durationInFrames={60} layout="none">
    <Audio src={staticFile(name)} volume={vol * SFX_BUS} />
  </Sequence>
);

const usePop = (at = 0, damping = 11) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: f - at, fps, config: { damping, stiffness: 220 } });
};

// card slot: centred in the upper zone (y 220-760), clear of FOCO's head, springs up on the cut
const Slot: React.FC<{ children: React.ReactNode; w?: number; tilt?: number }> = ({ children, w = 860, tilt = 0 }) => {
  const s = usePop();
  return (
    <div style={{ position: "absolute", left: (1080 - w) / 2, width: w, top: 220, height: 540, display: "flex", alignItems: "center", justifyContent: "center", perspective: 1400 }}>
      <div style={{ width: "100%", transform: `translateY(${(1 - s) * 90}px) scale(${0.7 + s * 0.3}) rotateY(${tilt}deg)`, opacity: Math.min(1, s * 2) }}>{children}</div>
    </div>
  );
};

const Badge: React.FC<{ c: Extract<Card, { kind: "badge" }> }> = ({ c }) => (
  <Slot w={840}>
    <Sfx at={0} name="explainer-sfx/pop.wav" />
    <div style={{ ...CARD, padding: "44px 50px", display: "flex", alignItems: "center", gap: 34 }}>
      <div style={{ fontWeight: 800, fontSize: 116, color: PURPLE, lineHeight: 1 }}>{c.big}</div>
      <div style={{ flex: 1, fontWeight: 700, fontSize: 46, lineHeight: 1.15 }}>{c.small}</div>
    </div>
  </Slot>
);

const Strike: React.FC<{ c: Extract<Card, { kind: "strike" }>; cue: CueFn }> = ({ c, cue }) => {
  const f = useCurrentFrame();
  const at = cue(c.toCue);
  const line = interpolate(f, [12, 22], [0, 100], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const s2 = usePop(at);
  return (
    <Slot w={820}>
      <Sfx at={0} name="explainer-sfx/pop-soft.wav" />
      <Sfx at={12} name="explainer-sfx/wrong.wav" vol={0.35} />
      <Sfx at={at} name="explainer-sfx/check.wav" />
      <div style={{ ...CARD, padding: "40px 50px" }}>
        <div style={{ position: "relative", display: "inline-block", fontWeight: 800, fontSize: 64, color: "#8b83a3" }}>
          {c.from}
          <div style={{ position: "absolute", left: -8, top: "52%", height: 9, width: `calc(${line}% + 16px)`, background: RED, borderRadius: 6, transform: "rotate(-3deg)" }} />
        </div>
        <div style={{ marginTop: 26, display: "flex", alignItems: "center", gap: 20, fontWeight: 800, fontSize: 64, color: PURPLE, opacity: s2, transform: `translateX(${(1 - s2) * -40}px)` }}>
          <span style={{ width: 62, height: 62, borderRadius: 31, background: GREEN, color: "#fff", fontSize: 40, display: "flex", alignItems: "center", justifyContent: "center" }}>✓</span>
          {c.to}
        </div>
      </div>
    </Slot>
  );
};

const Prompt: React.FC<{ c: Extract<Card, { kind: "prompt" }>; cue: CueFn }> = ({ c, cue }) => {
  const f = useCurrentFrame();
  const at = cue(c.cue);
  const n = Math.round(interpolate(f, [at, at + 22], [0, c.text.length], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const caret = Math.floor(f / 8) % 2 === 0;
  return (
    <Slot w={860}>
      <Sfx at={0} name="explainer-sfx/pop-soft.wav" />
      <Sequence from={at} durationInFrames={24} layout="none"><Audio src={staticFile("explainer-sfx/typing.wav")} volume={0.45} /></Sequence>
      <div style={{ ...CARD, padding: "36px 44px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14, fontWeight: 700, fontSize: 34, color: PURPLE }}>
          <Img src={staticFile("apps/foco-icon.png")} style={{ width: 52, height: 52, borderRadius: 14 }} />
          {c.label}
        </div>
        <div style={{ marginTop: 26, padding: "26px 30px", borderRadius: 22, border: `3px solid ${LILAC}`, fontWeight: 800, fontSize: 58, minHeight: 80 }}>
          {c.text.slice(0, n)}
          <span style={{ display: "inline-block", width: 5, height: 58, marginLeft: 6, verticalAlign: "-8px", background: PURPLE, opacity: caret ? 1 : 0 }} />
        </div>
      </div>
    </Slot>
  );
};

const Slam: React.FC<{ c: Extract<Card, { kind: "slam" }> }> = ({ c }) => {
  const f = useCurrentFrame();
  const s = usePop(0, 9);
  const shake = f < 10 ? Math.sin(f * 2.4) * (10 - f) * 1.6 : 0;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 220, height: 540, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", transform: `translateX(${shake}px)` }}>
      <Sfx at={0} name={c.sfx} vol={0.7} />
      <div style={{ fontFamily: BODY, fontWeight: 800, fontSize: 190, color: c.tint, transform: `scale(${2.2 - s * 1.2})`, opacity: Math.min(1, s * 1.5), textShadow: `0 0 50px ${c.tint}88`, letterSpacing: -4 }}>{c.text}</div>
      {c.sub && <div style={{ fontFamily: BODY, fontWeight: 700, fontSize: 48, color: "#fff", opacity: s * 0.85 }}>{c.sub}</div>}
    </div>
  );
};

// a real app screenshot, cropped to one readable region ([x, y, w, h] in source px) so the text reads on a phone
const SHOT_W = 820;
const Phone: React.FC<{ c: Extract<Card, { kind: "phone" }> }> = ({ c }) => {
  const f = useCurrentFrame();
  const tilt = interpolate(f, [0, 45], [-18, -4], { extrapolateRight: "clamp" });
  const s = usePop(8);
  const [x, y, w, h] = c.crop;
  const k = SHOT_W / w;
  return (
    <Slot w={SHOT_W} tilt={tilt}>
      <Sfx at={0} name="explainer-sfx/swipe.wav" />
      <Sfx at={8} name="explainer-sfx/pop.wav" vol={0.4} />
      <div style={{ position: "relative", height: h * k, borderRadius: 34, overflow: "hidden", border: `3px solid ${LILAC}66`, boxShadow: "0 40px 80px rgba(0,0,0,0.5)" }}>
        <Img src={staticFile(c.src)} style={{ position: "absolute", left: -x * k, top: -y * k, width: c.srcW * k }} />
      </div>
      <div style={{ position: "absolute", right: -16, top: -38, ...CARD, borderRadius: 22, padding: "14px 26px", fontWeight: 800, fontSize: 36, color: PURPLE, transform: `scale(${s}) rotate(4deg)` }}>{c.label}</div>
    </Slot>
  );
};

const Steps: React.FC<{ c: Extract<Card, { kind: "steps" }>; cue: CueFn }> = ({ c, cue }) => (
  <Slot w={860}>
    <Sfx at={0} name="explainer-sfx/pop-soft.wav" />
    <div style={{ ...CARD, padding: "34px 40px" }}>
      <div style={{ fontWeight: 700, fontSize: 28, color: PURPLE, letterSpacing: 3 }}>YOUR PLAN</div>
      <div style={{ fontWeight: 800, fontSize: 52, marginBottom: 18 }}>{c.title}</div>
      {c.items.map((it, i) => <StepRow key={i} n={i + 1} it={it} at={cue(it.cue)} />)}
    </div>
  </Slot>
);

const StepRow: React.FC<{ n: number; it: { text: string; min: number }; at: number }> = ({ n, it, at }) => {
  const s = usePop(at);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 22, marginTop: 14, padding: "18px 22px", borderRadius: 22, background: "#f0ebff", opacity: Math.min(1, s * 2), transform: `translateX(${(1 - s) * 80}px)` }}>
      <Sfx at={at} name="explainer-sfx/pop.wav" vol={0.45} />
      <div style={{ width: 54, height: 54, borderRadius: 27, background: LILAC, color: "#fff", fontWeight: 800, fontSize: 30, display: "flex", alignItems: "center", justifyContent: "center" }}>{n}</div>
      <div style={{ flex: 1, fontWeight: 700, fontSize: 40 }}>{it.text}</div>
      <div style={{ padding: "8px 16px", borderRadius: 14, background: PURPLE, color: "#fff", fontWeight: 800, fontSize: 28 }}>{it.min} min</div>
    </div>
  );
};

const Calendar: React.FC<{ c: Extract<Card, { kind: "calendar" }>; cue: CueFn }> = ({ c, cue }) => {
  const base = cue("every");
  return (
    <Slot w={820}>
      <Sfx at={0} name="explainer-sfx/swipe.wav" vol={0.4} />
      <div style={{ ...CARD, padding: "34px 40px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 800, fontSize: 44 }}>
          <span>{c.day}</span>
          <span style={{ color: PURPLE }}>📅</span>
        </div>
        {c.items.map((it, i) => {
          const at = Math.max(base + i * 7, cue(it.cue));
          return <CalRow key={i} it={it} at={at} />;
        })}
      </div>
    </Slot>
  );
};

const CalRow: React.FC<{ it: { time: string; text: string }; at: number }> = ({ it, at }) => {
  const s = usePop(at);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 22, marginTop: 18 }}>
      <Sfx at={at} name="explainer-sfx/pop-soft.wav" />
      <div style={{ width: 130, fontWeight: 700, fontSize: 30, color: "#8b83a3" }}>{it.time}</div>
      <div style={{ flex: 1, padding: "18px 24px", borderRadius: 18, background: PURPLE, color: "#fff", fontWeight: 800, fontSize: 36, transformOrigin: "left center", transform: `scaleX(${s})`, opacity: Math.min(1, s * 2) }}>{it.text}</div>
    </div>
  );
};

const Stamps: React.FC<{ c: Extract<Card, { kind: "stamps" }>; cue: CueFn }> = ({ c, cue }) => (
  <Slot w={820}>
    <Sfx at={0} name="explainer-sfx/pop-soft.wav" />
    <div style={{ ...CARD, padding: "30px 40px" }}>
      {c.items.map((it, i) => <StampRow key={i} text={it.text} stamp={c.stamp} at={cue(it.cue) + 4} />)}
    </div>
  </Slot>
);

const StampRow: React.FC<{ text: string; stamp: string; at: number }> = ({ text, stamp, at }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: f - at, fps, config: { damping: 14, stiffness: 400 } });
  return (
    <div style={{ position: "relative", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "22px 10px", borderBottom: "2px solid #ece7fa" }}>
      <Sfx at={at} name="unstuck-sfx/stamp.wav" vol={0.5} />
      <span style={{ fontWeight: 800, fontSize: 52, opacity: f >= at ? 0.45 : 1 }}>{text}</span>
      <span style={{ border: `6px solid ${RED}`, color: RED, borderRadius: 14, padding: "2px 18px", fontWeight: 800, fontSize: 44, transform: `rotate(-12deg) scale(${f < at ? 0 : 2.4 - s * 1.4})`, opacity: f < at ? 0 : 1 }}>{stamp}</span>
    </div>
  );
};

const Timer: React.FC<{ c: Extract<Card, { kind: "timer" }> }> = ({ c }) => {
  const f = useCurrentFrame();
  const RUN = 60;
  const p = interpolate(f, [6, 6 + RUN], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: (x) => 1 - (1 - x) ** 2 });
  const secs = Math.round(p * c.toMin * 60);
  const mm = String(Math.floor(secs / 60)).padStart(2, "0"), ss = String(secs % 60).padStart(2, "0");
  const pill = usePop(6 + RUN);
  const R = 92, L = 2 * Math.PI * R;
  return (
    <Slot w={820}>
      <Sfx at={0} name="explainer-sfx/pop-soft.wav" />
      {Array.from({ length: 10 }, (_, i) => <Sfx key={i} at={6 + i * 6} name="unstuck-sfx/tick.wav" vol={0.4} />)}
      <Sfx at={6 + RUN} name="sfx/ding.wav" vol={0.4} />
      <div style={{ ...CARD, background: "#120b22", color: "#fff", padding: "40px 46px", display: "flex", alignItems: "center", gap: 40, border: `3px solid ${ORANGE}55` }}>
        <svg width={220} height={220} viewBox="0 0 220 220">
          <circle cx={110} cy={110} r={R} fill="none" stroke="#2a2140" strokeWidth={16} />
          <circle cx={110} cy={110} r={R} fill="none" stroke={ORANGE} strokeWidth={16} strokeLinecap="round" strokeDasharray={L} strokeDashoffset={L * (1 - p)} transform="rotate(-90 110 110)" />
        </svg>
        <div>
          <div style={{ fontWeight: 700, fontSize: 30, color: "#b8b0cc" }}>{c.label}</div>
          <div style={{ fontWeight: 800, fontSize: 104, fontVariantNumeric: "tabular-nums", letterSpacing: 2 }}>{mm}:{ss}</div>
          <div style={{ display: "inline-block", marginTop: 6, padding: "8px 22px", borderRadius: 16, background: ORANGE, color: INK, fontWeight: 800, fontSize: 32, transform: `scale(${pill})` }}>{c.pill}</div>
        </div>
      </div>
    </Slot>
  );
};

const Done: React.FC<{ c: Extract<Card, { kind: "done" }> }> = ({ c }) => {
  const s = usePop(6, 8);
  return (
    <Slot w={780}>
      <Sfx at={0} name="explainer-sfx/riser.wav" vol={0.3} />
      <Sfx at={6} name="explainer-sfx/cash.wav" vol={0.5} />
      <div style={{ ...CARD, padding: "40px 44px", display: "flex", alignItems: "center", gap: 30 }}>
        <div style={{ width: 120, height: 120, borderRadius: 60, background: GREEN, color: "#fff", fontSize: 76, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${s})` }}>✓</div>
        <div>
          <div style={{ fontWeight: 800, fontSize: 64 }}>{c.title}</div>
          <div style={{ fontWeight: 700, fontSize: 34, color: "#8b83a3" }}>{c.sub}</div>
        </div>
      </div>
    </Slot>
  );
};

const Comment: React.FC<{ c: Extract<Card, { kind: "comment" }> }> = ({ c }) => {
  const s = usePop(10);
  return (
    <Slot w={800}>
      <Sfx at={0} name="unstuck-sfx/notif.wav" vol={0.5} />
      <div style={{ ...CARD, background: "#17122a", color: "#fff", padding: "30px 36px", display: "flex", alignItems: "center", gap: 24 }}>
        <Img src={staticFile(c.avatar)} style={{ width: 92, height: 92, borderRadius: 46 }} />
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 700, fontSize: 30, color: "#b8b0cc" }}>{c.handle} · reply</div>
          <div style={{ fontWeight: 800, fontSize: 62 }}>{c.word}</div>
        </div>
        <div style={{ fontSize: 54, transform: `scale(${s})`, color: "#ff4d6d" }}>♥</div>
      </div>
    </Slot>
  );
};

const CardView: React.FC<{ card: Card; cue: CueFn }> = ({ card, cue }) => {
  switch (card.kind) {
    case "badge": return <Badge c={card} />;
    case "strike": return <Strike c={card} cue={cue} />;
    case "prompt": return <Prompt c={card} cue={cue} />;
    case "slam": return <Slam c={card} />;
    case "phone": return <Phone c={card} />;
    case "steps": return <Steps c={card} cue={cue} />;
    case "calendar": return <Calendar c={card} cue={cue} />;
    case "stamps": return <Stamps c={card} cue={cue} />;
    case "timer": return <Timer c={card} />;
    case "done": return <Done c={card} />;
    case "comment": return <Comment c={card} />;
  }
};

// 2-3 word chunks, broken at punctuation; the spoken word gets a box (karaoke), highlight words go orange
const Captions: React.FC<{ words: Word[]; hl: Set<string> }> = ({ words, hl }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / fps;
  const cs: Word[][] = [];
  let cur: Word[] = [];
  for (const w of words) {
    cur.push(w);
    if (cur.length === 3 || /[,.?!]$/.test(w.w)) { cs.push(cur); cur = []; }
  }
  if (cur.length) cs.push(cur);
  const i = Math.max(0, cs.findIndex((c, j) => t < (cs[j + 1]?.[0].t ?? Infinity)));
  const c = cs[i];
  const pop = spring({ frame: f - Math.round(c[0].t * fps), fps, config: { damping: 14, stiffness: 260 } });
  return (
    <div style={{ position: "absolute", left: 50, right: 50, top: 1300, textAlign: "center", fontFamily: BODY, fontWeight: 800, fontSize: 76, lineHeight: 1.15, color: "#fff", WebkitTextStroke: "3px #120b22", paintOrder: "stroke", textShadow: "0 6px 0 #120b22", transform: `scale(${0.85 + pop * 0.15})` }}>
      {c.map((w, j) => {
        const word = clean(w.w);
        const now = t >= w.t && (j === c.length - 1 || t < c[j + 1].t);
        const box: React.CSSProperties = now ? { background: "#120b22", borderRadius: 14, padding: "0 14px", WebkitTextStroke: "0px", textShadow: "none" } : {};
        return <span key={j} style={{ color: hl.has(word) ? ORANGE : "#fff", marginRight: j < c.length - 1 ? 22 : 0, ...box }}>{word}</span>;
      })}
    </div>
  );
};

export const TalkingHead: React.FC<{ cfg: TalkingHeadCfg }> = ({ cfg }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const total = thTotal(cfg);
  const sc = cfg.timing.scenes;
  const vol = interpolate(f, [0, 10, total - 20, total], [0, 0.1, 0.1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ background: cfg.bg }}>
      <Audio src={staticFile("music/dreamscape.mp3")} volume={vol} />
      <Audio src={staticFile(cfg.audio)} />
      {cfg.face && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 860, bottom: 0, overflow: "hidden" }}>
          <Video src={staticFile(cfg.face)} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </div>
      )}
      {sc.map((s, i) => {
        const from = Math.round(s.t * fps);
        const to = i + 1 < sc.length ? Math.round(sc[i + 1].t * fps) : total;
        const beat = cfg.beats[s.img];
        return (
          <Sequence key={s.img} from={from} durationInFrames={to - from}>
            {!cfg.face && <FocoRig state={beat.foco} size={820} x={540} y={1270} motion={{ breathe: true, blink: true, ...beat.motion }} delay={-30} />}
            <CardView card={beat.card} cue={makeCue(cfg.timing.words, s.t, fps)} />
          </Sequence>
        );
      })}
      <Captions words={cfg.timing.words} hl={new Set(cfg.highlight)} />
    </AbsoluteFill>
  );
};
