// 9:16 Shorts cut of "Best ADHD Apps": the hook + the FOCO #1 segment, same voice take (two slices of
// bestapps-flow.wav). Safe zone: text between 14% and 75% height, nothing on the right edge.
import React from "react";
import { AbsoluteFill, Img, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio, Video } from "@remotion/media";
import { CAP, HAND } from "../Composition";
import { FocoRig } from "../foco/FocoRig";
import { GROUND, INK, Phone, Shot, clamp, ease } from "./SanerPreview";
import TIMING from "./flow-timing.json";

export const BAS_FPS = 30;
const FPS = BAS_FPS;
type Word = { w: string; t: number; e: number };
const T = TIMING as { duration: number; words: Word[]; scenes: { img: string; t: number }[] };
const st = (id: string) => T.scenes.find((s) => s.img === id)!.t;
const s2f = (s: number) => Math.round(s * FPS);
const OR = "#e8590c";

// two audio slices: [0, list) and [f-stuck, r2)
const A0 = 0, A1 = st("list"), B0 = st("f-stuck"), B1 = st("r2");
const LEN_A = A1 - A0, LEN_B = B1 - B0;
export const BAS_TOTAL = s2f(LEN_A + LEN_B + 1.2);
// source time -> short frame
const toShort = (t: number) => (t < A1 ? s2f(t - A0) : s2f(LEN_A + t - B0));

const words = T.words.filter((x) => (x.t >= A0 && x.t < A1) || (x.t >= B0 && x.t < B1)).map((x) => ({ ...x, f: toShort(x.t), fe: toShort(x.e) }));
const wf = (id: string, w: string) => {
  const t0 = st(id);
  const hit = T.words.find((x) => x.t >= t0 && x.w.toLowerCase().replace(/[^a-z'-]/g, "") === w);
  return toShort(hit ? hit.t : t0) - toShort(t0);
};

const Captions: React.FC = () => {
  const f = useCurrentFrame();
  let a = -1;
  for (let i = 0; i < words.length && words[i].f <= f; i++) a = i;
  if (a < 0 || f < s2f(LEN_A) || f > words[words.length - 1].fe + 15) return null;
  const c0 = Math.floor(a / 3) * 3;
  const chunk = words.slice(c0, c0 + 3);
  return (
    <div style={{ position: "absolute", left: 60, right: 140, top: 1240, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 14 }}>
      {chunk.map((x, i) => (
        <span key={i} style={{ fontFamily: CAP, fontWeight: 800, fontSize: 64, color: "#fff", WebkitTextStroke: "8px #111", paintOrder: "stroke fill", opacity: c0 + i <= a ? 1 : 0.5 }}>{x.w}</span>
      ))}
    </div>
  );
};

const Hook: React.FC = () => {
  const f = useCurrentFrame();
  const n = (s: string, at: number) => s.slice(0, Math.max(0, Math.floor((f - at) * 1.6)));
  return (
    <AbsoluteFill style={{ background: "#000", padding: "0 80px", justifyContent: "center", gap: 30 }}>
      <div style={{ fontFamily: CAP, fontWeight: 800, fontSize: 88, color: "#fff", lineHeight: 1.05, minHeight: 380 }}>{n("Most ADHD apps help you plan your day.", 3)}</div>
      <div style={{ fontFamily: CAP, fontWeight: 600, fontSize: 64, color: "#d9d9d9", minHeight: 160 }}>{n("And then you still don't start.", 50)}</div>
    </AbsoluteFill>
  );
};
const Ground: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill style={{ background: GROUND }}>{children}</AbsoluteFill>;
const Badge: React.FC = () => (
  <div style={{ position: "absolute", left: 70, top: 262, fontFamily: HAND, fontWeight: 700, fontSize: 64, color: OR }}>#1 ADHD app: FOCO</div>
);
const Big: React.FC<{ src: string; at?: number }> = ({ src, at = 2 }) => <Shot src={`apps/${src}.png`} h={860} x={145} y={380} at={at} />;

const SCENES: [string, React.FC][] = [
  ["f-stuck", () => <Ground><Big src="foconew-1" /><Badge /></Ground>],
  ["f-capture", () => {
    const f = useCurrentFrame();
    const say = wf("f-capture", "say"), snap = wf("f-capture", "snap");
    const src = f < say ? "foconew-2" : f < snap ? "foconew-4" : "foconew-3";
    return <Ground><Big key={src} src={src} at={f < say ? 2 : f < snap ? say : snap} /><Badge /></Ground>;
  }],
  ["f-lands", () => <Ground><Big src="foconew-5" /><Badge /></Ground>],
  ["f-split", () => (
    <Ground>
      <Phone cx={540} cy={800} h={820} ratio={768 / 1496}>
        <Video src={staticFile("calrank/split.mp4")} playbackRate={1.25} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </Phone>
      <Badge />
    </Ground>
  )],
  ["f-focus", () => (
    <Ground>
      <Phone cx={540} cy={800} h={820} ratio={768 / 1496}>
        <Video src={staticFile("calrank/focus.mp4")} trimBefore={60} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </Phone>
      <FocoRig state="focus" size={300} x={830} y={1230} delay={wf("f-focus", "sits") - 6} motion={{ breathe: true }} />
      <Badge />
    </Ground>
  )],
  ["f-done", () => (
    <Ground>
      <Phone cx={540} cy={800} h={820} ratio={768 / 1496}>
        <Video src={staticFile("calrank/done.mp4")} trimBefore={75} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </Phone>
      <FocoRig state="completion" size={280} x={830} y={1230} delay={4} motion={{ cheer: true, bounce: true }} />
      <Badge />
    </Ground>
  )],
  ["f-cta", () => {
    const f = useCurrentFrame();
    const k = interpolate(f, [2, 16], [0, 1], { ...clamp, easing: ease });
    return (
      <Ground>
        <div style={{ position: "absolute", left: 0, right: 0, top: 420, display: "flex", flexDirection: "column", alignItems: "center", gap: 34, opacity: k }}>
          <Img src={staticFile("apps/foconew-icon.png")} style={{ width: 240, height: 240, borderRadius: 56 }} />
          <div style={{ fontFamily: CAP, fontWeight: 800, fontSize: 96, color: INK, letterSpacing: -3 }}>Try FOCO</div>
          <div style={{ display: "flex", gap: 24 }}>
            <Img src={staticFile("badges/app-store.png")} style={{ height: 96 }} />
            <Img src={staticFile("badges/google-play.png")} style={{ height: 96 }} />
          </div>
        </div>
      </Ground>
    );
  }],
];

// fixed CTA inside the safe zone (above 75%), off the right edge
const CTA: React.FC<{ text: string }> = ({ text }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: "absolute", left: 60, right: 140, top: 1400, display: "flex", justifyContent: "center" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 18, padding: "16px 30px", borderRadius: 999, background: OR, fontFamily: CAP, fontWeight: 800, fontSize: text.length > 30 ? 31 : 38, color: "#fff", whiteSpace: "nowrap" }}>
        <Img src={staticFile("apps/foconew-icon.png")} style={{ width: 54, height: 54, borderRadius: 12 }} />
        {text} <span style={{ display: "inline-block", transform: `translateY(${Math.abs(Math.sin(f / 9)) * 6}px)` }}>↓</span>
      </div>
    </div>
  );
};

export const BestAppsShort: React.FC<{ cta?: string }> = ({ cta = "Download FOCO: link in bio" }) => (
  <AbsoluteFill style={{ background: "#000" }}>
    <Sequence from={0} durationInFrames={s2f(LEN_A)}><Hook /></Sequence>
    {SCENES.map(([id, S], i) => {
      const from = toShort(st(id));
      const to = i < SCENES.length - 1 ? toShort(st(SCENES[i + 1][0])) : BAS_TOTAL;
      return <Sequence key={id} from={from} durationInFrames={to - from}><S /></Sequence>;
    })}
    <Captions />
    <CTA text={cta} />
    <Audio src={staticFile("bestapps-flow.wav")} trimBefore={s2f(A0)} trimAfter={s2f(A1)} />
    <Sequence from={s2f(LEN_A)}><Audio src={staticFile("bestapps-flow.wav")} trimBefore={s2f(B0)} trimAfter={s2f(B1)} /></Sequence>
    <Audio src={staticFile("music/dreamscape.mp3")} volume={0.07} />
  </AbsoluteFill>
);
