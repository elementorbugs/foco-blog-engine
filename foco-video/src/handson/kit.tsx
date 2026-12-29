// Shared pieces for the hands-on app-test videos (HandsOn, TimerTest):
// CamClip = a cut of a real recording with a Screen-Studio style camera (zooms in on clicks and typing, follows the
// cursor) plus click/typing sounds, from the trace that scripts/record-web-apps.js writes next to each .webm;
// Avatar = the FOCO character in a circle, its ring driven by the narration's loudness (scripts/vo-envelope.js).
import React from "react";
import { Easing, Img, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio, Video } from "@remotion/media";
import { DISPLAY, P } from "../todolists/PaperFrames";

export const FPS = 30;
export type Trace = { offset?: number; moves: [number, number, number][]; clicks: [number, number, number][]; typing: [number, number, number, number, number][] };
// a cut of a recording: source file, seconds in/out (recording-log time, i.e. the marks; shifted by trace.offset to video time), crop box in source px, fastest speed, camera zoom, click counter
export type Clip = { src: string; from: number; to: number; crop: [number, number, number, number]; maxRate?: number; zoom?: number; countFrom?: number; countUntil?: number };

const smooth = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));

const cursorAt = (tr: Trace, t: number): [number, number] => {
  const m = tr.moves;
  if (!m.length) return [720, 450];
  if (t <= m[0][0]) return [m[0][1], m[0][2]];
  for (let i = 1; i < m.length; i++) {
    if (m[i][0] >= t) {
      const a = m[i - 1], b = m[i], k = (t - a[0]) / Math.max(0.001, b[0] - a[0]);
      return [a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
    }
  }
  const l = m[m.length - 1];
  return [l[1], l[2]];
};

// how "busy" the moment is: 1 around a click or while typing, easing in before and out after
const activity = (tr: Trace, t: number) => {
  let v = 0;
  for (const [c] of tr.clicks) v = Math.max(v, Math.min(smooth((t - (c - 0.75)) / 0.45), 1 - smooth((t - (c + 0.9)) / 0.6)));
  for (const [a, b] of tr.typing) v = Math.max(v, Math.min(smooth((t - (a - 0.55)) / 0.45), 1 - smooth((t - (b + 0.6)) / 0.6)));
  return v;
};

export const CamClip: React.FC<{ clip: Clip; len: number; w: number; h: number; trace?: Trace; srcW?: number; srcH?: number; sfx?: boolean }> = ({ clip, len, w, h, trace, srcW = 1440, srcH = 900, sfx = true }) => {
  const f = useCurrentFrame();
  const [cx, cy, cw, ch] = clip.crop;
  const rate = (clip.to - clip.from) / (len / FPS);
  const off = trace?.offset ?? 0; // video time = log time + off (scripts/sync-traces.js)
  const vFrom = Math.max(0, clip.from + off);
  const ts = clip.from + (f / FPS) * rate; // log time now on screen
  let view = { x: cx, y: cy, w: cw, h: ch };
  if (trace) {
    const act = activity(trace, ts);
    const z = 1 + ((clip.zoom ?? 1.6) - 1) * act;
    const pts = [0.45, 0.3, 0.15, 0].map((d) => cursorAt(trace, ts - d));
    const fx = pts.reduce((s, p) => s + p[0], 0) / pts.length, fy = pts.reduce((s, p) => s + p[1], 0) / pts.length;
    const vw = cw / z, vh = ch / z;
    const mx = cx + cw / 2 + (fx - (cx + cw / 2)) * act, my = cy + ch / 2 + (fy - (cy + ch / 2)) * act;
    view = { x: Math.min(cx + cw - vw, Math.max(cx, mx - vw / 2)), y: Math.min(cy + ch - vh, Math.max(cy, my - vh / 2)), w: vw, h: vh };
  }
  const s = w / view.w;
  const inRange = (t: number) => t >= clip.from && t <= clip.to;
  const toFrame = (t: number) => Math.round(((t - clip.from) / rate) * FPS);
  function toFrameEarly(t: number) { return Math.round(((t - clip.from) / rate) * FPS); }
  const clicks = trace ? trace.clicks.filter(([t]) => inRange(t)) : [];
  const keys: number[] = [];
  if (trace) for (const [a, b, n] of trace.typing) for (let i = 0; i < n; i += 2) { const t = a + ((b - a) * i) / n; if (inRange(t)) keys.push(t); }
  const counted = trace && clip.countUntil !== undefined ? trace.clicks.filter(([t]) => t >= (clip.countFrom ?? 0) && t <= Math.min(ts, clip.countUntil!)).length : -1;
  const done = clip.countUntil !== undefined && ts >= clip.countUntil;
  const doneF = clip.countUntil !== undefined ? toFrameEarly(clip.countUntil) : -1;
  return (
    <div style={{ width: w, height: h, overflow: "hidden", position: "relative", background: "#fff" }}>
      <Video src={staticFile(clip.src)} trimBefore={Math.round(vFrom * FPS)} playbackRate={rate} muted style={{ position: "absolute", left: -view.x * s, top: -view.y * s, width: srcW * s, height: srcH * s }} />
      {sfx && clicks.map(([t], k) => (
        <Sequence key={"c" + k} from={toFrame(t)} durationInFrames={15} layout="none">
          <Audio src={staticFile("sfx/mouse-click.wav")} volume={0.55} />
        </Sequence>
      ))}
      {sfx && keys.map((t, k) => (
        <Sequence key={"k" + k} from={toFrame(t)} durationInFrames={6} layout="none">
          <Audio src={staticFile("sfx/mouse-click.wav")} volume={0.13} playbackRate={1.7} />
        </Sequence>
      ))}
      {done && doneF >= 0 && doneF <= len && (
        <Sequence from={doneF} durationInFrames={30} layout="none">
          <Audio src={staticFile("sfx/ding.wav")} volume={0.35} />
        </Sequence>
      )}
      {counted >= 0 && done && <DrawnCircle p={Math.min(1, Math.max(0, (f - Math.max(0, doneF) - 3) / 12))} w={330} h={90} style={{ right: -4, top: 0 }} />}
      {counted >= 0 && (
        <div style={{ transform: done ? `scale(${1 + 0.25 * Math.max(0, 1 - Math.abs(f - Math.max(0, doneF) - 4) / 8)})` : undefined, transformOrigin: "right top", position: "absolute", right: 18, top: 18, padding: "10px 20px", borderRadius: 14, background: done ? P.tick : "rgba(10,4,16,0.85)", color: done ? "#0a0410" : "#fff", fontFamily: DISPLAY, fontWeight: 800, fontSize: 30, boxShadow: "0 10px 30px rgba(0,0,0,0.35)", border: "2px solid rgba(167,139,250,0.6)" }}>
          {done ? `Running in ${counted} click${counted === 1 ? "" : "s"}` : `Clicks: ${counted}`}
        </div>
      )}
    </div>
  );
};

// the FOCO character as the narrator, in a circle at the bottom right; the ring breathes with the voice
export const Avatar: React.FC<{ amp: number; size?: number; x?: number; y?: number }> = ({ amp, size = 200, x = 1920 - 200 - 46, y = 1080 - 200 - 30 }) => {
  const f = useCurrentFrame();
  const a = Math.min(1, amp * 1.15);
  const bob = Math.sin(f / 16) * 3;
  return (
    <div style={{ position: "absolute", left: x, top: y + bob, width: size, height: size, zIndex: 50 }}>
      <div style={{ position: "absolute", inset: -8 - a * 8, borderRadius: "50%", background: `conic-gradient(from ${f * 3}deg, #7C3AED, #A78BFA, #FB923C, #7C3AED)`, filter: `blur(${2 + a * 6}px)`, opacity: 0.55 + a * 0.45 }} />
      <div style={{ position: "absolute", inset: -5, borderRadius: "50%", background: `conic-gradient(from ${f * 3}deg, #7C3AED, #A78BFA, #FB923C, #7C3AED)` }} />
      <div style={{ position: "absolute", inset: 0, borderRadius: "50%", overflow: "hidden", background: "radial-gradient(circle at 50% 40%, #2a1050, #0a0410 70%)", transform: `scale(${1 + a * 0.035})` }}>
        <Img src={staticFile("mascots/foco_state_2_alignment.png")} style={{ position: "absolute", left: "0%", top: "8%", width: "100%", height: "100%", objectFit: "contain", transform: `translateY(${Math.sin(f / 11) * 2}px) scaleY(${1 + a * 0.06}) scaleX(${1 - a * 0.02})`, transformOrigin: "50% 90%" }} />
      </div>
    </div>
  );
};

// loudness of the narration at frame f, from per-clip envelopes and the beat start frames
export const ampAt = (f: number, beats: { vo: string; start: number }[], env: Record<string, number[]>) => {
  for (let i = beats.length - 1; i >= 0; i--) {
    if (f >= beats[i].start) {
      const e = env[beats[i].vo] || [];
      const k = f - beats[i].start;
      return k < e.length ? (e[k] + (e[k - 1] ?? e[k]) + (e[k + 1] ?? e[k])) / 3 : 0;
    }
  }
  return 0;
};

// the URL typing into the address bar as an app's segment opens
export const typedUrl = (url: string, f: number, at = 4, perChar = 1.6) => url.slice(0, Math.max(0, Math.floor((f - at) / perChar)));

// slim progress rail across the bottom of the sheet: which app we're on
export const ProgressRail: React.FC<{ labels: string[]; current: number; p: number }> = ({ labels, current, p }) => (
  <div style={{ position: "absolute", left: 110, right: 300, bottom: 26, display: "flex", gap: 10 }}>
    {labels.map((l, k) => (
      <div key={l} style={{ flex: 1 }}>
        <div style={{ height: 6, borderRadius: 3, background: "rgba(167,139,250,0.2)", overflow: "hidden" }}>
          <div style={{ height: "100%", width: `${k < current ? 100 : k === current ? interpolate(p, [0, 1], [0, 100], { easing: Easing.linear }) : 0}%`, background: k === current ? P.tick : "#A78BFA" }} />
        </div>
        <div style={{ marginTop: 6, fontFamily: DISPLAY, fontWeight: 800, fontSize: 16, letterSpacing: 1, textTransform: "uppercase", color: k === current ? "#fff" : "rgba(184,176,204,0.6)" }}>{l}</div>
      </div>
    ))}
  </div>
);

// ---------- CapCut-style effects ----------
// a hand-drawn marker circle that draws itself around something (p 0..1)
export const DrawnCircle: React.FC<{ p: number; w: number; h: number; color?: string; style?: React.CSSProperties }> = ({ p, w, h, color = "#FB923C", style }) => (
  <svg width={w} height={h} viewBox="0 0 100 60" preserveAspectRatio="none" style={{ position: "absolute", pointerEvents: "none", overflow: "visible", ...style }}>
    <path d="M52 4 C80 3 98 14 97 30 C96 47 74 57 48 56 C22 55 3 46 4 30 C5 15 24 5 58 7" fill="none" stroke={color} strokeWidth={3.2} strokeLinecap="round" vectorEffect="non-scaling-stroke" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} style={{ filter: `drop-shadow(0 0 8px ${color})` }} />
  </svg>
);

// screen shake: a few frames of decaying jitter starting at frame `at`
export const shake = (f: number, at: number, amp = 10, len = 9) => {
  const k = f - at;
  if (k < 0 || k > len) return "none";
  const d = amp * (1 - k / len);
  return `translate(${Math.sin(k * 2.7) * d}px, ${Math.cos(k * 3.3) * d * 0.6}px)`;
};

// confetti burst in brand colours, deterministic per frame
export const Confetti: React.FC<{ f: number; at: number; x: number; y: number; n?: number }> = ({ f, at, x, y, n = 46 }) => {
  const k = f - at;
  if (k < 0 || k > 60) return null;
  const cols = ["#7C3AED", "#A78BFA", "#FB923C", "#FFFFFF"];
  return (
    <>
      {Array.from({ length: n }, (_, i) => {
        const a = (i / n) * Math.PI * 2 + (i % 3) * 0.3;
        const v = 9 + ((i * 37) % 11);
        const px = x + Math.cos(a) * v * k, py = y + Math.sin(a) * v * k * 0.8 + 0.35 * k * k;
        return <div key={i} style={{ position: "absolute", left: px, top: py, width: 12, height: 18, background: cols[i % 4], borderRadius: 3, transform: `rotate(${i * 40 + k * 18}deg)`, opacity: Math.max(0, 1 - k / 60), zIndex: 60 }} />;
      })}
    </>
  );
};
