// UGC edit v4 (Adi 2026-11-24: "add moments from a freelancer's day, show someone trying to work and how it helps; if a screen
// doesn't look good full screen, put it smaller over a frame of a situation"). v3 base + real Pexels b-roll + app insets.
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
// Adi: the CTA joined "like a bug" ("calm sounds, Foco..." ran together). A beat of silence on the focus timer before she speaks again.
const GAP = 0.6;
export const UGC4_TOTAL = Math.round((35.6 - (CUT_B - CUT_A) + GAP) * FPS);
const t2f = (s: number) => Math.round((s <= CUT_A ? s : s - (CUT_B - CUT_A) + GAP) * FPS);
const srcNow = (f: number) => { const n = f / FPS; return n <= CUT_A ? n : n < CUT_A + GAP ? CUT_A : n - GAP + (CUT_B - CUT_A); };
const CAP_FONT = "TikTok Sans";
const CLIP_W = 768, CLIP_H = 1496;
const COZY = "sepia(0.18) saturate(1.08) contrast(0.95) brightness(1.03)";
const Warm: React.FC = () => (<><AbsoluteFill style={{ background: "rgba(255,160,80,0.08)", mixBlendMode: "soft-light" }} /><AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(40,20,5,0.35) 100%)" }} /></>);
const tiktokFont = delayRender("tiktok-sans");
new FontFace(CAP_FONT, `url(${staticFile("fonts/TikTokSans-latin.woff2")})`, { weight: "300 900" }).load()
  .then((ff) => { document.fonts.add(ff); continueRender(tiktokFont); })
  .catch(() => continueRender(tiktokFont));

// ---- shot list (source seconds). face = the actor; screen = a FOCO recording full bleed; split = screen top, face bottom
type Shot =
  | { a: number; b: number; k: "face"; zoom?: number }
  | { a: number; b: number; k: "paper" }
  | { a: number; b: number; k: "broll"; file: string; seek: number }
  | { a: number; b: number; k: "inset"; file: string; bseek: number; clip: string; seek: number; rate: number };
// b-roll = real Pexels portrait footage in public/factory/broll; inset = the real FOCO screen, smaller, over that situation
const SHOTS: Shot[] = [
  { a: 0, b: 5.75, k: "face" },
  { a: 5.75, b: 7.0, k: "face", zoom: 1.35 },
  { a: 7.0, b: 8.65, k: "broll", file: "stuck-desk-6032160", seek: 1 },
  { a: 8.65, b: 10.95, k: "paper" },
  { a: 10.95, b: 12.95, k: "face", zoom: 1.2 },
  { a: 12.95, b: 14.45, k: "broll", file: "overwhelmed-6381035", seek: 1 },
  { a: 14.45, b: 15.15, k: "inset", file: "phone-scroll-8279339", bseek: 1, clip: "type", seek: 3.0, rate: 1.6 },
  { a: 15.15, b: 15.62, k: "inset", file: "phone-scroll-8279339", bseek: 1.7, clip: "say", seek: 1.5, rate: 1.6 },
  { a: 15.62, b: 17.45, k: "inset", file: "phone-scroll-8279339", bseek: 2.2, clip: "snap", seek: 4.5, rate: 1.6 },
  { a: 17.45, b: 20.62, k: "inset", file: "stuck-desk-8136000", bseek: 1, clip: "snap", seek: 9.0, rate: 2.4 },
  { a: 20.62, b: 22.1, k: "broll", file: "work-laptop-7660187", seek: 1 },
  { a: 22.1, b: 26.4, k: "inset", file: "focus-write-6930230", bseek: 1, clip: "split", seek: 0.5, rate: 1.7 },
  { a: 26.4, b: 28.0, k: "face" },
  { a: 28.0, b: CUT_B - 0.001, k: "inset", file: "work-laptop-10374887", bseek: 1, clip: "focus", seek: 9.0, rate: 2.6 },
  { a: CUT_B, b: 99, k: "face", zoom: 1.15 },
];

const ActorVideo: React.FC<{ fromSrc: number; style?: React.CSSProperties }> = ({ fromSrc, style }) => (
  <Video src={staticFile("ugc/arcads-1124/actor.mp4")} trimBefore={Math.round(fromSrc * FPS)} muted style={{ width: 1080, height: 1920, filter: COZY, ...style }} />
);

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
      <Img src={staticFile(`ugc/arcads-1124/cutout/${String(f + 1).padStart(4, "0")}.png`)} style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, filter: COZY }} />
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
        <Warm />
      </AbsoluteFill>
    );
  }
  if (s.k === "paper") {
    return <AbsoluteFill style={{ transform: `scale(${drift})` }}><Video src={staticFile("ugc/arcads-1124/clips/paper.mp4")} trimBefore={8 * FPS} playbackRate={1.6} muted style={{ width: 1080, height: 1920, objectFit: "cover", filter: COZY }} /><Warm /></AbsoluteFill>;
  }
  if (s.k === "broll") {
    return <AbsoluteFill style={{ transform: `scale(${drift})` }}><Broll file={s.file} seek={s.seek} /><Warm /></AbsoluteFill>;
  }
  // inset: the situation full screen, the real FOCO screen smaller on top of it
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ transform: `scale(${drift})` }}><Broll file={s.file} seek={s.bseek} /></AbsoluteFill>
      <Warm />
      <AbsoluteFill style={{ background: "rgba(0,0,0,.18)" }} />
      <Inset clip={s.clip} seek={s.seek} rate={s.rate} />
    </AbsoluteFill>
  );
};

const Broll: React.FC<{ file: string; seek: number }> = ({ file, seek }) => (
  <Video src={staticFile(`factory/broll/${file}.mp4`)} trimBefore={Math.round(seek * FPS)} muted style={{ width: 1080, height: 1920, objectFit: "cover", filter: COZY }} />
);

const IW = 520, IH = Math.round(IW * CLIP_H / CLIP_W), IX = (1080 - IW) / 2, IY = 300;
const Inset: React.FC<{ clip: string; seek: number; rate: number }> = ({ clip, seek, rate }) => {
  const f = useCurrentFrame();
  const lift = interpolate(f, [0, 6], [18, 0], { extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", left: IX, top: IY + lift, width: IW, height: IH, borderRadius: 46, overflow: "hidden", border: "7px solid #111", boxShadow: "0 30px 70px rgba(0,0,0,.45)", background: "#0b0a14" }}>
      <Video src={staticFile(`ugc/arcads-1124/clips/${clip}.mp4`)} trimBefore={Math.round(seek * FPS)} playbackRate={rate} muted style={{ width: IW, height: IH }} />
      {clip === "type" && <div style={{ position: "absolute", left: IW * 0.08, right: IW * 0.08, top: IH * 0.405, height: IH * 0.05, background: "#0d0b16" }} />}
    </div>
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
  const inset = SHOTS.some((s) => s.k === "inset" && src >= s.a && src < s.b);
  return (
    <div style={{ position: "absolute", left: 90, right: 150, top: inset ? IY + IH + 40 : 1290, textAlign: "center", fontFamily: CAP_FONT, fontWeight: 700, fontSize: 50, color: "#fff", textShadow: "0 2px 8px rgba(0,0,0,.8)" }}>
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

export const ArcadsUgc4: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    <Sequence durationInFrames={t2f(CUT_A)}><Audio src={staticFile("ugc/arcads-1124/actor.mp4")} volume={(f) => interpolate(f, [t2f(CUT_A) - 4, t2f(CUT_A)], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} /></Sequence>
    <Sequence from={t2f(CUT_B)}><Audio src={staticFile("ugc/arcads-1124/actor.mp4")} trimBefore={Math.round(CUT_B * FPS)} volume={(f) => interpolate(f, [0, 3], [0, 1], { extrapolateRight: "clamp" })} /></Sequence>
    {/* cozy grade on all the footage (Adi 2026-11-24: "a filter over everything, a cozy vibe"); text stays clean on top */}
    <AbsoluteFill>
      {SHOTS.map((s) => {
        const from = t2f(s.a), to = Math.min(t2f(s.b), UGC4_TOTAL);
        return <Sequence key={s.a} from={from} durationInFrames={to - from}><ShotView s={s} /></Sequence>;
      })}
    </AbsoluteFill>
    <Sequence from={t2f(4.25)} durationInFrames={t2f(5.75) - t2f(4.25)}><Scribble text="still can't start." x={470} y={520} rot={-6} size={76} /></Sequence>
    <Sequence from={t2f(32.45)}><End /></Sequence>
    <Captions />
    <Sfx at={8.65} name="switch" />
    <Sfx at={12.95} name="mouse-click" />
    <Sfx at={32.45} name="mouse-click" />
  </AbsoluteFill>
);
