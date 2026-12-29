// FOCO animation reel, Studio order 8eci6a44u842zl49cao1: "FOCO starts a conversation, then his brain wanders off".
// Cost rules (viral-lab/FOCO-VIDEO-RULES.md): 4 Gemini images (public/reels/wander/a-d.png), everything else is a code
// overlay: speech bubble, side door, thought line, the three "topics", hearts. No ring under FOCO; they face each other.
import React from "react";
import { AbsoluteFill, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import { Caption, EndCard } from "../listreels/ListReel";
import { BODY_STACK, CAP } from "../Composition";
import TIMING from "./flow-timing.json";

export const WD_FPS = 30;
type Word = { w: string; t: number; e: number };
const T = TIMING as { duration: number; words: Word[]; scenes: { img: string; t: number }[] };
const END = 90, TAIL = 0.4, BG = "#6b5b7a";
const speechEnd = Math.round((T.duration + TAIL) * WD_FPS);
export const WD_TOTAL = speechEnd + END;
const pop = (f: number, at = 0) => spring({ frame: f - at, fps: WD_FPS, config: { damping: 12, stiffness: 170 } });

const Bubble: React.FC<{ x: number; y: number; w: number; text: string; tail?: "left" | "right" | "think"; at?: number }> = ({ x, y, w, text, tail = "left", at = 4 }) => {
  const f = useCurrentFrame(), k = pop(f, at);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, transform: `scale(${k})`, transformOrigin: tail === "right" ? "90% 100%" : "10% 100%" }}>
      <div style={{ background: "#fff", border: "6px solid #1d1a22", borderRadius: tail === "think" ? 80 : 46, padding: "24px 30px", fontFamily: CAP, fontWeight: 800, fontSize: 50, lineHeight: 1.15, color: "#1d1a22", textAlign: "center" }}>{text}</div>
      {tail === "think"
        ? <><div style={{ position: "absolute", left: 70, bottom: -46, width: 34, height: 34, borderRadius: 99, background: "#fff", border: "5px solid #1d1a22" }} /><div style={{ position: "absolute", left: 40, bottom: -82, width: 20, height: 20, borderRadius: 99, background: "#fff", border: "4px solid #1d1a22" }} /></>
        : <div style={{ position: "absolute", [tail === "left" ? "left" : "right"]: 70, bottom: -34, width: 0, height: 0, borderLeft: "26px solid transparent", borderRight: "26px solid transparent", borderTop: "40px solid #1d1a22" } as React.CSSProperties} />}
    </div>
  );
};
const Floaters: React.FC<{ items: string[]; y: number; at?: number }> = ({ items, y, at = 4 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center", gap: 70 }}>
      {items.map((e, i) => {
        const k = pop(f, at + i * 10);
        return <div key={i} style={{ fontFamily: BODY_STACK, fontSize: 130, transform: `translateY(${Math.sin((f + i * 20) / 14) * 12}px) scale(${k})` }}>{e}</div>;
      })}
    </div>
  );
};

// "three topics away" as a chain the viewer can follow: the story -> the song -> the movie -> the actor's dog
const Chain: React.FC = () => {
  const f = useCurrentFrame();
  const steps: [string, string][] = [["🛒", "the story"], ["🎵", "a song"], ["🎬", "a movie"], ["🐶", "the actor's dog"]];
  return (
    <div style={{ position: "absolute", left: 40, right: 120, top: 470, display: "flex", alignItems: "flex-start", justifyContent: "center", gap: 6 }}>
      {steps.map(([e, l], i) => {
        const k = pop(f, 4 + i * 16);
        return (
          <React.Fragment key={l}>
            {i > 0 && <div style={{ fontFamily: CAP, fontWeight: 800, fontSize: 56, color: "#fff", marginTop: 34, opacity: k }}>→</div>}
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", width: 190, transform: `scale(${k})` }}>
              <div style={{ fontFamily: BODY_STACK, fontSize: 104 }}>{e}</div>
              <div style={{ fontFamily: CAP, fontWeight: 800, fontSize: 32, color: "#fff", textAlign: "center", textShadow: "0 2px 8px rgba(0,0,0,.5)" }}>{l}</div>
            </div>
          </React.Fragment>
        );
      })}
    </div>
  );
};

// which picture + which overlay for each spoken beat
const BEATS: Record<string, { img: string; overlay?: React.ReactNode }> = {
  a0: { img: "a" },
  a1: { img: "a", overlay: <Bubble x={90} y={560} w={520} text="okay so guess what happened yesterday!" /> },
  b1: { img: "b" },
  b2: { img: "b", overlay: <Bubble x={120} y={500} w={700} text="wait... what was I saying?" tail="think" /> },
  c1: { img: "c", overlay: <Chain /> },
  c2: { img: "c" },
  d1: { img: "d", overlay: <Bubble x={470} y={600} w={500} text="you were telling me about yesterday?" tail="right" /> },
  d2: { img: "d", overlay: <Floaters items={["💜", "💚"]} y={560} /> },
};

const Beat: React.FC<{ id: string; dur: number }> = ({ id, dur }) => {
  const f = useCurrentFrame(), b = BEATS[id];
  const zoom = interpolate(f, [0, dur], [1, 1.05]);
  const hit = spring({ frame: f, fps: WD_FPS, config: { damping: 18, stiffness: 260 } });
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ transform: `scale(${zoom * (1 + 0.04 * (1 - hit))})` }}>
        <Img src={staticFile(`reels/wander/${b.img}.png`)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </AbsoluteFill>
      {b.overlay}
    </AbsoluteFill>
  );
};

const HL = new Set(["PATTERN", "STARTS", "EXCITED", "HALFWAY", "DOOR", "SAYING", "THREE", "RUDENESS", "EVERY", "BACK", "WAY", "PLOT"]);
export const Wander: React.FC = () => (
  <AbsoluteFill style={{ background: BG }}>
    <Audio src={staticFile("reels-wander-flow.wav")} />
    <Audio src={staticFile("factory/musiclib/life_of_riley.mp3")} volume={0.1} />
    {T.scenes.map((s, i) => {
      const from = Math.round(s.t * WD_FPS);
      const to = i + 1 < T.scenes.length ? Math.round(T.scenes[i + 1].t * WD_FPS) : speechEnd;
      return <Sequence key={s.img} from={from} durationInFrames={to - from}><Beat id={s.img} dur={to - from} /></Sequence>;
    })}
    <Sequence durationInFrames={speechEnd}><Caption words={T.words} hl={HL} karaoke /></Sequence>
    <Sequence from={speechEnd} durationInFrames={END}><EndCard line={["Send this to the friend", "who loses the plot."]} bg={BG} /></Sequence>
  </AbsoluteFill>
);
