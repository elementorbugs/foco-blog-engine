// UGC edit v3 of the Arcads actor ad (2026-11-24), in the style of @_radnolan (Adi: "a great editor"; refs ingested in
// viral-lab/references/instagram-34111078514-*): hard cuts about every second between the face and the product FULL SCREEN
// (no phone frame, no panel), one handwritten white aside beside the face, small plain captions, a top/bottom split
// (screen above, face below) for the demo beats, the product's own colours only. Real footage + real FOCO recordings.
import React from "react";
import { AbsoluteFill, Img, Sequence, continueRender, delayRender, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio, Video } from "@remotion/media";
import { HAND } from "../Composition";
import WORDS from "../../public/ugc/arcads-1124/words.json";

const FPS = 30;
const CUT_A = 30.35, CUT_B = 32.4; // the unverified "streak" line is cut
export const UGC3_TOTAL = Math.round((35.6 - (CUT_B - CUT_A)) * FPS);
const t2f = (s: number) => Math.round((s <= CUT_A ? s : s - (CUT_B - CUT_A)) * FPS);
const srcNow = (f: number) => { const n = f / FPS; return n <= CUT_A ? n : n + (CUT_B - CUT_A); };
const CAP_FONT = "TikTok Sans";
const CLIP_W = 768, CLIP_H = 1496;
const tiktokFont = delayRender("tiktok-sans");
new FontFace(CAP_FONT, `url(${staticFile("fonts/TikTokSans-latin.woff2")})`, { weight: "300 900" }).load()
  .then((ff) => { document.fonts.add(ff); continueRender(tiktokFont); })
  .catch(() => continueRender(tiktokFont));

// ---- shot list (source seconds). face = the actor; screen = a FOCO recording full bleed; split = screen top, face bottom
type Shot =
  | { a: number; b: number; k: "face"; zoom?: number }
  | { a: number; b: number; k: "paper" }
  | { a: number; b: number; k: "screen" | "split"; clip: string; seek: number; rate: number; y: number };
const SHOTS: Shot[] = [
  { a: 0, b: 5.75, k: "face" },
  { a: 5.75, b: 8.65, k: "face", zoom: 1.35 },
  { a: 8.65, b: 10.95, k: "paper" },
  { a: 10.95, b: 12.95, k: "face", zoom: 1.2 },
  { a: 12.95, b: 14.45, k: "screen", clip: "snap", seek: 16.0, rate: 0.7, y: 0.42 },
  { a: 14.45, b: 15.15, k: "screen", clip: "type", seek: 3.5, rate: 1.6, y: 0.9 },
  { a: 15.15, b: 15.62, k: "screen", clip: "say", seek: 1.5, rate: 1.6, y: 0.55 },
  { a: 15.62, b: 17.45, k: "screen", clip: "snap", seek: 4.5, rate: 1.6, y: 0.45 },
  { a: 17.45, b: 20.62, k: "split", clip: "snap", seek: 9.0, rate: 2.4, y: 0.3 },
  { a: 20.62, b: 22.1, k: "face", zoom: 1.25 },
  { a: 22.1, b: 26.4, k: "split", clip: "split", seek: 0.5, rate: 1.7, y: 0.38 },
  { a: 26.4, b: 28.0, k: "face" },
  { a: 28.0, b: CUT_A, k: "screen", clip: "focus", seek: 9.0, rate: 2.6, y: 0.45 },
  { a: CUT_B, b: 99, k: "face", zoom: 1.15 },
];

const ActorVideo: React.FC<{ fromSrc: number; style?: React.CSSProperties }> = ({ fromSrc, style }) => (
  <Video src={staticFile("ugc/arcads-1124/actor.mp4")} trimBefore={Math.round(fromSrc * FPS)} muted style={{ width: 1080, height: 1920, ...style }} />
);

const Screen: React.FC<{ clip: string; seek: number; rate: number; y: number; h: number }> = ({ clip, seek, rate, y, h }) => {
  const z = clip === "type" ? 1.95 : 1; // the typing clip opens on a greeting with a personal name: show only the input + keyboard
  const k = (1080 / CLIP_W) * z, dispH = CLIP_H * k;
  const top = Math.min(0, Math.max(h - dispH, -(dispH * y - h / 2)));
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: h, overflow: "hidden", background: "#0b0a14" }}>
      <Video src={staticFile(`ugc/arcads-1124/clips/${clip}.mp4`)} trimBefore={Math.round(seek * FPS)} playbackRate={rate} muted
        style={{ position: "absolute", left: (1080 - 1080 * z) / 2, top, width: 1080 * z, height: dispH }} />
    </div>
  );
};

// "Millions of adults with ADHD": a counter rolls to 1,000,000 on the wall BEHIND her (Adi, 2026-11-24).
// Her cut-out (rembg u2net_human_seg, public/ugc/arcads-1124/cutout/NNNN.png, one per frame) is laid back over the number.
const CUTOUT_FRAMES = 81;
const BehindCounter: React.FC<{ f: number }> = ({ f }) => {
  const p = interpolate(f, [2, 40], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: (t) => 1 - Math.pow(1 - t, 3) });
  const o = interpolate(f, [0, 4, CUTOUT_FRAMES - 8, CUTOUT_FRAMES - 1], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const n = Math.round(p * 1000000).toLocaleString("en-US");
  return (
    <>
      <div style={{ position: "absolute", left: 0, right: 0, top: 262, textAlign: "center", fontFamily: CAP_FONT, fontWeight: 900, fontSize: 170, letterSpacing: -5, color: "#fff", opacity: o * 0.95, textShadow: "0 6px 30px rgba(0,0,0,.25)", fontVariantNumeric: "tabular-nums" }}>{n}</div>
      <Img src={staticFile(`ugc/arcads-1124/cutout/${String(f + 1).padStart(4, "0")}.png`)} style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920 }} />
    </>
  );
};

const ShotView: React.FC<{ s: Shot }> = ({ s }) => {
  const f = useCurrentFrame();
  const drift = interpolate(f, [0, 90], [1, 1.04], { extrapolateRight: "clamp" }); // slow handheld-like push
  if (s.k === "face") {
    return (
      <AbsoluteFill style={{ transform: `scale(${(s.zoom ?? 1) * drift})`, transformOrigin: "50% 32%" }}>
        <ActorVideo fromSrc={s.a} />
        {s.a === 0 && f < CUTOUT_FRAMES && <BehindCounter f={f} />}
      </AbsoluteFill>
    );
  }
  if (s.k === "paper") {
    return <AbsoluteFill style={{ transform: `scale(${drift})` }}><Video src={staticFile("ugc/arcads-1124/clips/paper.mp4")} trimBefore={8 * FPS} playbackRate={1.6} muted style={{ width: 1080, height: 1920, objectFit: "cover" }} /></AbsoluteFill>;
  }
  if (s.k === "screen") return <AbsoluteFill><Screen clip={s.clip} seek={s.seek} rate={s.rate} y={s.y} h={1920} /></AbsoluteFill>;
  // split: screen on top, her face in the bottom half (cropped around the face)
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Screen clip={s.clip} seek={s.seek} rate={s.rate} y={s.y} h={1060} />
      <div style={{ position: "absolute", left: 0, top: 1060, width: 1080, height: 860, overflow: "hidden" }}>
        <div style={{ position: "absolute", left: -140, top: -330, transform: "scale(1.26)", transformOrigin: "0 0" }}>
          <ActorVideo fromSrc={s.a} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---- one handwritten aside, written on beside her head (his "But also, not really") ----
const Scribble: React.FC<{ text: string; x: number; y: number; rot: number; size: number }> = ({ text, x, y, rot, size }) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [0, 14], [0, 100], { extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `rotate(${rot}deg)`, fontFamily: HAND, fontWeight: 700, fontSize: size, lineHeight: 1, color: "#fff",
      textShadow: "0 2px 10px rgba(0,0,0,.45)", clipPath: `inset(0 ${100 - p}% 0 0)`, whiteSpace: "nowrap" }}>{text}</div>
  );
};

// ---- small plain captions ----
type W = { w: string; t: number; e: number };
const words = (WORDS as W[]).filter((w) => w.e <= CUT_A + 0.01 || w.t >= CUT_B - 0.01).map((w) => ({ ...w, w: w.w.replace(/^Foco/, "FOCO").replace(/^-/, "") }));
const chunks: W[][] = [];
for (const w of words) {
  const c = chunks[chunks.length - 1];
  if (!c || c.length >= 3 || /[.,]$/.test(c[c.length - 1].w) || w.t - c[c.length - 1].e > 0.3) chunks.push([w]); else c.push(w);
}
const Captions: React.FC = () => {
  const src = srcNow(useCurrentFrame());
  if (src >= 32.45) return null;
  const c = chunks.find((k, i) => src >= k[0].t - 0.05 && src < (chunks[i + 1]?.[0].t ?? 99) - 0.05);
  if (!c) return null;
  const split = SHOTS.some((s) => s.k === "split" && src >= s.a && src < s.b);
  return (
    <div style={{ position: "absolute", left: 90, right: 150, top: split ? 1075 : 1290, textAlign: "center", fontFamily: CAP_FONT, fontWeight: 700, fontSize: 50, color: "#fff", textShadow: "0 2px 8px rgba(0,0,0,.8)" }}>
      {c.map((w) => w.w).join(" ").replace(/[.,]$/, "")}
    </div>
  );
};

// ---- end: plain, product only ----
const End: React.FC = () => {
  const f = useCurrentFrame();
  const o = interpolate(f, [0, 6], [0, 1], { extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 1080, display: "flex", flexDirection: "column", alignItems: "center", gap: 22, opacity: o }}>
      <Img src={staticFile("apps/foco-icon.png")} style={{ width: 150, height: 150, borderRadius: 34, boxShadow: "0 10px 30px rgba(0,0,0,.35)" }} />
      <div style={{ fontFamily: CAP_FONT, fontWeight: 700, fontSize: 46, color: "#fff", textShadow: "0 2px 8px rgba(0,0,0,.8)" }}>FOCO, the ADHD planner that helps you start</div>
      <div style={{ display: "flex", gap: 22 }}>
        <Img src={staticFile("reels/badge-app-store.svg")} style={{ height: 88 }} />
        <Img src={staticFile("reels/badge-google-play.png")} style={{ height: 88 }} />
      </div>
    </div>
  );
};

const Sfx: React.FC<{ at: number; name: string; vol?: number }> = ({ at, name, vol = 0.3 }) => (
  <Sequence from={t2f(at)} durationInFrames={30}><Audio src={staticFile(`sfx/${name}.wav`)} volume={vol} /></Sequence>
);

export const ArcadsUgc3: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    <Sequence durationInFrames={t2f(CUT_A)}><Audio src={staticFile("ugc/arcads-1124/actor.mp4")} /></Sequence>
    <Sequence from={t2f(CUT_A)}><Audio src={staticFile("ugc/arcads-1124/actor.mp4")} trimBefore={Math.round(CUT_B * FPS)} /></Sequence>
    {SHOTS.map((s) => {
      const from = t2f(s.a), to = Math.min(t2f(s.b), UGC3_TOTAL);
      return <Sequence key={s.a} from={from} durationInFrames={to - from}><ShotView s={s} /></Sequence>;
    })}
    <Sequence from={t2f(4.25)} durationInFrames={t2f(5.75) - t2f(4.25)}><Scribble text="still can't start." x={470} y={520} rot={-6} size={76} /></Sequence>
    <Sequence from={t2f(32.45)}><End /></Sequence>
    <Captions />
    <Sfx at={8.65} name="switch" />
    <Sfx at={12.95} name="mouse-click" />
    <Sfx at={32.45} name="mouse-click" />
  </AbsoluteFill>
);
