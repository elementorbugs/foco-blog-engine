// "How I turned my ADHD notes into something productive" - before/after reel (keyword: ADHD notes).
// BEFORE = Adi's own notebook footage (public/scannotes/notes.mp4, IMG_6840). AFTER = the real onboarding v2 screens,
// recorded from a video copy of preview_app whose sample list is the same 4 notebook lines (public/scannotes/flow.mp4).
// One continuous narration (tts/edge-flow.py scannotes); every cut lands on a cue word from flow-timing.json.
import React from "react";
import { AbsoluteFill, Easing, Img, Sequence, interpolate, random, spring, staticFile, useCurrentFrame } from "remotion";
import { Audio, Video } from "@remotion/media";
import { C, CAP } from "../Composition";
import TIMING from "./flow-timing.json";

export const SN_FPS = 30;
const FPS = SN_FPS;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const pop = (f: number, from: number, damping = 14) => spring({ frame: f - from, fps: FPS, config: { damping } });
const A = (p: string) => staticFile(`scannotes/${p}`);

type Word = { w: string; t: number; e: number };
const T = TIMING as { duration: number; words: Word[]; scenes: { img: string; t: number }[] };
const at = (id: string) => T.scenes.find((s) => s.img === id)!.t;
const fr = (s: number) => Math.round(s * FPS);
const END_CARD = 105;
const SPEECH_END = fr(T.duration + 0.35);
export const SN_TOTAL = SPEECH_END + END_CARD;

// ---------- shared pieces ----------

const Shake: React.FC<{ at: number; px?: number; children: React.ReactNode }> = ({ at: a, px = 22, children }) => {
  const f = useCurrentFrame();
  const k = interpolate(f - a, [0, 9], [1, 0], clamp);
  const x = (random(`x${f}`) - 0.5) * px * k, y = (random(`y${f}`) - 0.5) * px * k;
  return <AbsoluteFill style={{ transform: `translate(${x}px,${y}px)` }}>{children}</AbsoluteFill>;
};

const Flash: React.FC<{ at: number; len?: number; color?: string }> = ({ at: a, len = 8, color = "#fff" }) => {
  const f = useCurrentFrame();
  const o = interpolate(f - a, [0, 1, len], [0, 0.95, 0], clamp);
  return <AbsoluteFill style={{ background: color, opacity: o, pointerEvents: "none" }} />;
};

// Word-by-word captions on the real word timings: 2-4 word chunks, the spoken word in a purple pill.
const HL = new Set(["lost.", "this.", "remind", "sits", "start.", "snap", "photo", "FOCO.", "day.", "reminds", "tiny", "music,", "done."]);
const Captions: React.FC<{ y: number }> = ({ y }) => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const W = T.words;
  const chunks: number[][] = [[]];
  W.forEach((w, i) => {
    const cur = chunks[chunks.length - 1];
    cur.push(i);
    const gap = i + 1 < W.length ? W[i + 1].t - w.e : 1;
    if ((cur.length >= 3 || /[.,?!]$/.test(w.w) || gap > 0.25) && i < W.length - 1) chunks.push([]);
  });
  let active = 0;
  while (active + 1 < W.length && t >= W[active + 1].t) active++;
  if (t > W[W.length - 1].e + 0.3) return null;
  const chunk = chunks.find((c) => c.includes(active))!;
  const inQ = pop(f, fr(W[chunk[0]].t), 13);
  return (
    <div style={{ position: "absolute", left: 50, right: 50, top: y, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "4px 16px", transform: `scale(${0.8 + inQ * 0.2})`, opacity: Math.min(1, inQ * 1.6) }}>
      {chunk.map((i) => {
        const on = i === active;
        const strong = HL.has(W[i].w);
        const q = pop(f, fr(W[i].t), 12);
        return (
          <span key={i} style={{
            fontFamily: CAP, fontWeight: 900, fontSize: 88, lineHeight: 1.1, textTransform: "uppercase", letterSpacing: -1,
            color: !on && strong ? C.primary2 : "#fff", padding: "2px 18px", borderRadius: 18,
            background: on ? (strong ? C.celebrate : C.primary) : "transparent",
            boxShadow: on ? `0 10px 34px ${strong ? "rgba(251,146,60,0.55)" : "rgba(124,58,237,0.6)"}` : "none",
            WebkitTextStroke: on ? "0px" : "11px #0a0612", paintOrder: "stroke fill",
            textShadow: "0 6px 22px rgba(0,0,0,0.7)",
            transform: `scale(${on ? 1 + 0.08 * q : 1}) rotate(${on ? -2 : 0}deg)`,
          }}>{W[i].w}</span>
        );
      })}
    </div>
  );
};

const Chip: React.FC<{ text: string; color: string; from?: number; top?: number }> = ({ text, color, from = 0, top = 250 }) => {
  const f = useCurrentFrame();
  const q = pop(f, from, 12);
  return (
    <div style={{ position: "absolute", top, left: 0, right: 0, display: "flex", justifyContent: "center", transform: `scale(${q}) rotate(-3deg)`, opacity: Math.min(1, q * 2) }}>
      <div style={{ fontFamily: CAP, fontWeight: 900, fontSize: 54, letterSpacing: 4, color: "#fff", background: color, padding: "10px 34px", borderRadius: 16, boxShadow: `0 12px 40px ${color}88` }}>{text}</div>
    </div>
  );
};

const Stamp: React.FC<{ icon: string; text: string; from?: number; top?: number }> = ({ icon, text, from = 0, top = 330 }) => {
  const f = useCurrentFrame();
  const q = spring({ frame: f - from, fps: FPS, config: { damping: 9, stiffness: 220 } });
  const s = interpolate(q, [0, 1], [2.6, 1]);
  return (
    <div style={{ position: "absolute", top, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: interpolate(f - from, [0, 3], [0, 1], clamp) }}>
      <div style={{ transform: `scale(${s}) rotate(-6deg)`, display: "flex", alignItems: "center", gap: 22, border: "10px solid #ef4444", borderRadius: 26, padding: "16px 34px", background: "rgba(20,6,10,0.78)", boxShadow: "0 20px 60px rgba(0,0,0,0.6)" }}>
        <span style={{ fontSize: 96 }}>{icon}</span>
        <span style={{ fontFamily: CAP, fontWeight: 900, fontSize: 74, color: "#ef4444", letterSpacing: 1, lineHeight: 0.98, textTransform: "uppercase", whiteSpace: "pre" }}>{text}</span>
      </div>
    </div>
  );
};

// ---------- BEFORE: the notebook ----------

const NOTE_LINES = [738, 830, 950, 1066]; // y of the 4 handwritten lines in notes-final.png (1080x1920)

const NotesStill: React.FC<{ len: number; gray?: number; zoom?: [number, number] }> = ({ len, gray = 0, zoom = [1.04, 1.14] }) => {
  const f = useCurrentFrame();
  const s = interpolate(f, [0, len], zoom, { ...clamp, easing: Easing.out(Easing.quad) });
  return <Img src={A("notes-final.png")} style={{ position: "absolute", width: 1080, height: 1920, transform: `scale(${s})`, transformOrigin: "50% 42%", filter: `grayscale(${gray}) brightness(${1 - gray * 0.35})` }} />;
};

// Hook: shutter flash, then a scan beam lights the 4 lines one by one.
const HookScan: React.FC<{ len: number }> = ({ len }) => {
  const f = useCurrentFrame();
  const beamY = interpolate(f, [4, 46], [560, 1120], { ...clamp, easing: Easing.inOut(Easing.quad) });
  return (
    <AbsoluteFill>
      <Shake at={0}>
        <AbsoluteFill style={{ transform: `scale(${interpolate(f, [0, len], [1.18, 1.06], { ...clamp, easing: Easing.out(Easing.quad) })})`, transformOrigin: "50% 42%" }}>
        <NotesStill len={len} zoom={[1, 1]} />
        {NOTE_LINES.map((y, i) => {
          const on = pop(f, 10 + i * 9, 16);
          return (
            <div key={i} style={{ position: "absolute", left: 150, width: 960 * on, top: y - 44, height: 84, borderRadius: 18, transform: "rotate(-2.4deg)", transformOrigin: "0 50%",
              background: "linear-gradient(90deg, rgba(124,58,237,0.42), rgba(167,139,250,0.32))", border: "3px solid rgba(167,139,250,0.9)", boxShadow: "0 0 40px rgba(124,58,237,0.7)" }} />
          );
        })}
        </AbsoluteFill>
        {f < 50 ? <div style={{ position: "absolute", left: 0, right: 0, top: beamY, height: 10, background: "linear-gradient(90deg, transparent, #A78BFA, #fff, #A78BFA, transparent)", boxShadow: "0 0 50px 18px rgba(124,58,237,0.75)" }} /> : null}
        {[[90, 470], [990, 470], [90, 1130], [990, 1130]].map(([x, y], i) => (
          <div key={i} style={{ position: "absolute", left: x - (i % 2 ? 90 : 0), top: y - (i > 1 ? 90 : 0), width: 90, height: 90,
            borderColor: C.primary2, borderStyle: "solid", borderWidth: `${i < 2 ? 10 : 0}px ${i % 2 ? 10 : 0}px ${i > 1 ? 10 : 0}px ${i % 2 ? 0 : 10}px`, borderRadius: 14,
            opacity: pop(f, 2, 12) }} />
        ))}
      </Shake>
      <Flash at={0} len={9} />
      <Audio src={A("shutter.wav")} volume={1} />
      {NOTE_LINES.map((_, i) => <Sequence key={i} from={10 + i * 9} layout="none"><Audio src={staticFile("unstuck-sfx/tick.wav")} volume={0.7} /></Sequence>)}
    </AbsoluteFill>
  );
};

// Rewind to the writing: VHS-ish rewind lines, then the hand writes the list at 3.5x.
const WritingFast: React.FC<{ len: number; rate: number; from: number; label?: boolean }> = ({ len, rate, from, label }) => {
  const f = useCurrentFrame();
  const rw = interpolate(f, [0, 10], [1, 0], clamp);
  return (
    <AbsoluteFill>
      <Video src={A("notes.mp4")} trimBefore={fr(from)} playbackRate={rate} muted style={{ width: 1080, height: 1920, filter: `saturate(${1 - rw * 0.6}) contrast(${1 + rw * 0.3})` }} />
      {rw > 0 ? (
        <AbsoluteFill style={{ opacity: rw }}>
          {[0, 1, 2, 3, 4, 5].map((i) => <div key={i} style={{ position: "absolute", left: 0, right: 0, top: (random(`r${i}${f}`) * 1920) | 0, height: 18 + random(`h${i}`) * 40, background: "rgba(255,255,255,0.35)", mixBlendMode: "overlay" }} />)}
          <div style={{ position: "absolute", top: 300, width: "100%", textAlign: "center", fontFamily: CAP, fontWeight: 900, fontSize: 150, color: "#fff", textShadow: "0 0 30px rgba(0,0,0,0.6)" }}>◀◀</div>
        </AbsoluteFill>
      ) : null}
      {label ? <Chip text="BEFORE" color="#ef4444" from={8} top={170} /> : null}
      {len > 0 ? null : null}
    </AbsoluteFill>
  );
};

// The list just sits there: grey page, a day counter ticks up.
const DAYS = [1, 2, 3, 5, 8, 14];
const Sits: React.FC<{ len: number }> = ({ len }) => {
  const f = useCurrentFrame();
  const step = len / DAYS.length;
  const idx = Math.min(DAYS.length - 1, Math.floor(f / step));
  const g = interpolate(f, [0, len * 0.7], [0, 1], clamp);
  const q = pop(f, Math.round(idx * step), 10);
  return (
    <AbsoluteFill>
      <NotesStill len={len} gray={g} zoom={[1.06, 0.98]} />
      <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 45%, transparent 35%, rgba(0,0,0,${0.25 + g * 0.45}) 100%)` }} />
      <div style={{ position: "absolute", top: 290, width: "100%", textAlign: "center" }}>
        <span style={{ display: "inline-block", transform: `scale(${0.7 + q * 0.3})`, fontFamily: CAP, fontWeight: 900, fontSize: 120, color: "#fff", background: "rgba(10,6,18,0.82)", padding: "6px 40px", borderRadius: 26, border: "4px solid rgba(255,255,255,0.18)" }}>
          📅 DAY {DAYS[idx]}
        </span>
      </div>
      {DAYS.map((_, i) => <Sequence key={i} from={Math.round(i * step)} layout="none"><Audio src={staticFile("unstuck-sfx/tick.wav")} volume={0.8} /></Sequence>)}
    </AbsoluteFill>
  );
};

// ---------- AFTER: the real app ----------

const SRC_W = 1080, SRC_H = 2338;
const PW = 760; // phone width on the canvas
const PS = PW / SRC_W;
const PH = Math.round(SRC_H * PS);

const AfterBg: React.FC = () => (
  <AbsoluteFill style={{ background: C.bg }}>
    <Img src={A("notes-final.png")} style={{ position: "absolute", width: 1080, height: 1920, filter: "blur(28px) brightness(0.35) saturate(0.6)", transform: "scale(1.15)" }} />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 70% 20%, rgba(124,58,237,0.45), transparent 60%), radial-gradient(ellipse at 20% 90%, rgba(167,139,250,0.22), transparent 55%)" }} />
  </AbsoluteFill>
);

type Shot = { from: number; rate?: number; top?: number; zoom?: number; taps?: { t: number; x: number; y: number }[] };
// from = second in flow.mp4; top = canvas y of the phone's top edge; zoom scales the phone around its centre
const Phone: React.FC<{ shot: Shot; len: number; enter?: boolean; children?: React.ReactNode }> = ({ shot, len, enter, children }) => {
  const f = useCurrentFrame();
  const rate = shot.rate ?? 1;
  const q = enter ? spring({ frame: f, fps: FPS, config: { damping: 15, stiffness: 120 } }) : 1;
  const y = interpolate(q, [0, 1], [1400, 0]);
  const z = shot.zoom ?? 1;
  const top = shot.top ?? 150;
  return (
    <div style={{ position: "absolute", left: (1080 - PW) / 2, top, width: PW, height: PH, transform: `translateY(${y}px) scale(${z}) rotate(${(1 - q) * 8}deg)`, transformOrigin: "50% 30%" }}>
      <div style={{ position: "absolute", inset: -14, borderRadius: 86, background: "#14101c", border: "3px solid rgba(167,139,250,0.45)", boxShadow: "0 40px 120px rgba(0,0,0,0.7), 0 0 90px rgba(124,58,237,0.45)" }} />
      <div style={{ position: "absolute", inset: 0, borderRadius: 74, overflow: "hidden", background: "#0b0a12" }}>
        <Video src={A("flow.mp4")} trimBefore={fr(shot.from)} playbackRate={rate} muted style={{ width: PW, height: PH }} />
        {(shot.taps ?? []).map((tp, i) => {
          const tf = fr((tp.t - shot.from) / rate);
          const k = f - tf;
          if (k < -6 || k > 16) return null;
          const s = interpolate(k, [-6, 0, 16], [1.4, 0.9, 1.8], clamp);
          const o = interpolate(k, [-6, -2, 4, 16], [0, 0.9, 0.7, 0], clamp);
          return <div key={i} style={{ position: "absolute", left: tp.x * PS * 2.6214 - 50, top: tp.y * PS * 2.6214 - 50, width: 100, height: 100, borderRadius: 999, border: "6px solid #fff", background: "rgba(255,255,255,0.25)", transform: `scale(${s})`, opacity: o, boxShadow: "0 0 30px rgba(167,139,250,0.9)" }} />;
        })}
        {children}
      </div>
      {len > 0 ? null : null}
    </div>
  );
};

// iOS-style reminder banner over the day view (FOCO sends reminders: confirmed by Adi 2026-11-05).
const Reminder: React.FC = () => {
  const f = useCurrentFrame();
  const q = spring({ frame: f - 4, fps: FPS, config: { damping: 13, stiffness: 140 } });
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top: interpolate(q, [0, 1], [-260, 205]), display: "flex", gap: 26, alignItems: "center", padding: "26px 30px", borderRadius: 40,
      background: "rgba(38,34,52,0.92)", backdropFilter: "blur(20px)", border: "2px solid rgba(255,255,255,0.12)", boxShadow: "0 24px 70px rgba(0,0,0,0.6), 0 0 60px rgba(124,58,237,0.35)" }}>
      <Img src={A("app-icon.png")} style={{ width: 96, height: 96, borderRadius: 22 }} />
      <div style={{ flex: 1, fontFamily: "Inter, Poppins, sans-serif", color: "#fff" }}>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 30, opacity: 0.7, fontWeight: 600 }}><span>FOCO</span><span>now</span></div>
        <div style={{ fontSize: 38, fontWeight: 800, marginTop: 4 }}>⏰ Time for: Reply to unread mails</div>
        <div style={{ fontSize: 32, opacity: 0.8, marginTop: 2 }}>20 min session · tap to start</div>
      </div>
    </div>
  );
};

// ---------- END ----------

const Split: React.FC<{ len: number }> = ({ len }) => {
  const f = useCurrentFrame();
  const q = pop(f, 0, 15);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: 540, height: 1920, overflow: "hidden", transform: `translateX(${(1 - q) * -540}px)` }}>
        <Img src={A("notes-final.png")} style={{ position: "absolute", left: -270, width: 1080, height: 1920, filter: "grayscale(0.85) brightness(0.75)" }} />
        <Chip text="BEFORE" color="#ef4444" from={4} top={250} />
      </div>
      <div style={{ position: "absolute", left: 540, top: 0, width: 540, height: 1920, overflow: "hidden", background: "#0b0a12", transform: `translateX(${(1 - q) * 540}px)` }}>
        <Img src={A("day.jpg")} style={{ position: "absolute", left: 0, top: 360, width: 540, height: Math.round(540 * SRC_H / SRC_W) }} />
        <Chip text="AFTER" color={C.primary} from={8} top={250} />
      </div>
      <div style={{ position: "absolute", left: 534, top: 0, width: 12, height: 1920, background: "#fff", boxShadow: "0 0 30px rgba(167,139,250,0.9)", opacity: q }} />
      {len > 0 ? null : null}
    </AbsoluteFill>
  );
};

const EndCard: React.FC = () => {
  const f = useCurrentFrame();
  const q = pop(f, 0, 13), m = pop(f, 8, 10), b = pop(f, 18, 13);
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 35%, #2d1257, ${C.bg} 70%)`, alignItems: "center" }}>
      <Img src={staticFile("mascots-hd/completion.png")} style={{ position: "absolute", top: 330, width: 440, transform: `scale(${m}) translateY(${Math.sin(f / 9) * 8}px)` }} />
      <div style={{ position: "absolute", top: 840, width: "100%", textAlign: "center", transform: `scale(${q})` }}>
        <div style={{ fontFamily: CAP, fontWeight: 900, fontSize: 92, color: "#fff", lineHeight: 1.02, textTransform: "uppercase" }}>Snap your<br /><span style={{ color: C.primary2 }}>ADHD notes</span></div>
        <div style={{ fontFamily: CAP, fontWeight: 800, fontSize: 42, color: C.muted, marginTop: 22 }}>The ADHD planner that gets you started</div>
      </div>
      <div style={{ position: "absolute", top: 1150, width: "100%", display: "flex", flexDirection: "column", alignItems: "center", gap: 34, transform: `scale(${b})` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 26 }}>
          <Img src={A("app-icon.png")} style={{ width: 120, height: 120, borderRadius: 28, boxShadow: "0 12px 40px rgba(124,58,237,0.6)" }} />
          <span style={{ fontFamily: CAP, fontWeight: 900, fontSize: 104, color: "#fff", letterSpacing: 2 }}>FOCO</span>
        </div>
        <div style={{ display: "flex", gap: 22 }}>
          {["App Store", "Google Play"].map((s) => (
            <div key={s} style={{ fontFamily: CAP, fontWeight: 800, fontSize: 40, color: "#fff", background: "rgba(255,255,255,0.08)", border: "3px solid rgba(167,139,250,0.55)", borderRadius: 999, padding: "16px 38px" }}>{s}</div>
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- timeline ----------

// seconds in flow.mp4 (from the recording log, tasks/scannotes rec4/log.json)
export const REC = {
  camera: 9.46, hintoff: 12.15, snap: 12.95, addsessions: 16.12, bigtask: 20.09, subtasks: 23.77, step1: 28.97, focus: 31.64, jazzy: 36.33, start: 38.33, win: 44.9, end: 50.5,
};

const sfx = (src: string, from: number, volume = 0.8) => (
  <Sequence key={`${src}${from}`} from={from} layout="none"><Audio src={staticFile(src)} volume={volume} /></Sequence>
);

export const ScanNotes: React.FC = () => {
  const f = useCurrentFrame();
  const S = (id: string) => fr(at(id));
  const order = T.scenes.map((s) => s.img);
  const len = (id: string) => {
    const i = order.indexOf(id);
    return (i + 1 < order.length ? S(order[i + 1]) : SPEECH_END) - S(id);
  };
  const music = interpolate(f, [0, 10, S("focus") - 10, S("focus"), SN_TOTAL - 20, SN_TOTAL], [0, 0.1, 0.1, 0.03, 0.03, 0], clamp);
  const jazz = interpolate(f, [S("focus") - 4, S("focus") + 12, SN_TOTAL - 20, SN_TOTAL], [0, 0.32, 0.22, 0], clamp);
  const R = REC;
  const EXCEPT = fr(T.words.find((w) => w.w.startsWith("Except"))!.t);
  // app segments: each starts in flow.mp4 a little before the spoken cue and plays at the rate that fits the line
  const seg = (id: string, from: number, to: number) => ({ from, rate: Math.max(1, (to - from) / (len(id) / FPS)) });
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <Audio src={staticFile("music/dreamscape.mp3")} volume={music} />
      <Sequence from={S("focus")} layout="none"><Audio src={A("lofi-jazzi.mp3")} volume={jazz} /></Sequence>
      <Audio src={staticFile("scannotes-flow.wav")} />

      {/* HOOK */}
      <Sequence from={0} durationInFrames={len("hook1")}><HookScan len={len("hook1")} /></Sequence>
      <Sequence from={S("hook2")} durationInFrames={len("hook2")}>
        <AfterBg />
        <Phone shot={{ from: R.snap + 1.25, top: 200 }} len={len("hook2")} enter />
        {sfx("sfx/whoosh.wav", 0, 1)}{sfx("explainer-sfx/pop.wav", 9, 0.8)}
      </Sequence>

      {/* BEFORE */}
      <Sequence from={S("rewind")} durationInFrames={len("rewind") + len("noremind")}>
        <WritingFast len={len("rewind") + len("noremind")} rate={3.6} from={1} label />
        <Sequence from={len("rewind")}><Stamp icon="🔕" text={"NO\nREMINDERS"} /></Sequence>
        {sfx("unstuck-sfx/rewind.wav", 0, 0.9)}{sfx("unstuck-sfx/stamp.wav", len("rewind"), 1)}
      </Sequence>
      <Sequence from={S("sits")} durationInFrames={len("sits")}><Sits len={len("sits")} /></Sequence>
      <Sequence from={S("nostart")} durationInFrames={len("nostart")}>
        <NotesStill len={len("nostart")} gray={1} zoom={[1.0, 1.08]} />
        <AbsoluteFill style={{ background: "rgba(0,0,0,0.45)" }} />
        <Sequence from={fr(0.9)}><Stamp icon="😶" text={"NO ONE HELPS\nYOU START"} /></Sequence>
        {sfx("explainer-sfx/wrong.wav", fr(0.9), 0.9)}
      </Sequence>

      {/* AFTER */}
      <Sequence from={S("snap")} durationInFrames={len("snap")}>
        <AfterBg />
        <Phone shot={{ from: R.hintoff - 0.6, rate: 1, top: 200, taps: [{ t: R.snap, x: 206, y: 816 }] }} len={len("snap")} enter>
          <Sequence from={fr(R.snap - (R.hintoff - 0.6))}><Flash at={0} len={7} /></Sequence>
        </Phone>
        <Chip text="AFTER" color={C.primary} from={6} top={120} />
        {sfx("sfx/whoosh.wav", 0, 1)}{sfx("scannotes/shutter.wav", fr(R.snap - (R.hintoff - 0.6)), 1)}
      </Sequence>
      <Sequence from={S("reads")} durationInFrames={len("reads")}>
        <AfterBg />
        <Phone shot={{ ...seg("reads", R.snap + 0.25, R.addsessions - 0.3), top: 200 }} len={len("reads")} />
        {[0, 1, 2, 3].map((i) => sfx("explainer-sfx/check.wav", fr(1.25 + i * 0.22), 0.55))}
      </Sequence>
      <Sequence from={S("day")} durationInFrames={len("day")}>
        <AfterBg />
        <Phone shot={{ from: R.addsessions - 0.35, rate: 1, top: 200, taps: [{ t: R.addsessions, x: 206, y: 845 }] }} len={len("day")} />
        {sfx("sfx/ding.wav", fr(0.5), 0.6)}
      </Sequence>
      <Sequence from={S("remind")} durationInFrames={len("remind")}>
        <AfterBg />
        <Phone shot={{ from: R.bigtask - 1.6, rate: 0.5, top: 200 }} len={len("remind")} />
        <Reminder />
        {sfx("unstuck-sfx/notif.wav", 4, 1)}
      </Sequence>
      <Sequence from={S("big")} durationInFrames={len("big")}>
        <AfterBg />
        <Phone shot={{ ...seg("big", R.bigtask - 0.4, R.subtasks + 0.9), top: 200,
          taps: [{ t: R.bigtask, x: 206, y: 200 }, { t: R.subtasks, x: 206, y: 841 }] }} len={len("big")} />
      </Sequence>
      <Sequence from={S("steps")} durationInFrames={len("steps")}>
        <AfterBg />
        <Phone shot={{ ...seg("steps", R.subtasks + 0.9, R.step1 - 0.3), top: 200, zoom: 1.08 }} len={len("steps")} />
        {[0, 1, 2, 3, 4].map((i) => sfx("explainer-sfx/pop-soft.wav", fr(0.15 + i * 0.13), 0.7))}
      </Sequence>
      <Sequence from={S("focus")} durationInFrames={len("focus")}>
        <AfterBg />
        <Phone shot={{ ...seg("focus", R.focus + 0.3, R.start + 1.6), top: 200,
          taps: [{ t: R.jazzy, x: 188, y: 745 }, { t: R.start, x: 206, y: 825 }] }} len={len("focus")} />
      </Sequence>

      {/* END: before / after, then the CTA */}
      <Sequence from={S("end")} durationInFrames={SPEECH_END - S("end")}>
        <Sequence durationInFrames={EXCEPT - S("end")}><Split len={EXCEPT - S("end")} /></Sequence>
        <Sequence from={EXCEPT - S("end")}>
          <AfterBg />
          <Phone shot={{ from: R.win - 0.2, rate: 1, top: 200 }} len={SPEECH_END - EXCEPT} enter />
        </Sequence>
        {sfx("sfx/whoosh.wav", 0, 1)}{sfx("sfx/whoosh.wav", EXCEPT - S("end"), 1)}{sfx("scannotes/task-done.wav", EXCEPT - S("end") + 8, 0.9)}
      </Sequence>
      <Sequence from={SPEECH_END} durationInFrames={END_CARD}><EndCard /></Sequence>

      <Captions y={1250} />
    </AbsoluteFill>
  );
};

// ---------- COVER (9:16; everything that matters sits in the central 3:4, y 240-1680, which the profile grid shows) ----------
export const ScanNotesCover: React.FC = () => (
  <AbsoluteFill style={{ background: `radial-gradient(ellipse at 70% 30%, #3b1a75, ${C.bg} 65%)`, overflow: "hidden" }}>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 15% 85%, rgba(251,146,60,0.16), transparent 50%)" }} />
    {/* headline */}
    <div style={{ position: "absolute", top: 262, width: "100%", textAlign: "center" }}>
      <div style={{ fontFamily: CAP, fontWeight: 900, fontSize: 118, lineHeight: 1, color: "#fff", textTransform: "uppercase", letterSpacing: -2, textShadow: "0 8px 30px rgba(0,0,0,0.6)" }}>My ADHD notes</div>
      <div style={{ display: "inline-block", marginTop: 18, fontFamily: CAP, fontWeight: 900, fontSize: 92, lineHeight: 1.05, color: "#fff", textTransform: "uppercase", background: C.celebrate, padding: "6px 30px 10px", borderRadius: 22, transform: "rotate(-2deg)", boxShadow: "0 14px 44px rgba(251,146,60,0.5)" }}>→ AI planner 📸</div>
    </div>
    {/* BEFORE: the real notebook */}
    <div style={{ position: "absolute", left: 40, top: 640, width: 470, height: 680, borderRadius: 30, overflow: "hidden", transform: "rotate(-7deg)", border: "8px solid #fff", boxShadow: "0 30px 80px rgba(0,0,0,0.7)" }}>
      <Img src={A("notes-final.png")} style={{ position: "absolute", width: 700, left: -40, top: -270, filter: "grayscale(0.7) brightness(0.92)" }} />
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, transparent 55%, rgba(0,0,0,0.55))" }} />
      <div style={{ position: "absolute", bottom: 26, width: "100%", textAlign: "center" }}>
        <span style={{ fontFamily: CAP, fontWeight: 900, fontSize: 46, color: "#fff", background: "#ef4444", padding: "6px 22px", borderRadius: 12 }}>❌ LOST</span>
      </div>
    </div>
    {/* AFTER: the real app */}
    <div style={{ position: "absolute", right: 40, top: 620, width: 500, height: 820, borderRadius: 64, overflow: "hidden", transform: "rotate(5deg)", border: "12px solid #1b1726", outline: "3px solid rgba(167,139,250,0.7)", boxShadow: "0 30px 90px rgba(0,0,0,0.75), 0 0 90px rgba(124,58,237,0.6)", background: "#0b0a12" }}>
      <Img src={A("results.jpg")} style={{ width: 500 }} />
      <div style={{ position: "absolute", top: 640, width: "100%", textAlign: "center" }}>
        <span style={{ fontFamily: CAP, fontWeight: 900, fontSize: 44, color: "#fff", background: "#16a34a", padding: "6px 22px", borderRadius: 12 }}>✅ PLANNED</span>
      </div>
    </div>
    {/* arrow, on top of both cards */}
    <div style={{ position: "absolute", left: 408, top: 940, width: 190, height: 120, transform: "rotate(-8deg)", filter: "drop-shadow(0 10px 26px rgba(0,0,0,0.7))" }}>
      <div style={{ position: "absolute", left: 0, top: 34, width: 120, height: 52, background: C.celebrate, borderRadius: 14 }} />
      <div style={{ position: "absolute", left: 100, top: 0, width: 0, height: 0, borderTop: "60px solid transparent", borderBottom: "60px solid transparent", borderLeft: `90px solid ${C.celebrate}` }} />
    </div>
    {/* official FOCO, cheering */}
    <Img src={staticFile("mascots-hd/completion.png")} style={{ position: "absolute", left: 60, top: 1280, width: 330, filter: "drop-shadow(0 16px 40px rgba(124,58,237,0.7))" }} />
    {/* benefit strip */}
    <div style={{ position: "absolute", left: 360, right: 40, top: 1540, display: "flex", gap: 14, justifyContent: "center" }}>
      {["⏰ reminds", "🧩 tiny steps", "🎧 focus"].map((t) => (
        <span key={t} style={{ fontFamily: CAP, fontWeight: 800, fontSize: 34, color: "#fff", background: "rgba(124,58,237,0.85)", padding: "10px 18px", borderRadius: 999, whiteSpace: "nowrap" }}>{t}</span>
      ))}
    </div>
  </AbsoluteFill>
);
