// A list reel narrated in ONE continuous take (the reference style: no per-line restarts, no stitched gaps).
// Timing comes from the audio: tts/flow-vo.mjs records the narration, tts/flow-words.py writes flow-timing.json with
// every word and the second each scene starts (its cue phrase), so picture cuts land on the spoken words.
import React from "react";
import { AbsoluteFill, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { Caption, EndCard, type Fit, Illustration, LR_BG } from "./ListReel";

type Word = { w: string; t: number; e: number };
export type FlowTiming = { duration: number; words: Word[]; scenes: { img: string; t: number }[] };
export type Flow = { audio: string; timing: FlowTiming; imgDir: string; fit: Record<string, Fit | null>; prefix: string; bg: string; highlight: string[]; endLine: [string, string]; punch?: boolean };

const FPS = 30, END = 75, TAIL = 0.4;
export const flowTotal = (f: Flow) => Math.round((f.timing.duration + TAIL) * FPS) + END;

export const FlowReel: React.FC<{ flow: Flow }> = ({ flow }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const total = flowTotal(flow);
  const speechEnd = Math.round((flow.timing.duration + TAIL) * fps);
  const vol = interpolate(f, [0, 10, total - 30, total], [0, 0.14, 0.14, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const sc = flow.timing.scenes;
  const hl = new Set(flow.highlight);
  return (
    <AbsoluteFill style={{ background: flow.bg }}>
      <Audio src={staticFile("music/dreamscape.mp3")} volume={vol} />
      <Audio src={staticFile(flow.audio)} />
      {sc.map((s, i) => {
        const from = Math.round(s.t * fps);
        const to = i + 1 < sc.length ? Math.round(sc[i + 1].t * fps) : speechEnd;
        const key = `${flow.prefix}${s.img}`;
        return (
          <Sequence key={s.img} from={from} durationInFrames={to - from}>
            <Illustration img={`${flow.imgDir}/${key}`} stand="foco_state_1_presence" dur={to - from} fit={flow.fit[key] ?? undefined} still punch={flow.punch} />
          </Sequence>
        );
      })}
      <Sequence durationInFrames={speechEnd}><Caption words={flow.timing.words} hl={hl} karaoke /></Sequence>
      <Sequence from={speechEnd} durationInFrames={END}><EndCard line={flow.endLine} bg={flow.bg ?? LR_BG} /></Sequence>
    </AbsoluteFill>
  );
};
