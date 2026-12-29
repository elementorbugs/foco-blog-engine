// FOCO animation reel, Studio order v3l6j1q43cbsur29o8xp: "when people with ADHD stop listening in a conversation".
// Composite method (viral-lab/FOCO-VIDEO-RULES.md): Gemini draws only the scene (public/reels/stoplisten/sNN.png, the
// green friend recurs via a reference image); the OFFICIAL FOCO rig is placed in code, same size, on the rug line.
// Voice: one continuous take, tts/edge-flow.py reels-stoplisten. Script: tasks/orders/foco-anim-stop-listening.md.
import React from "react";
import { AbsoluteFill, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import { FocoRig, type FocoMotion, type FocoState } from "../foco/FocoRig";
import { Caption, EndCard } from "../listreels/ListReel";
import { CAP } from "../Composition";
import TIMING from "./flow-timing.json";

export const SL_FPS = 30;
type Word = { w: string; t: number; e: number };
const T = TIMING as { duration: number; words: Word[]; scenes: { img: string; t: number }[] };
const END = 90, TAIL = 0.4;
const speechEnd = Math.round((T.duration + TAIL) * SL_FPS);
export const SL_TOTAL = speechEnd + END;
const BG = "#3a6b80";

// where FOCO sits in each scene and how it feels (friend scenes: left of the rug; solo: centre)
const LEFT = { x: 360, y: 1545 }, MID = { x: 540, y: 1520 };
const SCENES: Record<string, { pos: { x: number; y: number }; state: FocoState; motion: FocoMotion }> = {
  s01: { pos: MID, state: "alignment", motion: { bounce: true } },
  s02: { pos: LEFT, state: "drift", motion: { breathe: true, blink: true } },
  s03: { pos: LEFT, state: "presence", motion: { breathe: true } },
  s04: { pos: LEFT, state: "drift", motion: { breathe: true, blink: true } },
  s05: { pos: LEFT, state: "drift", motion: { breathe: true, blink: true } },
  s06: { pos: LEFT, state: "focus", motion: { breathe: true, blink: true } },
  s07: { pos: LEFT, state: "presence", motion: { bounce: true } },
  s08: { pos: MID, state: "pause", motion: { breathe: true } },
  s09: { pos: LEFT, state: "focus", motion: { breathe: true, blink: true } },
  s10: { pos: LEFT, state: "alignment", motion: { wave: "right", breathe: true } },
};
const HL = new Set(["FIGURED", "LISTENING", "CARE", "ONE", "DOG", "THREE", "NODDING", "WORST", "LOUDER", "RUDE", "STAY", "SEND"]);

const Scene: React.FC<{ id: string; dur: number }> = ({ id, dur }) => {
  const f = useCurrentFrame();
  const sc = SCENES[id];
  const zoom = interpolate(f, [0, dur], [1.0, 1.05]);
  const hit = spring({ frame: f, fps: SL_FPS, config: { damping: 18, stiffness: 260 } });
  return (
    <AbsoluteFill style={{ transform: `scale(${zoom * (1 + 0.04 * (1 - hit))})`, transformOrigin: `${sc.pos.x}px ${sc.pos.y - 200}px` }}>
      <Img src={staticFile(`reels/stoplisten/${id}.png`)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      <FocoRig state={sc.state} size={780} x={sc.pos.x} y={sc.pos.y} motion={sc.motion} delay={-30} />
      {id === "s09" && (
        <div style={{ position: "absolute", left: 225, top: 770, width: 390, textAlign: "center", fontFamily: CAP, fontWeight: 800, fontSize: 50, lineHeight: 1.1, color: "#14161c" }}>wait, say that again?</div>
      )}
    </AbsoluteFill>
  );
};

export const StopListen: React.FC = () => (
  <AbsoluteFill style={{ background: BG }}>
    <Audio src={staticFile("reels-stoplisten-flow.wav")} />
    <Audio src={staticFile("factory/musiclib/dreamer.mp3")} volume={0.12} />
    {T.scenes.map((s, i) => {
      const from = Math.round(s.t * SL_FPS);
      const to = i + 1 < T.scenes.length ? Math.round(T.scenes[i + 1].t * SL_FPS) : speechEnd;
      return <Sequence key={s.img} from={from} durationInFrames={to - from}><Scene id={s.img} dur={to - from} /></Sequence>;
    })}
    <Sequence durationInFrames={speechEnd}><Caption words={T.words} hl={HL} karaoke /></Sequence>
    <Sequence from={speechEnd} durationInFrames={END}><EndCard line={["Send this to someone", "who needs it."]} bg={BG} /></Sequence>
  </AbsoluteFill>
);
