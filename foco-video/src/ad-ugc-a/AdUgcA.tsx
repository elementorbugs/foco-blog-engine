// TikTok ad A (Adi, 2026-11-17): one consistent woman (Gemini, ref = the redhead freelancer from FOCO's store screens,
// public/ads/ugA/1-6.png) in a cinematic, lived-in edit: slow push-ins, vignette, film grain, warm grade, lofi, a calm
// 2nd-person voice. FOCO = its real screen recordings in a phone over the blurred photo. TikTok safe zone respected.
// AI person in the ad: label it "AI-generated" in TikTok Ads.
import React from "react";
import { AbsoluteFill, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import { Audio, Video } from "@remotion/media";
import { CAP } from "../Composition";
import TIMING from "./flow-timing.json";

export const AA_FPS = 30;
type Word = { w: string; t: number; e: number };
const T = TIMING as { duration: number; words: Word[]; scenes: { img: string; t: number }[] };
const END = 90, TAIL = 0.3;
const speechEnd = Math.round((T.duration + TAIL) * AA_FPS);
export const AA_TOTAL = speechEnd + END;
const NOISE = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='300' height='300'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/></filter><rect width='100%' height='100%' filter='url(%23n)' opacity='0.55'/></svg>")`;

// film look on top of everything: grain (shifts every frame), vignette, warm grade
const Film: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <>
      <AbsoluteFill style={{ background: "rgba(255,150,70,0.07)", mixBlendMode: "soft-light" }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, transparent 55%, rgba(0,0,0,0.55) 100%)" }} />
      <AbsoluteFill style={{ backgroundImage: NOISE, opacity: 0.09, mixBlendMode: "overlay", backgroundPosition: `${(f * 37) % 300}px ${(f * 53) % 300}px` }} />
    </>
  );
};

const Photo: React.FC<{ n: number; dur: number; dir?: 1 | -1 }> = ({ n, dur, dir = 1 }) => {
  const f = useCurrentFrame();
  const z = interpolate(f, [0, dur], [1.04, 1.12]), x = interpolate(f, [0, dur], [0, 18 * dir]);
  const fade = interpolate(f, [0, 6], [0, 1], { extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ opacity: fade }}>
      <Img src={staticFile(`ads/ugA/${n}.png`)} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${z}) translateX(${x}px)` }} />
    </AbsoluteFill>
  );
};

// FOCO's real screen in a phone, floating over the blurred photo
const AppShot: React.FC<{ bg: number; clip: string; trim: number; rate?: number }> = ({ bg, clip, trim, rate = 1 }) => {
  const f = useCurrentFrame(), k = spring({ frame: f, fps: AA_FPS, config: { damping: 15, stiffness: 140 } });
  const w = 510, h = Math.round(w * 1496 / 768);
  return (
    <AbsoluteFill>
      <Img src={staticFile(`ads/ugA/${bg}.png`)} style={{ width: "100%", height: "100%", objectFit: "cover", filter: "blur(18px) brightness(0.6)", transform: "scale(1.1)" }} />
      <div style={{ position: "absolute", left: (1080 - w) / 2 - 40, top: 250, width: w, height: h, borderRadius: 64, padding: 12, background: "#111", boxShadow: "0 40px 90px rgba(0,0,0,.6)", transform: `translateY(${(1 - k) * 160}px) scale(${0.94 + 0.06 * k})`, opacity: Math.min(1, k * 1.4) }}>
        <div style={{ width: "100%", height: "100%", borderRadius: 52, overflow: "hidden", background: "#000" }}>
          <Video src={staticFile(`calrank/${clip}.mp4`)} trimBefore={Math.round(trim * 30)} playbackRate={rate} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

// small clean captions inside TikTok's safe zone (not the bottom 25%, not the right edge)
const Captions: React.FC = () => {
  const f = useCurrentFrame(), now = f / AA_FPS;
  let a = -1;
  for (let i = 0; i < T.words.length && T.words[i].t <= now; i++) a = i;
  if (a < 0 || now > T.words[T.words.length - 1].e + 0.3) return null;
  const c0 = Math.floor(a / 3) * 3;
  return (
    <div style={{ position: "absolute", left: 70, right: 150, top: 1320, textAlign: "center", fontFamily: CAP, fontWeight: 700, fontSize: 58, color: "#fff", textShadow: "0 2px 14px rgba(0,0,0,.8)" }}>
      {T.words.slice(c0, Math.min(c0 + 3, a + 1)).map((x) => x.w).join(" ")}
    </div>
  );
};

const End: React.FC = () => {
  const f = useCurrentFrame(), k = spring({ frame: f, fps: AA_FPS, config: { damping: 14, stiffness: 130 } });
  return (
    <AbsoluteFill>
      <Img src={staticFile("ads/ugA/6.png")} style={{ width: "100%", height: "100%", objectFit: "cover", filter: "blur(16px) brightness(0.45)", transform: "scale(1.1)" }} />
      <div style={{ position: "absolute", left: 0, right: 80, top: 470, display: "flex", flexDirection: "column", alignItems: "center", gap: 28, opacity: Math.min(1, k * 1.4), transform: `scale(${0.9 + 0.1 * k})` }}>
        <Img src={staticFile("apps/foconew-icon.png")} style={{ width: 230, height: 230, borderRadius: 52, boxShadow: "0 0 70px rgba(124,58,237,.7)" }} />
        <div style={{ fontFamily: CAP, fontWeight: 600, fontSize: 52, color: "#eee" }}>Can't start?</div>
        <div style={{ fontFamily: CAP, fontWeight: 800, fontSize: 80, color: "#fff" }}>Start with FOCO.</div>
        <div style={{ display: "flex", gap: 22, marginTop: 10 }}>
          <Img src={staticFile("badges/app-store.png")} style={{ height: 92 }} />
          <Img src={staticFile("badges/google-play.png")} style={{ height: 92 }} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

// beat -> picture (photo number or app clip), from flow.json cues
const BEATS: Record<string, (dur: number) => React.ReactNode> = {
  p1: (d) => <Photo n={1} dur={d} />,
  p2: (d) => <Photo n={2} dur={d} dir={-1} />,
  p3: (d) => <Photo n={3} dur={d} />,
  p4: (d) => <Photo n={4} dur={d} dir={-1} />,
  aType: () => <AppShot bg={4} clip="type" trim={1.5} />,
  aSplit: () => <AppShot bg={4} clip="split" trim={4.6} rate={1.5} />,
  aFocus: () => <AppShot bg={5} clip="focus" trim={2.0} />,
  p5: (d) => <Photo n={5} dur={d} />,
  aDone: () => <AppShot bg={6} clip="done" trim={3.0} />,
  p6: (d) => <Photo n={6} dur={d} dir={-1} />,
};

export const AdUgcA: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    <Audio src={staticFile("ad-ugc-a-flow.wav")} />
    {process.env.REMOTION_NO_MUSIC ? null : <Audio src={staticFile("factory/musiclib/backbay_lounge.mp3")} volume={0.14} />}
    {T.scenes.filter((s) => s.img !== "end").map((s, i, arr) => {
      const from = Math.round(s.t * AA_FPS), to = i + 1 < arr.length ? Math.round(arr[i + 1].t * AA_FPS) : Math.round(T.scenes.find((x) => x.img === "end")!.t * AA_FPS);
      return <Sequence key={s.img} from={from} durationInFrames={to - from}>{BEATS[s.img](to - from)}</Sequence>;
    })}
    <Sequence from={Math.round(T.scenes.find((x) => x.img === "end")!.t * AA_FPS)}><End /></Sequence>
    <Film />
    <Sequence durationInFrames={Math.round(T.scenes.find((x) => x.img === "end")!.t * AA_FPS)}><Captions /></Sequence>
  </AbsoluteFill>
);
