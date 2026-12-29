import React from "react";
import { AbsoluteFill, Img, OffthreadVideo, Sequence, interpolate, spring, useCurrentFrame, useVideoConfig } from "reelkit/frame";
import { Grain, Music, SceneFrame, SoundCues, Voiceover, font, sceneById } from "reelkit/kit";
import type { VideoProps } from "reelkit/kit";
import { Handheld } from "./Handheld";
import { StoreBadges, storeBadgeLandings } from "./StoreBadges";

// Jess's diary: the approved scrapbook look (carousel diary-jess-waiting-mode). Beige page, taped polaroids, cut-outs,
// blue marker notes, yellow stickies, lilac highlighter. FOCO's own purple only on FOCO's things.
const C = { page: "#e4ded3", ink: "#1f1a2e", dim: "#4a4458", blue: "#2437b0", hi: "#c9b8ff", sticky: "#f6dd68", card: "#fdfbf6", tapePink: "rgba(243,170,196,.85)", tapeBlue: "rgba(160,190,235,.85)", foco: "#7C3AED", focoDark: "#1a1030", win: "#F97316", ring: "rgba(150,120,90,.16)" };
const head = font("montserrat");
const hand = font("permanentMarker");
const clamp = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };
const rnd = (i: number, k: number) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };

// ---------- the page ----------
const Page: React.FC<{ seed: number }> = ({ seed }) => {
  const { width: W, height: H } = useVideoConfig();
  const rings = [[0.82, 0.1, 0.2], [0.1, 0.47, 0.16], [0.86, 0.72, 0.18]].map(([x, y, s], i) => [(x + rnd(seed, i) * 0.06) % 1, y, s]);
  const stars = Array.from({ length: 7 }, (_, i) => ({ x: 0.06 + rnd(seed + 3, i) * 0.88, y: 0.1 + rnd(seed + 5, i) * 0.72, pink: i % 2 === 0 }));
  return (
    <AbsoluteFill style={{ background: C.page }}>
      {rings.map(([x, y, s], i) => <div key={i} style={{ position: "absolute", left: W * x, top: H * y, width: W * s, height: W * s, transform: "translate(-50%, -50%)", borderRadius: "50%", border: `${W * 0.012}px solid ${C.ring}`, opacity: 0.8 }} />)}
      {stars.map((s, i) => <div key={i} style={{ position: "absolute", left: W * s.x, top: H * s.y, color: s.pink ? "#e98aa8" : "#4a68d8", fontSize: W * 0.03, fontFamily: head, fontWeight: 800, opacity: 0.75 }}>+</div>)}
    </AbsoluteFill>
  );
};
const Tape: React.FC<{ color?: string; w: number; rot?: number }> = ({ color = C.tapePink, w, rot = -3 }) => (
  <div style={{ position: "absolute", left: "50%", top: 0, width: w, height: w * 0.3, background: color, transform: `translate(-50%, -55%) rotate(${rot}deg)`, boxShadow: "0 1px 2px rgba(0,0,0,.12)" }} />
);
// everything on the page arrives the same way: it is put down (a small drop and settle)
const usePut = (at: number) => {
  const f = useCurrentFrame(), { fps } = useVideoConfig();
  const k = f < at ? 0 : spring({ frame: f - at, fps, config: { damping: 13, stiffness: 170 } });
  return { f, k, on: f >= at };
};
type Pos = { x: number; y: number; rot?: number; at?: number };

const Polaroid: React.FC<Pos & { src: string; w: number; ratio: number; tape?: string }> = ({ src, x, y, w, ratio, rot = 0, at = 0, tape }) => {
  const { width: W, height: H } = useVideoConfig(), { k, on } = usePut(at);
  if (!on) return null;
  const pw = W * w, ph = pw / ratio, b = pw * 0.035;
  return (
    <div style={{ position: "absolute", left: W * x, top: H * y, width: pw + b * 2, height: ph + b * 2, transform: `translate(-50%, -50%) translateY(${(1 - k) * -H * 0.05}px) rotate(${rot + (1 - k) * 8}deg) scale(${interpolate(k, [0, 1], [1.12, 1])})`, opacity: Math.min(1, k * 3), background: "#fff", boxShadow: `0 ${W * 0.008}px ${W * 0.025}px rgba(40,30,20,.28)` }}>
      <Img src={src} style={{ position: "absolute", left: b, top: b, width: pw, height: ph, objectFit: "cover" }} />
      <Tape color={tape} w={pw * 0.28} />
    </div>
  );
};
const Cut: React.FC<Pos & { src: string; h: number; ratio: number }> = ({ src, x, y, h, ratio, rot = 0, at = 0 }) => {
  const { width: W, height: H } = useVideoConfig(), { f, k, on } = usePut(at);
  if (!on) return null;
  const ph = H * h, pw = ph * ratio;
  return <Img src={src} style={{ position: "absolute", left: W * x - pw / 2, top: H * y - ph / 2, width: pw, height: ph, transform: `rotate(${rot + Math.sin(f / 26) * 0.6}deg) scale(${interpolate(k, [0, 1], [0.7, 1])})`, transformOrigin: "50% 90%", opacity: Math.min(1, k * 3), filter: `drop-shadow(0 ${W * 0.008}px ${W * 0.016}px rgba(40,30,20,.3))` }} />;
};
// marker text that is written on, every letter a little different
const Marker: React.FC<{ text: string; from: number; size: number; color: string }> = ({ text, from, size, color }) => {
  const f = useCurrentFrame();
  const write = interpolate(f, [from, from + Math.max(8, text.length * 0.6)], [0, 100], clamp);
  return (
    <span style={{ display: "inline-block", fontFamily: hand, fontSize: size, color, lineHeight: 1.15, clipPath: `inset(-25% ${100 - write}% -25% -4%)` }}>
      {[...text].map((ch, i) => <span key={i} style={{ display: "inline-block", whiteSpace: "pre", transform: `translateY(${(rnd(i + 1, text.length) - 0.5) * size * 0.1}px) rotate(${(rnd(i + 1, 7) - 0.5) * 8}deg)` }}>{ch}</span>)}
    </span>
  );
};
const Note: React.FC<Pos & { lines: string[]; size?: number; sticky?: boolean; tape?: string }> = ({ lines, x, y, rot = 0, at = 0, size = 0.043, sticky, tape = C.tapeBlue }) => {
  const { width: W, height: H } = useVideoConfig(), { k, on } = usePut(at);
  if (!on) return null;
  const fs = W * size;
  return (
    <div style={{ position: "absolute", left: W * x, top: H * y, transform: `translate(-50%, -50%) rotate(${rot + (1 - k) * -6}deg) scale(${interpolate(k, [0, 1], [0.75, 1])})`, opacity: Math.min(1, k * 3), background: sticky ? C.sticky : C.card, padding: `${fs * 0.5}px ${fs * 0.7}px`, boxShadow: `0 ${W * 0.006}px ${W * 0.018}px rgba(40,30,20,.22)`, display: "flex", flexDirection: "column", gap: fs * 0.05, whiteSpace: "nowrap" }}>
      {sticky ? null : <Tape color={tape} w={fs * 3.2} rot={4} />}
      {lines.map((l, i) => <Marker key={l} text={l} from={at + 4 + i * 8} size={fs} color={sticky ? C.ink : C.blue} />)}
    </div>
  );
};
const Script: React.FC<Pos & { text: string; size?: number; underline?: boolean; color?: string }> = ({ text, x, y, rot = -2, at = 0, size = 0.06, underline, color = C.blue }) => {
  const { width: W, height: H } = useVideoConfig(), f = useCurrentFrame();
  if (f < at) return null;
  const fs = W * size, done = at + Math.max(8, text.length * 0.6), line = interpolate(f, [done, done + 8], [0, 1], clamp);
  return (
    <div style={{ position: "absolute", left: W * x, top: H * y, transform: `translate(-50%, -50%) rotate(${rot}deg)`, whiteSpace: "nowrap" }}>
      <Marker text={text} from={at} size={fs} color={color} />
      {underline ? <div style={{ position: "absolute", left: "-2%", bottom: -fs * 0.12, height: fs * 0.1, width: `${104 * line}%`, background: color, borderRadius: fs, transform: "rotate(-1deg)" }} /> : null}
    </div>
  );
};
const Arrow: React.FC<Pos & { w?: number; flip?: boolean }> = ({ x, y, rot = 0, at = 0, w = 0.15, flip }) => {
  const { width: W, height: H } = useVideoConfig(), f = useCurrentFrame();
  if (f < at) return null;
  const d = interpolate(f, [at, at + 12], [0, 1], clamp), s = W * w;
  return (
    <svg viewBox="0 0 100 70" style={{ position: "absolute", left: W * x - s / 2, top: H * y - s * 0.35, width: s, height: s * 0.7, overflow: "visible", transform: `rotate(${rot}deg) scaleX(${flip ? -1 : 1})` }}>
      <path d="M4 14 C40 2 74 16 88 52" fill="none" stroke={C.blue} strokeWidth={5} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - d} />
      {d > 0.95 ? <path d="M70 46 L89 55 L94 33" fill="none" stroke={C.blue} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" /> : null}
    </svg>
  );
};
// the diary's printed lines: heavy lower-case type, one phrase swiped with the highlighter
const Head: React.FC<{ lines: string[]; hi?: string; at?: number; hiAt?: number; y: number; size?: number }> = ({ lines, hi, at = 0, hiAt, y, size = 0.074 }) => {
  const { width: W, height: H, fps } = useVideoConfig(), f = useCurrentFrame();
  if (f < at) return null;
  const fs = W * size, swipe = interpolate(f, [hiAt ?? at + 8, (hiAt ?? at + 8) + 7], [0, 1], clamp);
  return (
    <div style={{ position: "absolute", left: W * 0.06, right: W * 0.06, top: H * y, transform: "translateY(-50%)", textAlign: "center", fontFamily: head, fontWeight: 800, fontSize: fs, lineHeight: 1.16, color: C.ink, letterSpacing: -fs * 0.02 }}>
      {lines.map((l, i) => {
        const k = spring({ frame: f - at - i * 4, fps, config: { damping: 15, stiffness: 160 } });
        const j = hi ? l.indexOf(hi) : -1;
        return (
          <div key={l} style={{ transform: `translateY(${(1 - k) * fs * 0.5}px)`, opacity: Math.min(1, k * 2.5) }}>
            {j < 0 ? l : <>{l.slice(0, j)}<span style={{ position: "relative", display: "inline-block" }}><span style={{ position: "absolute", left: "-3%", top: "14%", height: "76%", width: `${106 * swipe}%`, background: C.hi, borderRadius: fs * 0.08, transform: "rotate(-1deg)" }} /><span style={{ position: "relative" }}>{hi}</span></span>{l.slice(j + hi!.length)}</>}
          </div>
        );
      })}
    </div>
  );
};
const Body: React.FC<{ text: string; at?: number; y: number; size?: number; bold?: boolean }> = ({ text, at = 0, y, size = 0.043, bold }) => {
  const { width: W, height: H, fps } = useVideoConfig(), f = useCurrentFrame();
  if (f < at) return null;
  const k = spring({ frame: f - at, fps, config: { damping: 16, stiffness: 150 } });
  return <div style={{ position: "absolute", left: W * 0.08, right: W * 0.08, top: H * y, transform: `translateY(-50%) translateY(${(1 - k) * 18}px)`, opacity: Math.min(1, k * 2.5), textAlign: "center", fontFamily: head, fontWeight: bold ? 800 : 300, fontSize: W * size, lineHeight: 1.3, color: C.dim }}>{text}</div>;
};
// the mail notification: it lands with a jolt (her "jump scare")
const Notif: React.FC<Pos & { from: string; text: string }> = ({ from, text, x, y, rot = -1.5, at = 0 }) => {
  const { width: W, height: H } = useVideoConfig(), { f, k, on } = usePut(at);
  if (!on) return null;
  const jolt = Math.max(0, 1 - (f - at) / 14), sx = Math.sin((f - at) * 2.6) * W * 0.012 * jolt, w = W * 0.84, u = W * 0.01;
  return (
    <div style={{ position: "absolute", left: W * x + sx, top: H * y, width: w, transform: `translate(-50%, -50%) translateY(${(1 - k) * -H * 0.08}px) rotate(${rot}deg) scale(${interpolate(k, [0, 1], [1.15, 1])})`, opacity: Math.min(1, k * 3), background: "#fff", borderRadius: u * 4, padding: `${u * 3}px ${u * 3.6}px`, boxShadow: `0 ${u}px ${u * 4}px rgba(40,30,20,.3)`, fontFamily: '-apple-system, "Segoe UI", Roboto, Arial, sans-serif', color: "#16161a" }}>
      <div style={{ display: "flex", alignItems: "center", gap: u * 1.6, fontSize: u * 2.5, color: "#7a7a85", fontWeight: 700, letterSpacing: u * 0.1 }}>
        <span style={{ width: u * 4, height: u * 4, borderRadius: u, background: "#2f7cf6", display: "inline-flex", alignItems: "center", justifyContent: "center" }}><svg viewBox="0 0 24 24" style={{ width: "66%", height: "66%" }} fill="none" stroke="#fff" strokeWidth={2.4}><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 7l9 6 9-6" /></svg></span>
        MAIL<span style={{ marginLeft: "auto", fontWeight: 400 }}>now</span>
      </div>
      <div style={{ fontSize: u * 3.7, fontWeight: 700, marginTop: u * 1.2 }}>{from}</div>
      <div style={{ fontSize: u * 3.5, lineHeight: 1.3, marginTop: u * 0.4 }}>{text}</div>
    </div>
  );
};
// FOCO's steps as the app shows them (faithful copy of the real breakdown screen, "N TINY STEPS BY FOCO", step 1
// lit: same card as src/carousel/Diary.tsx StepsCard). Rows come in one by one, then step 1 glows.
const StepsCard: React.FC<Pos & { steps: { text: string; min: number }[]; w?: number }> = ({ steps, x, y, rot = -1.5, at = 0, w = 0.84 }) => {
  const { width: W, height: H } = useVideoConfig(), { f, k, on } = usePut(at);
  if (!on) return null;
  const cw = W * w, u = cw / 760, rv = f - at, total = steps.reduce((a, s) => a + s.min, 0);
  const rowIn = (i: number) => Math.min(1, Math.max(0, (rv - 6 - i * 4) / 6));
  const glow = Math.max(0, Math.sin((rv - 30) / 6)) * Math.min(1, Math.max(0, (rv - 30) / 6));
  return (
    <div style={{ position: "absolute", left: W * x, top: H * y, width: cw, transform: `translate(-50%, -50%) translateY(${(1 - k) * H * 0.07}px) rotate(${rot}deg) scale(${interpolate(k, [0, 1], [0.86, 1])})`, opacity: Math.min(1, k * 3), padding: `${26 * u}px ${24 * u}px ${22 * u}px`, borderRadius: 28 * u, background: "#0E0B1C", border: `${2 * u}px solid rgba(167,139,250,0.35)`, boxShadow: `0 ${18 * u}px ${40 * u}px rgba(20,10,30,0.35)`, fontFamily: head, boxSizing: "border-box" }}>
      <Tape color={C.tapeBlue} w={cw * 0.2} rot={-3} />
      <div style={{ display: "flex", alignItems: "center", fontSize: 22 * u, fontWeight: 800, letterSpacing: 2 * u, color: "#C4B5FD", padding: `0 ${6 * u}px ${16 * u}px` }}>
        <span style={{ flex: 1 }}>{steps.length} TINY STEPS BY FOCO</span>
        <span style={{ letterSpacing: 0, color: "#8E88A3", fontWeight: 500 }}>{total} min total</span>
      </div>
      {steps.map((s, i) => (
        <div key={s.text} style={{ opacity: rowIn(i), transform: `translateX(${(1 - rowIn(i)) * 40 * u}px)`, boxShadow: i === 0 && glow ? `0 0 ${24 * glow * u}px rgba(139,92,246,${0.9 * glow})` : undefined, display: "flex", alignItems: "center", gap: 18 * u, padding: `${15 * u}px ${18 * u}px`, marginTop: 10 * u, borderRadius: 16 * u, background: i === 0 ? "rgba(124,58,237,0.22)" : "rgba(255,255,255,0.03)", border: i === 0 ? `${2 * u}px solid #8B5CF6` : `${2 * u}px solid rgba(255,255,255,0.06)` }}>
          <div style={{ width: 40 * u, height: 40 * u, borderRadius: 20 * u, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22 * u, fontWeight: 800, color: "#fff", background: i === 0 ? "#7C3AED" : "transparent", border: i === 0 ? "none" : `${2 * u}px solid rgba(255,255,255,0.25)` }}>{i + 1}</div>
          <div style={{ flex: 1, fontSize: 31 * u, fontWeight: 500, color: i === 0 ? "#fff" : "rgba(255,255,255,0.78)" }}>{s.text}</div>
          <div style={{ fontSize: 26 * u, fontWeight: 500, color: "rgba(255,255,255,0.6)" }}>{s.min} min</div>
        </div>
      ))}
    </div>
  );
};
// a real FOCO screen on a small phone, taped to the page
const TapedPhone: React.FC<Pos & { src: string; w: number; rate?: number }> = ({ src, x, y, w, rot = -4, at = 0, rate = 1 }) => {
  const { width: W, height: H } = useVideoConfig(), { k, on } = usePut(at);
  if (!on) return null;
  const pw = W * w, ph = pw / (1080 / 2338), pad = pw * 0.03;
  return (
    <div style={{ position: "absolute", left: W * x, top: H * y, width: pw + pad * 2, height: ph + pad * 2, transform: `translate(-50%, -50%) translateY(${(1 - k) * -H * 0.05}px) rotate(${rot + (1 - k) * 8}deg)`, opacity: Math.min(1, k * 3), borderRadius: pw * 0.14, background: "#0f0b17", boxShadow: `0 ${W * 0.01}px ${W * 0.03}px rgba(40,30,20,.35)` }}>
      <div style={{ position: "absolute", inset: pad, borderRadius: pw * 0.11, overflow: "hidden", background: "#000" }}>
        <Sequence from={at} layout="none"><OffthreadVideo src={src} muted playbackRate={rate} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} /></Sequence>
      </div>
      <Tape color={C.tapePink} w={pw * 0.4} rot={3} />
    </div>
  );
};
const Sparks: React.FC<{ x: number; y: number; at: number }> = ({ x, y, at }) => {
  const { width: W, height: H } = useVideoConfig(), f = useCurrentFrame() - at;
  if (f < 0 || f > 34) return null;
  const t = 1 - Math.pow(1 - f / 34, 3);
  return <>{Array.from({ length: 18 }, (_, i) => { const a = (i / 18) * Math.PI * 2 + rnd(i, 3), d = (0.12 + rnd(i, 5) * 0.2) * W * t; return <div key={i} style={{ position: "absolute", left: W * x + Math.cos(a) * d, top: H * y + Math.sin(a) * d, width: W * 0.014, height: W * 0.006, borderRadius: W, background: [C.win, C.foco, "#e98aa8"][i % 3], transform: `rotate(${a * 57.3}deg)`, opacity: 1 - t }} />; })}</>;
};

// One diary page: the paper, the hand-held layer with everything taped on it, and the scene's voice.
// Top-level on purpose: a component defined inside Video is remounted on every frame (see raw/fix-scene.js).
const DiaryScene: React.FC<{ scene: { startFrame: number; durationFrames: number }; i: number; count: number; vo?: string; children: React.ReactNode }> = ({ scene, i, count, vo, children }) => (
  <SceneFrame from={scene.startFrame} durationInFrames={scene.durationFrames} {...(i > 0 ? { enter: "push-up" as const } : {})} {...(i < count - 1 ? { exit: "push-up" as const } : {})} transitionFrames={9}>
    <Page seed={i + 1} />
    <Handheld base={1.015} amount={0.45} seed={i + 1} flicker={0.008}>{children}</Handheld>
    {vo ? <Voiceover src={vo} /> : null}
  </SceneFrame>
);

export const Video: React.FC<VideoProps> = ({ manifest, urls }) => {
  const S = (id: string) => sceneById(manifest, id);
  const hook = S("hook"), nap = S("nap"), waiting = S("waiting"), client = S("client"), tried = S("tried"), turn = S("turn"), result = S("result"), cta = S("cta");
  const order = [hook, nap, waiting, client, tried, turn, result, cta];
  const A = {
    laptop: urls["assets/user/a-1d101da1-laptop.jpg"], monitor: urls["assets/user/a-24748745-monitor.jpg"], paper: urls["assets/user/a-1d6ec790-paper.jpg"], floor: urls["assets/user/a-65326758-floor.jpg"], done: urls["assets/user/a-a7178cc1-done.jpg"],
    cut2: urls["assets/user/a-6c5122c4-cut2.png"], cut5: urls["assets/user/a-cf3af790-cut5.png"], cut7: urls["assets/user/a-f3ccc964-cut7.png"],
    listen: urls["assets/user/a-7fd0c5aa-foco-listen.mp4"], timer: urls["assets/user/a-3b3f21d6-foco-timer.mp4"], icon: urls["assets/user/a-26591612-foco-icon.png"],
    ios: urls["assets/user/a-5962f2de-badge-app-store.svg"], play: urls["assets/user/a-740e671f-badge-google-play.png"],
  };
  const sounds = {
    put: urls["assets/lib/sfx-ui-soft-impact/clip.mp3"], pop: urls["assets/lib/sfx-ui-bubble-pop/clip.mp3"], tap: urls["assets/lib/sfx-ui-glass-tap/clip.mp3"],
    chime: urls["assets/lib/sfx-ui-success-chime/clip.mp3"], whoosh: urls["assets/lib/sfx-ui-soft-whoosh/clip.mp3"], shutter: urls["assets/lib/sfx-ui-camera-shutter/clip.mp3"],
  };
  // no narrator: every thing lands at a fixed frame, paced for reading
  const t = {
    h: { cut: 14, sticky: 40, note: 60, any: 26 },
    n: { note: 22, paper: 50, sat: 84, waited: 100 },
    w: { wake: 26, school: 50, next: 78, name: 112 },
    c: { notif: 6, nap: 36, still: 52, mad: 92 },
    tr: { planners: 14, lists: 34, plan: 62, problem: 82, starting: 96 },
    tu: { opened: 12, said: 40, one: 105, tiny: 113, two: 170, open: 196, then: 235, stayed: 239, timer: 268 },
    r: { first: 16, page: 30, she: 70, started: 90 },
    e: { list: 14, help: 40, tryIt: 72, nap: 72 },
  };
  const STEPS = [{ text: "Open the proposal doc", min: 2 }, { text: "Paste the client's notes", min: 3 }, { text: "Write the first paragraph", min: 8 }];
  const at = (s: typeof hook, f: number, sound: keyof typeof sounds, volume = 0.2) => ({ at: s.startFrame + f, sound, volume });
  const cues = [
    at(hook, 4, "put"), at(hook, t.h.cut, "pop", 0.16), at(hook, t.h.sticky, "put", 0.16),
    at(nap, 2, "put"), at(nap, t.n.paper, "put"),
    at(waiting, t.w.school, "put"), at(waiting, t.w.name, "whoosh", 0.16),
    at(client, t.c.notif, "chime", 0.34), at(client, t.c.nap, "pop", 0.16),
    at(tried, t.tr.planners, "put", 0.16), at(tried, t.tr.lists, "put", 0.16), at(tried, t.tr.plan, "whoosh", 0.16),
    at(turn, t.tu.opened, "put"), at(turn, t.tu.said, "pop", 0.18), at(turn, t.tu.one, "tap", 0.26), at(turn, t.tu.tiny, "whoosh", 0.2), at(turn, t.tu.two, "pop", 0.2), at(turn, t.tu.then, "put"), at(turn, t.tu.timer, "tap", 0.2),
    at(result, 4, "shutter", 0.2), at(result, t.r.started, "chime", 0.3),
    at(cta, 2, "put", 0.18),
    ...storeBadgeLandings([t.e.tryIt, t.e.tryIt + 7]).map((b) => ({ at: cta.startFrame + b, sound: "pop" as const, volume: 0.28 })),
  ];
  const scene = (i: number) => ({ scene: order[i], i, count: order.length, vo: order[i].voiceoverKey ? urls[order[i].voiceoverKey!] : undefined });
  return (
    <AbsoluteFill style={{ background: C.page }}>
      {manifest.music ? <Music src={urls[manifest.music.key]} volume={0.5} /> : null}

      <DiaryScene {...scene(0)}>
        <Script text="adhd mom diary" x={0.5} y={0.135} size={0.058} at={0} />
        <Head lines={["my toddler napped", "for 2 hours and i", "didn't start anything."]} hi="anything." at={2} hiAt={t.h.any} y={0.24} size={0.066} />
        <Polaroid src={A.laptop} x={0.3} y={0.46} w={0.42} ratio={676 / 618} rot={-5} at={4} />
        <Cut src={A.cut2} x={0.69} y={0.58} h={0.36} ratio={574 / 869} rot={2} at={t.h.cut} />
        <Note lines={['me, "about', 'to start"']} x={0.22} y={0.625} rot={-3} at={t.h.note} />
        <Arrow x={0.42} y={0.63} at={t.h.note + 10} />
        <Note sticky lines={["proposal due", "TOMORROW!!"]} x={0.25} y={0.725} rot={4} at={t.h.sticky} />
      </DiaryScene>

      <DiaryScene {...scene(1)}>
        <Polaroid src={A.monitor} x={0.33} y={0.3} w={0.48} ratio={614 / 578} rot={-4} at={2} />
        <Note lines={["1pm. she's", "napping."]} x={0.74} y={0.2} rot={3} at={t.n.note} size={0.048} />
        <Arrow x={0.63} y={0.29} flip rot={10} at={t.n.note + 10} />
        <Polaroid src={A.paper} x={0.64} y={0.47} w={0.5} ratio={730 / 618} rot={5} at={t.n.paper} tape={C.tapeBlue} />
        <Body text="the client proposal is due tomorrow." y={0.635} at={t.n.paper + 8} />
        <Head lines={["i sat down to", "start. and waited."]} hi="and waited." at={t.n.sat} hiAt={t.n.waited} y={0.715} />
      </DiaryScene>

      <DiaryScene {...scene(2)}>
        <Head lines={["waited for what?"]} hi="what?" at={0} hiAt={10} y={0.17} size={0.095} />
        <Body text="for her to wake up." y={0.245} at={t.w.wake} />
        <Body text="for the school to call." y={0.28} at={t.w.school} />
        <Body text="for the next thing." y={0.315} at={t.w.next} />
        <Polaroid src={A.floor} x={0.34} y={0.5} w={0.5} ratio={576 / 550} rot={-3} at={t.w.school} />
        <Note lines={["the school", "could call", "any minute"]} x={0.76} y={0.44} rot={4} at={t.w.school + 12} />
        <Arrow x={0.64} y={0.53} flip rot={15} at={t.w.school + 24} />
        <Script text="it's called waiting mode." x={0.5} y={0.71} size={0.07} at={t.w.name - 10} underline />
      </DiaryScene>

      <DiaryScene {...scene(3)}>
        <Notif from="Sarah (client)" text="hey! just checking in on the proposal? we'd love it by tomorrow 🙂" x={0.5} y={0.2} at={t.c.notif} />
        <Cut src={A.cut5} x={0.66} y={0.47} h={0.33} ratio={667 / 963} rot={-2} at={t.c.nap} />
        <Note lines={["2:40. me", "reading that"]} x={0.25} y={0.4} rot={-4} at={t.c.notif + 16} />
        <Arrow x={0.4} y={0.47} rot={-15} at={t.c.notif + 28} />
        <Head lines={["nap almost over.", "still nothing."]} hi="still" at={t.c.nap} hiAt={t.c.still} y={0.685} />
        <Body text="and now i'm mad at myself too." y={0.76} at={t.c.mad} />
      </DiaryScene>

      <DiaryScene {...scene(4)}>
        <Body text="i've tried it all." y={0.16} at={0} bold />
        <Note sticky lines={["planner", "attempt #572"]} x={0.3} y={0.3} rot={-5} at={t.tr.planners} size={0.05} />
        <Note lines={["to-do:", "[ ] proposal", "[ ] laundry", "[ ] school form"]} x={0.68} y={0.36} rot={4} at={t.tr.lists} />
        <Body text="they all help me plan." y={0.52} at={t.tr.plan} />
        <Head lines={["my problem is", "starting."]} hi="starting." at={t.tr.problem} hiAt={t.tr.starting} y={0.64} size={0.1} />
      </DiaryScene>

      <DiaryScene {...scene(5)}>
        <Sequence durationInFrames={t.tu.one}>
          <Body text="so i opened FOCO and said it out loud." y={0.16} at={2} bold />
          <TapedPhone src={A.listen} x={0.32} y={0.47} w={0.36} at={t.tu.opened} rate={0.4} />
          <Note sticky lines={['"write the', "client", 'proposal"']} x={0.74} y={0.4} rot={4} at={t.tu.said} size={0.048} />
          <Arrow x={0.6} y={0.5} flip rot={-10} at={t.tu.said + 12} />
        </Sequence>
        <Sequence from={t.tu.one} durationInFrames={t.tu.then - t.tu.one}>
          <Note lines={["one tap and it", "broke it into", "tiny steps"]} x={0.68} y={0.2} rot={3} at={2} size={0.046} />
          <Arrow x={0.56} y={0.29} flip rot={35} at={14} />
          <StepsCard steps={STEPS} x={0.5} y={0.47} at={t.tu.tiny - t.tu.one} />
          <Head lines={["step 1 was 2 minutes."]} hi="2 minutes." at={t.tu.two - t.tu.one} hiAt={t.tu.two - t.tu.one + 6} y={0.675} size={0.07} />
          <Script text="not the whole proposal. just that." x={0.5} y={0.735} size={0.045} at={t.tu.open - t.tu.one} />
        </Sequence>
        <Sequence from={t.tu.then}>
          <Head lines={["then it stayed", "with me."]} hi="with me." at={0} hiAt={t.tu.stayed - t.tu.then + 6} y={0.19} size={0.085} />
          <TimerCard src={A.timer} at={4} />
          <Note lines={["a timer. a calm", "sound. one step."]} x={0.7} y={0.7} rot={-3} at={t.tu.timer - t.tu.then} />
        </Sequence>
      </DiaryScene>

      <DiaryScene {...scene(6)}>
        <Head lines={["2:58.", "first page done."]} hi="first page done." at={0} hiAt={t.r.first} y={0.19} size={0.088} />
        <Polaroid src={A.done} x={0.32} y={0.42} w={0.48} ratio={652 / 578} rot={-4} at={4} />
        <Cut src={A.cut7} x={0.68} y={0.55} h={0.34} ratio={661 / 985} rot={2} at={t.r.first} />
        <Note lines={["me, actually", "working??"]} x={0.24} y={0.6} rot={-4} at={t.r.page + 6} />
        <Arrow x={0.42} y={0.64} rot={-20} at={t.r.page + 18} />
        <Body text="she woke up at 3:05. for once, i'd started." y={0.745} at={t.r.she} size={0.04} />
        <Sparks x={0.68} y={0.5} at={t.r.started} />
      </DiaryScene>

      <DiaryScene {...scene(7)}>
        <Head lines={["you don't need", "another to-do list."]} hi="to-do list." at={2} hiAt={t.e.list} y={0.19} size={0.08} />
        <Script text="you need help starting" x={0.5} y={0.285} size={0.062} at={t.e.help - 6} />
        <StepsCard steps={STEPS} x={0.46} y={0.445} w={0.74} rot={-2.5} at={14} />
        <Note lines={["try it at the", "next nap"]} x={0.7} y={0.625} rot={-3} at={t.e.tryIt - 4} />
        <StoreBadges badges={[{ src: A.ios, aspect: 119.664 / 40 }, { src: A.play, aspect: 564 / 168 }]} at={[t.e.tryIt, t.e.tryIt + 7]} y={0.715} height={0.06} spark={C.foco} />
      </DiaryScene>

      <SoundCues cues={cues} sounds={sounds} />
      <Grain blend="multiply" opacity={0.14} />
    </AbsoluteFill>
  );
};

// FOCO's real focus timer (a crop of the real screen: the ring and the character), on a dark card taped to the page
const TimerCard: React.FC<{ src: string; at: number }> = ({ src, at }) => {
  const { width: W, height: H } = useVideoConfig(), { k, on } = usePut(at);
  if (!on) return null;
  const w = W * 0.66, h = w * (1130 / 1080);
  return (
    <div style={{ position: "absolute", left: W * 0.42, top: H * 0.46, width: w, height: h, transform: `translate(-50%, -50%) rotate(${-2 + (1 - k) * 6}deg) scale(${interpolate(k, [0, 1], [0.85, 1])})`, opacity: Math.min(1, k * 3), borderRadius: w * 0.07, overflow: "visible", boxShadow: `0 ${W * 0.01}px ${W * 0.035}px rgba(30,15,60,.45)` }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: w * 0.07, overflow: "hidden", background: "#0b0814" }}>
        <Sequence from={at} layout="none"><OffthreadVideo src={src} muted style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} /></Sequence>
      </div>
      <Tape color={C.tapePink} w={w * 0.22} rot={-3} />
    </div>
  );
};
