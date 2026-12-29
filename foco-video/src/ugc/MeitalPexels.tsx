// Meital Pexels test (Adi 2026-11-24: "test your skills with Pexels videos, authenticity is what matters, keep FOCO represented").
// Voiceover vlog: ONE real woman from ONE Pexels shoot (Sam Lion, 14 clips, same home) + the approved pool voice (Sulafat)
// + REAL FOCO recordings of the same task as the story (split.mp4 = "Reply to important emails" -> AI split -> "Open your
// email inbox tab"; voice.mp4 = focus mode + timer for the same task). Native text only: white-box label, plain captions.
import React from "react";
import { AbsoluteFill, Img, Sequence, continueRender, delayRender, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio, Video } from "@remotion/media";
import WORDS from "../../public/ugc/meital-pexels/words.json";

const FPS = 30;
const VO_END = 44.5, END_HOLD = 2.6, END_AT = VO_END - 1.2;
export const MEITAL_PEXELS_TOTAL = Math.round((VO_END + END_HOLD) * FPS);
const t2f = (s: number) => Math.round(s * FPS);
const CAP_FONT = "TikTok Sans";
const tiktokFont = delayRender("tiktok-sans");
new FontFace(CAP_FONT, `url(${staticFile("fonts/TikTokSans-latin.woff2")})`, { weight: "300 900" }).load()
  .then((ff) => { document.fonts.add(ff); continueRender(tiktokFont); })
  .catch(() => continueRender(tiktokFont));

// her = a Sam Lion clip; screen = a FOCO recording full bleed; inset = her clip full + the FOCO screen smaller on top
type Shot =
  | { a: number; b: number; k: "her"; id: string; seek: number; zoom?: number }
  | { a: number; b: number; k: "screen"; clip: string; seek: number; rate: number }
  | { a: number; b: number; k: "inset"; id: string; bseek: number; clip: string; seek: number; rate: number };
const SHOTS: Shot[] = [
  { a: 0, b: 3.0, k: "her", id: "6000238", seek: 1 },                 // hook: chin on hand, staring at the laptop
  { a: 3.0, b: 6.4, k: "her", id: "6000423", seek: 1, zoom: 1.12 },   // "it's not that I'm lazy"
  { a: 6.4, b: 9.7, k: "her", id: "6000757", seek: 2 },               // "the longer I wait, the worse it feels"
  { a: 9.7, b: 13.1, k: "her", id: "6000409", seek: 1 },              // "scared to open it"
  { a: 13.1, b: 16.6, k: "her", id: "6000411", seek: 2 },             // "watch videos"
  { a: 16.6, b: 19.0, k: "her", id: "6000434", seek: 2 },             // "pet the cat"
  { a: 19.0, b: 22.6, k: "inset", id: "6000420", bseek: 1, clip: "split", seek: 0, rate: 0.6 }, // typed "reply to important emails"
  { a: 22.6, b: 31.0, k: "inset", id: "6000420", bseek: 4.5, clip: "split", seek: 2.2, rate: 0.87 }, // tap -> breaking into steps -> "Open your email inbox tab"
  { a: 31.0, b: 33.4, k: "her", id: "6000422", seek: 1, zoom: 1.1 },  // "which, okay, I can do that"
  { a: 33.4, b: 36.1, k: "inset", id: "6000417", bseek: 1, clip: "voice", seek: 104.5, rate: 1.5 }, // focus mode, same task
  { a: 36.1, b: 39.2, k: "inset", id: "6000422", bseek: 4, clip: "voice", seek: 119.5, rate: 1 },    // timer + the character
  { a: 39.2, b: 41.6, k: "her", id: "6000419", seek: 2 },             // "while I got through the emails"
  { a: 41.6, b: 99, k: "her", id: "6000413", seek: 1 },               // CTA, end card on top
];
const CLIPS: Record<string, string> = { split: "ugc/arcads-1124/clips/split.mp4", voice: "demo-clips/voice.mp4" };

const Her: React.FC<{ id: string; seek: number }> = ({ id, seek }) => (
  <Video src={staticFile(`ugc/meital-pexels/sam/${id}.mp4`)} trimBefore={Math.round(seek * FPS)} muted style={{ width: 1080, height: 1920, objectFit: "cover" }} />
);
const Screen: React.FC<{ clip: string; seek: number; rate: number; w: number; h: number }> = ({ clip, seek, rate, w, h }) => (
  <Video src={staticFile(CLIPS[clip])} trimBefore={Math.round(seek * FPS)} playbackRate={rate} muted style={{ width: w, height: h, objectFit: "cover" }} />
);

const IW = 560, IH = 1091, IX = (1080 - IW) / 2, IY = 270; // the FOCO recording's own 768x1496 shape
const ShotView: React.FC<{ s: Shot }> = ({ s }) => {
  const f = useCurrentFrame();
  const drift = interpolate(f, [0, 120], [1, 1.05], { extrapolateRight: "clamp" }); // slow handheld-like push
  if (s.k === "her") return <AbsoluteFill style={{ transform: `scale(${(s.zoom ?? 1) * drift})` }}><Her id={s.id} seek={s.seek} /></AbsoluteFill>;
  if (s.k === "screen") return <AbsoluteFill style={{ background: "#0b0a14" }}><Screen clip={s.clip} seek={s.seek} rate={s.rate} w={1080} h={1920} /></AbsoluteFill>;
  const lift = interpolate(f, [0, 6], [18, 0], { extrapolateRight: "clamp" });
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ transform: `scale(${drift})` }}><Her id={s.id} seek={s.bseek} /></AbsoluteFill>
      <AbsoluteFill style={{ background: "rgba(0,0,0,.22)" }} />
      <div style={{ position: "absolute", left: IX, top: IY + lift, width: IW, height: IH, borderRadius: 46, overflow: "hidden", border: "7px solid #111", boxShadow: "0 30px 70px rgba(0,0,0,.45)", background: "#0b0a14" }}>
        <Screen clip={s.clip} seek={s.seek} rate={s.rate} w={IW} h={IH} />
      </div>
    </AbsoluteFill>
  );
};

// native TikTok label: white box, black text, top of the safe zone, 0-3 s
const Label: React.FC<{ text: string }> = ({ text }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top: 300, display: "flex", justifyContent: "center" }}>
    <div style={{ background: "#fff", color: "#000", fontFamily: CAP_FONT, fontWeight: 600, fontSize: 54, padding: "14px 28px", borderRadius: 14 }}>{text}</div>
  </div>
);

// small plain captions, 3 words max
type W = { w: string; t: number; e: number };
const FIX: Record<string, string> = { topped: "tapped", Foco: "FOCO", "Foco,": "FOCO,", "Foco.": "FOCO." };
const words = (WORDS as W[]).map((w) => ({ ...w, w: FIX[w.w] ?? w.w }));
const chunks: W[][] = [];
for (const w of words) {
  const c = chunks[chunks.length - 1];
  if (!c || c.length >= 3 || /[.,]$/.test(c[c.length - 1].w) || w.t - c[c.length - 1].e > 0.3) chunks.push([w]); else c.push(w);
}
const Captions: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  if (t >= END_AT) return null; // the end card owns the lower half
  const c = chunks.find((k, i) => t >= k[0].t - 0.05 && t < (chunks[i + 1]?.[0].t ?? VO_END) - 0.05);
  if (!c) return null;
  const inset = SHOTS.some((s) => s.k === "inset" && t >= s.a && t < s.b);
  const screen = SHOTS.some((s) => s.k === "screen" && t >= s.a && t < s.b);
  return (
    <div style={{ position: "absolute", left: 90, right: 150, top: inset ? IY + IH + 40 : screen ? 1395 : 1290, textAlign: "center", fontFamily: CAP_FONT, fontWeight: 700, fontSize: 50, color: "#fff", textShadow: "0 2px 8px rgba(0,0,0,.85)" }}>
      {c.map((w) => w.w).join(" ").replace(/[.,]$/, "")}
    </div>
  );
};

const End: React.FC = () => {
  const f = useCurrentFrame();
  const o = interpolate(f, [0, 6], [0, 1], { extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ background: `rgba(0,0,0,${0.35 * o})` }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1070, display: "flex", flexDirection: "column", alignItems: "center", gap: 22, opacity: o }}>
        <Img src={staticFile("apps/foco-icon.png")} style={{ width: 150, height: 150, borderRadius: 34, boxShadow: "0 10px 30px rgba(0,0,0,.35)" }} />
        <div style={{ fontFamily: CAP_FONT, fontWeight: 700, fontSize: 46, color: "#fff", textShadow: "0 2px 8px rgba(0,0,0,.8)" }}>FOCO, the ADHD planner that helps you start</div>
        <div style={{ display: "flex", gap: 22 }}>
          <Img src={staticFile("reels/badge-app-store.svg")} style={{ height: 88 }} />
          <Img src={staticFile("reels/badge-google-play.png")} style={{ height: 88 }} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const MeitalPexels: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    <Audio src={staticFile("ugc/meital-pexels/vo.wav")} />
    {SHOTS.map((s) => {
      const from = t2f(s.a), to = Math.min(t2f(s.b), MEITAL_PEXELS_TOTAL);
      return <Sequence key={s.a} from={from} durationInFrames={to - from}><ShotView s={s} /></Sequence>;
    })}
    <Sequence durationInFrames={t2f(3.0)}><Label text="me avoiding my inbox for a week" /></Sequence>
    <Captions />
    <Sequence from={t2f(END_AT)}><End /></Sequence>
  </AbsoluteFill>
);
