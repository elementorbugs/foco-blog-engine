// TalkingHead v2 engine: the edit language of the reference reel measured frame by frame (viral-lab, 2026-10-28), after
// Adi called v1 (small cards over a static FOCO) "very low level". What makes the reference feel high-end:
// - full-screen scenes that alternate a light (#f3f1f8) and a dark theme; the presenter only owns the hook and the close
// - the signature cut: the next scene arrives as a rounded card growing from the centre until it fills the frame,
//   while the old one sinks back; same-theme cuts push sideways instead
// - two huge words mid-screen, revealed word by word on the voice (blur + rise), in the theme's ink, key word coloured
// - nothing is ever still: every scene slowly pushes in, the content keeps updating inside the shot, real app footage
//   plays inside a floating phone
import React from "react";
import { AbsoluteFill, Sequence, interpolate, random, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio, Video } from "@remotion/media";
import { BODY } from "../Composition";

export const ST_FPS = 30;
const OVER = 14; // frames a scene stays under the next one while it enters
const HOLD = 1.0;

export type Theme = { bg: string; ink: string; sub: string; hl: string; card: string; stroke: string };
export const LIGHT: Theme = { bg: "#f3f1f8", ink: "#140d24", sub: "#6b6380", hl: "#7C3AED", card: "#ffffff", stroke: "rgba(20,13,36,0.08)" };
export const DARK: Theme = { bg: "#07050c", ink: "#ffffff", sub: "#b8b0cc", hl: "#FB923C", card: "#14101f", stroke: "rgba(167,139,250,0.22)" };

type Word = { w: string; t: number; e: number };
export type StTiming = { duration: number; words: Word[]; scenes: { img: string; t: number }[] };
export type CueFn = (word: string, nth?: number) => number;
export type SceneProps = { dur: number; cue: CueFn; th: Theme };
export type Scene = { theme: Theme; enter: "expand" | "push" | "none"; caption?: number | null; View: React.FC<SceneProps> };
export type StageCfg = { audio: string; timing: StTiming; scenes: Record<string, Scene>; highlight: string[] };

export const stageTotal = (c: StageCfg) => Math.round((c.timing.duration + HOLD) * ST_FPS);

const norm = (w: string) => w.toLowerCase().replace(/[^a-z0-9']/g, "");
const makeCue = (words: Word[], start: number, fps: number): CueFn => (word, nth = 0) => {
  const hits = words.filter((x) => x.t >= start - 0.01 && norm(x.w) === norm(word));
  const w = hits[nth] ?? hits[0];
  return w ? Math.round((w.t - start) * fps) : 0;
};

// SFX_BUS keeps stacked effects + voice under 0 dB (measured on v1)
const SFX_BUS = 0.7;
export const Sfx: React.FC<{ at: number; name: string; vol?: number }> = ({ at, name, vol = 0.5 }) => (
  <Sequence from={Math.max(0, at)} durationInFrames={75} layout="none">
    <Audio src={staticFile(name)} volume={vol * SFX_BUS} />
  </Sequence>
);

export const useSpring = (at = 0, damping = 12, stiffness = 200) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: f - at, fps, config: { damping, stiffness } });
};

// a real screen recording in a floating phone; cuts jump to another point of the recording mid-shot
export type Clip = { src: string; from: number; rate?: number; cuts?: { at: number; from: number; rate?: number }[] };
export const Phone: React.FC<{ clip: Clip; w: number; x: number; y: number; tilt?: number; delay?: number }> = ({ clip, w, x, y, tilt = 0, delay = 0 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = useSpring(delay, 14, 160);
  const h = w * (832 / 384);
  const t = f / fps;
  const seg = [{ at: 0, from: clip.from, rate: clip.rate }, ...(clip.cuts ?? [])];
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, perspective: 1600 }}>
      <div style={{ width: "100%", height: "100%", borderRadius: w * 0.13, padding: w * 0.025, background: "linear-gradient(145deg,#2a2537,#0b0911)", boxShadow: "0 50px 90px rgba(10,5,25,0.45), inset 0 0 0 2px rgba(255,255,255,0.08)", transform: `translateY(${(1 - s) * 140}px) rotateY(${tilt + Math.sin(t * 1.3) * 3}deg) rotateX(${Math.sin(t * 0.9) * 2}deg)`, opacity: Math.min(1, s * 2) }}>
        <div style={{ position: "relative", width: "100%", height: "100%", borderRadius: w * 0.11, overflow: "hidden", background: "#000" }}>
          {seg.map((c, i) => {
            const start = Math.round(c.at * fps);
            const end = i + 1 < seg.length ? Math.round(seg[i + 1].at * fps) : 100000;
            return (
              <Sequence key={i} from={start} durationInFrames={end - start} layout="none">
                <Video src={staticFile(clip.src)} trimBefore={Math.round(c.from * 30)} playbackRate={c.rate ?? 1} muted style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />
              </Sequence>
            );
          })}
        </div>
      </div>
    </div>
  );
};

// a floating label (icon + text) that pops in and keeps bobbing
export const Chip: React.FC<{ at: number; x: number; y: number; th: Theme; icon?: string; text: string; accent?: boolean; size?: number; rot?: number; sfx?: string }> = ({ at, x, y, th, icon, text, accent, size = 40, rot = 0, sfx = "explainer-sfx/pop.wav" }) => {
  const f = useCurrentFrame();
  const s = useSpring(at, 10, 260);
  const bob = Math.sin((f - at) / 14) * 6;
  if (f < at) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translateY(${bob}px) scale(${s}) rotate(${rot}deg)`, transformOrigin: "center", display: "flex", alignItems: "center", gap: size * 0.35, padding: `${size * 0.4}px ${size * 0.7}px`, borderRadius: size, background: accent ? th.hl : th.card, color: accent ? "#fff" : th.ink, fontFamily: BODY, fontWeight: 800, fontSize: size, whiteSpace: "nowrap", boxShadow: "0 18px 40px rgba(10,5,25,0.28)", border: accent ? "none" : `2px solid ${th.stroke}` }}>
      <Sfx at={0} name={sfx} vol={0.4} />
      {icon && <span>{icon}</span>}
      {text}
    </div>
  );
};

// 2-word chunks, each word rising out of a blur on the frame it is spoken
const BigCaption: React.FC<{ words: Word[]; start: number; end: number; y: number; th: Theme; hl: Set<string> }> = ({ words, start, end, y, th, hl }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = start + f / fps;
  const mine = words.filter((w) => w.t >= start - 0.01 && w.t < end - 0.01);
  const cs: Word[][] = [];
  let cur: Word[] = [];
  for (const w of mine) {
    cur.push(w);
    if (cur.length === 2 || /[,.?!]$/.test(w.w)) { cs.push(cur); cur = []; }
  }
  if (cur.length) cs.push(cur);
  const i = cs.findIndex((c, j) => t < (cs[j + 1]?.[0].t ?? Infinity));
  const c = cs[Math.max(0, i)];
  if (!c) return null;
  const chars = c.reduce((n, w) => n + w.w.length + 1, 0);
  const size = chars > 16 ? Math.round((112 * 16) / chars) : 112;
  return (
    <div style={{ position: "absolute", left: 40, right: 40, top: y, textAlign: "center", fontFamily: BODY, fontWeight: 800, fontSize: size, lineHeight: 1.05, letterSpacing: -2, color: th.ink }}>
      {c.map((w, j) => {
        const at = Math.round((w.t - start) * fps);
        const s = spring({ frame: f - at, fps, config: { damping: 15, stiffness: 240 } });
        const word = w.w.replace(/[.,!]$/, "");
        const isHl = hl.has(word.replace(/[^A-Za-z']/g, "").toUpperCase());
        return (
          <span key={j} style={{ display: "inline-block", marginRight: j < c.length - 1 ? size * 0.25 : 0, color: isHl ? th.hl : th.ink, opacity: f < at ? 0 : Math.min(1, s * 1.6), transform: `translateY(${(1 - s) * 36}px)`, filter: `blur(${(1 - s) * 10}px)` }}>{word}</span>
        );
      })}
    </div>
  );
};

// entrance + exit + the constant slow push-in
const SceneFrame: React.FC<{ scene: Scene; dur: number; children: React.ReactNode }> = ({ scene, dur, children }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = scene.enter === "none" ? 1 : spring({ frame: f, fps, config: { damping: 200, stiffness: 120 }, durationInFrames: 16 });
  const exit = interpolate(f, [dur, dur + OVER], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const push = 1 + 0.045 * Math.min(1, f / (dur + OVER));
  let outer: React.CSSProperties = {};
  if (scene.enter === "expand") {
    const sc = 0.5 + 0.5 * p;
    outer = { transform: `translateY(${(1 - p) * 80}px) scale(${sc})`, borderRadius: (1 - p) * 90 / sc, overflow: "hidden", boxShadow: p < 1 ? "0 40px 120px rgba(0,0,0,0.5)" : undefined };
  } else if (scene.enter === "push") {
    outer = { transform: `translateX(${(1 - p) * 1080}px)` };
  }
  const sink = { transform: `scale(${1 - exit * 0.08})`, filter: `brightness(${1 - exit * 0.45})` };
  return (
    <AbsoluteFill style={sink}>
      <AbsoluteFill style={{ ...outer, background: scene.theme.bg }}>
        {scene.theme === DARK && <AbsoluteFill style={{ background: "radial-gradient(70% 45% at 75% 18%, rgba(124,58,237,0.32), transparent 70%), radial-gradient(60% 40% at 15% 85%, rgba(167,139,250,0.12), transparent 70%)" }} />}
        <AbsoluteFill style={{ transform: `scale(${push})` }}>{children}</AbsoluteFill>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const Stage: React.FC<{ cfg: StageCfg }> = ({ cfg }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const total = stageTotal(cfg);
  const sc = cfg.timing.scenes;
  const hl = new Set(cfg.highlight);
  const vol = interpolate(f, [0, 10, total - 20, total], [0, 0.09, 0.09, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Audio src={staticFile("music/dreamscape.mp3")} volume={vol} />
      <Audio src={staticFile(cfg.audio)} />
      {sc.map((s, i) => {
        const scene = cfg.scenes[s.img];
        const from = Math.round(s.t * fps);
        const endT = i + 1 < sc.length ? sc[i + 1].t : cfg.timing.duration + HOLD;
        const dur = Math.round(endT * fps) - from;
        const cue = makeCue(cfg.timing.words, s.t, fps);
        return (
          <Sequence key={s.img} from={from} durationInFrames={dur + (i + 1 < sc.length ? OVER : 0)}>
            {scene.enter !== "none" && <Sfx at={0} name={scene.enter === "expand" ? "sfx/whoosh.wav" : "explainer-sfx/swipe.wav"} vol={0.45} />}
            <SceneFrame scene={scene} dur={dur}>
              <scene.View dur={dur} cue={cue} th={scene.theme} />
              {scene.caption !== null && <BigCaption words={cfg.timing.words} start={s.t} end={endT} y={scene.caption ?? 1290} th={scene.theme} hl={hl} />}
            </SceneFrame>
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};

// deterministic burst of confetti from a point
export const Confetti: React.FC<{ at: number; x: number; y: number; n?: number }> = ({ at, x, y, n = 46 }) => {
  const f = useCurrentFrame() - at;
  if (f < 0) return null;
  const colors = ["#7C3AED", "#A78BFA", "#FB923C", "#22c55e", "#ffffff"];
  return (
    <>
      {Array.from({ length: n }, (_, i) => {
        const a = random(`a${i}`) * Math.PI * 2, v = 14 + random(`v${i}`) * 22;
        const px = x + Math.cos(a) * v * f, py = y + Math.sin(a) * v * f + 0.9 * f * f;
        return <div key={i} style={{ position: "absolute", left: px, top: py, width: 18, height: 10, borderRadius: 3, background: colors[i % colors.length], transform: `rotate(${f * (8 + i)}deg)`, opacity: interpolate(f, [30, 50], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }} />;
      })}
    </>
  );
};
