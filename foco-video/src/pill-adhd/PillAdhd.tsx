// "If you have an ADHD brain, these 3 apps..." - modeled on Tool Finder's Short (viral-lab/references/*Svn-QLFtg7k*):
// one voice, a small white "Good for X" tag with the app icon at the top, 2-3 word captions mid-screen, and a
// "we also made an app" close. No presenter tool yet, so real b-roll changes with each app (one clip per beat).
import React from "react";
import { AbsoluteFill, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import { Audio, Video } from "@remotion/media";
import { CAP } from "../Composition";
import { EndCard } from "../listreels/ListReel";
import TIMING from "./flow-timing.json";

export const PA_FPS = 30;
type Word = { w: string; t: number; e: number };
const T = TIMING as { duration: number; words: Word[]; scenes: { img: string; t: number }[] };
const END = 90, TAIL = 0.4;
const speechEnd = Math.round((T.duration + TAIL) * PA_FPS);
export const PA_TOTAL = speechEnd + END;

// beat -> footage + tag (icon, "Good for" line). Lines come from the verified jobs in factory/apps.json.
const BEATS: Record<string, { clip: string; tag?: { icon: string; good: string; purple?: boolean } }> = {
  hook: { clip: "factory/broll/stuck-desk-6189270.mp4" },
  forest: { clip: "factory/broll/phone-scroll-8279339.mp4", tag: { icon: "factory/icons/forest.png", good: "Phone breaks" } },
  finch: { clip: "factory/broll/bed-phone-6598885.mp4", tag: { icon: "factory/icons/finch.png", good: "Self-care" } },
  brainfm: { clip: "factory/broll/focus-write-6930965.mp4", tag: { icon: "factory/icons/brainfm.png", good: "Focus music" } },
  foco: { clip: "factory/broll/student-8086495.mp4", tag: { icon: "factory/icons/foco.png", good: "Starting tasks", purple: true } },
  end: { clip: "factory/broll/student-8086495.mp4", tag: { icon: "factory/icons/foco.png", good: "Starting tasks", purple: true } },
};

const Tag: React.FC<{ icon: string; good: string; purple?: boolean }> = ({ icon, good, purple }) => {
  const f = useCurrentFrame(), k = spring({ frame: f, fps: PA_FPS, config: { damping: 14, stiffness: 180 } });
  return (
    <div style={{ position: "absolute", left: 0, right: 80, top: 290, display: "flex", justifyContent: "center" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 18, padding: "14px 30px 14px 14px", borderRadius: 24, background: purple ? "#7c3aed" : "#fff", boxShadow: "0 10px 30px rgba(0,0,0,.25)", transform: `scale(${0.7 + 0.3 * k})`, opacity: Math.min(1, k * 1.5) }}>
        <Img src={staticFile(icon)} style={{ width: 84, height: 84, borderRadius: 20 }} />
        <div style={{ fontFamily: CAP, lineHeight: 1.1, color: purple ? "#fff" : "#222" }}>
          <div style={{ fontSize: 30, fontWeight: 600 }}>Good for</div>
          <div style={{ fontSize: 40, fontWeight: 800 }}>{good}</div>
        </div>
      </div>
    </div>
  );
};

// plain white captions in the middle, 2-3 words (the reference look)
const Captions: React.FC = () => {
  const f = useCurrentFrame(), now = f / PA_FPS;
  let a = -1;
  for (let i = 0; i < T.words.length && T.words[i].t <= now; i++) a = i;
  if (a < 0) return null;
  const c0 = Math.floor(a / 3) * 3;
  return (
    <div style={{ position: "absolute", left: 60, right: 140, top: 1020, textAlign: "center", fontFamily: CAP, fontWeight: 700, fontSize: 64, color: "#fff", textShadow: "0 3px 12px rgba(0,0,0,.75), 0 0 2px rgba(0,0,0,.9)" }}>
      {T.words.slice(c0, Math.min(c0 + 3, a + 1)).map((x) => x.w).join(" ")}
    </div>
  );
};

const Beat: React.FC<{ id: string; dur: number }> = ({ id, dur }) => {
  const f = useCurrentFrame(), b = BEATS[id];
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ transform: `scale(${interpolate(f, [0, dur], [1.02, 1.08])})` }}>
        <Video src={staticFile(b.clip)} muted loop style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,.25), rgba(0,0,0,0) 30%, rgba(0,0,0,0) 60%, rgba(0,0,0,.35))" }} />
      {b.tag && <Tag {...b.tag} />}
      {(id === "foco" || id === "end") && (
        <div style={{ position: "absolute", right: 150, top: 470, width: 320, height: Math.round(320 * 1496 / 768), borderRadius: 38, overflow: "hidden", border: "6px solid #fff", boxShadow: "0 24px 60px rgba(0,0,0,.5)", transform: `translateX(${(1 - Math.min(1, f / 12)) * 500}px) rotate(3deg)` }}>
          <Video src={staticFile("calrank/split.mp4")} playbackRate={1.3} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </div>
      )}
    </AbsoluteFill>
  );
};

export const PillAdhd: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    <Audio src={staticFile("pill-adhd-flow.wav")} />
    <Audio src={staticFile("factory/musiclib/chill_wave.mp3")} volume={0.08} />
    {T.scenes.map((s, i) => {
      const from = Math.round(s.t * PA_FPS), to = i + 1 < T.scenes.length ? Math.round(T.scenes[i + 1].t * PA_FPS) : speechEnd;
      return <Sequence key={s.img} from={from} durationInFrames={to - from}><Beat id={s.img} dur={to - from} /></Sequence>;
    })}
    <Sequence durationInFrames={speechEnd}><Captions /></Sequence>
    <Sequence from={speechEnd} durationInFrames={END}><EndCard line={["Can't start?", "FOCO makes it easy."]} bg="#1a1225" /></Sequence>
  </AbsoluteFill>
);
