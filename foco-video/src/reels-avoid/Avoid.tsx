// FOCO animation reel, Studio order kbgj2oyxyusntpqm9eir ("your idea", Bold outline style):
// "people with ADHD can spend three hours avoiding a task that takes ten minutes". 4 Gemini scenes
// (public/reels/avoid/a-d.png, ref viral-lab/character/sheet-v2a-outline.png); every caption-chip is cued to the word
// that explains it (coherence rule, viral-lab/FOCO-VIDEO-RULES.md). Close = FOCO's real step-splitting recording.
import React from "react";
import { AbsoluteFill, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import { Audio, Video } from "@remotion/media";
import { Caption, EndCard } from "../listreels/ListReel";
import { BODY_STACK } from "../Composition";
import TIMING from "./flow-timing.json";

export const AV_FPS = 30;
type Word = { w: string; t: number; e: number };
const T = TIMING as { duration: number; words: Word[]; scenes: { img: string; t: number }[] };
const END = 90, TAIL = 0.4, BG = "#4a5d73";
const speechEnd = Math.round((T.duration + TAIL) * AV_FPS);
export const AV_TOTAL = speechEnd + END;
const pop = (f: number, at: number) => spring({ frame: f - at, fps: AV_FPS, config: { damping: 12, stiffness: 170 } });
const sceneStart = (id: string) => T.scenes.find((s) => s.img === id)!.t;
// frame (inside scene `id`) where word `w` is spoken, first time at/after the scene start
const cue = (id: string, w: string) => {
  const t0 = sceneStart(id), hit = T.words.find((x) => x.t >= t0 && x.w.toLowerCase().replace(/[^a-z]/g, "") === w);
  return hit ? Math.round((hit.t - t0) * AV_FPS) : 0;
};

type Chip = { at: number; text: string; strike?: boolean; big?: boolean };
const Chips: React.FC<{ chips: Chip[] }> = ({ chips }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: "absolute", left: 70, right: 150, top: 500, display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 18 }}>
      {chips.map((c) => {
        const k = f >= c.at ? pop(f, c.at) : 0;
        return (
          <div key={c.text} style={{ padding: c.big ? "18px 30px" : "12px 24px", borderRadius: 22, background: c.big ? "#e8590c" : "#fff", border: "5px solid #14161c", fontFamily: BODY_STACK, fontWeight: 800, fontSize: c.big ? 60 : 46, color: c.big ? "#fff" : "#14161c", textDecoration: c.strike ? "line-through" : "none", textDecorationThickness: 6, opacity: c.strike ? 0.75 : 1, transform: `scale(${k}) rotate(${(1 - k) * -6}deg)`, transformOrigin: "left center" }}>
            {c.text}
          </div>
        );
      })}
    </div>
  );
};
const FocoPhone: React.FC<{ at: number }> = ({ at }) => {
  const f = useCurrentFrame(), k = f >= at ? pop(f, at) : 0, w = 330, h = Math.round(w * 1496 / 768);
  return (
    <div style={{ position: "absolute", right: 120, top: 560, width: w, height: h, borderRadius: 40, overflow: "hidden", border: "8px solid #14161c", boxShadow: "0 30px 60px rgba(0,0,0,.4)", transform: `translateY(${(1 - k) * 300}px) rotate(${4 - 4 * k}deg)`, opacity: k }}>
      {f >= at && <Sequence from={at} layout="none"><Video src={staticFile("calrank/split.mp4")} playbackRate={1.4} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} /></Sequence>}
    </div>
  );
};

const BEATS: Record<string, { img: string; overlay: () => React.ReactNode }> = {
  a1: { img: "a", overlay: () => <Chips chips={[{ at: cue("a1", "three"), text: "⏳ 3 hours avoiding" }, { at: cue("a1", "ten"), text: "✅ the task: 10 min" }]} /> },
  a2: { img: "a", overlay: () => <Chips chips={[{ at: cue("a2", "cold"), text: "🥶 starting = cold water" }]} /> },
  b1: { img: "b", overlay: () => <Chips chips={[{ at: cue("b1", "plants"), text: "💧 water the plants" }, { at: cue("b1", "bookshelf"), text: "📚 sort the books" }, { at: cue("b1", "phone"), text: "📱 check the phone" }]} /> },
  c1: { img: "c", overlay: () => <Chips chips={[{ at: cue("c1", "eleven"), text: "🕚 11 PM" }, { at: cue("c1", "minutes") , text: "✅ done in 10 min" }]} /> },
  c2: { img: "c", overlay: () => <Chips chips={[{ at: cue("c2", "answer"), text: "Answer the email", strike: true }, { at: cue("c2", "open"), text: "Just open it ✓", big: true }]} /> },
  d1: { img: "d", overlay: () => <FocoPhone at={cue("d1", "foco")} /> },
};

const Beat: React.FC<{ id: string; dur: number }> = ({ id, dur }) => {
  const f = useCurrentFrame(), b = BEATS[id];
  const zoom = interpolate(f, [0, dur], [1, 1.05]);
  const hit = spring({ frame: f, fps: AV_FPS, config: { damping: 18, stiffness: 260 } });
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ transform: `scale(${zoom * (1 + 0.04 * (1 - hit))})` }}>
        <Img src={staticFile(`reels/avoid/${b.img}.png`)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </AbsoluteFill>
      {b.overlay()}
    </AbsoluteFill>
  );
};

const HL = new Set(["ADMIT", "THREE", "TEN", "COLD", "ANYTHING", "ELEVEN", "WILLPOWER", "SMALLER", "OPEN", "FOCO", "TINY"]);
export const Avoid: React.FC = () => (
  <AbsoluteFill style={{ background: BG }}>
    <Audio src={staticFile("reels-avoid-flow.wav")} />
    <Audio src={staticFile("factory/musiclib/inspired.mp3")} volume={0.1} />
    {T.scenes.map((s, i) => {
      const from = Math.round(s.t * AV_FPS);
      const to = i + 1 < T.scenes.length ? Math.round(T.scenes[i + 1].t * AV_FPS) : speechEnd;
      return <Sequence key={s.img} from={from} durationInFrames={to - from}><Beat id={s.img} dur={to - from} /></Sequence>;
    })}
    <Sequence durationInFrames={speechEnd}><Caption words={T.words} hl={HL} karaoke /></Sequence>
    <Sequence from={speechEnd} durationInFrames={END}><EndCard line={["FOCO turns it into", "one tiny step."]} bg={BG} /></Sequence>
  </AbsoluteFill>
);
