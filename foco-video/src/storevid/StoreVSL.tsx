// Narrated explainer built from the App Store screenshots (store-screens/build.js). store-screens/layers.js exports
// every slide as separate full-frame layers (title, phone, person, chips, cards...); here they animate in one by one
// while the voice line plays, so each scene looks exactly like its store screenshot, but alive.
// The sub line is left out: word-by-word narration captions take its place.
import React from "react";
import { AbsoluteFill, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import { BODY } from "../Composition";
import LAYERS from "./layers.json";
import VO from "./vo.json";
import VO_LINES from "./vo-lines.json";

export const SV_FPS = 30;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const pop = (f: number, from: number, damping = 14) => spring({ frame: f - from, fps: SV_FPS, config: { damping } });

type Layer = { src: string; kind: string; z: number; box: number[] };
type Slide = { id: string; bg: string; layers: Layer[] };
const SLIDES = LAYERS as Slide[];
const DUR = VO as Record<string, number>;
const LINES = (VO_LINES as { lines: Record<string, string> }).lines;

// the store layout puts the title at 6% height: scale the stage and push it down into the TikTok safe zone (14%+)
const S = 0.9, OX = (1080 * (1 - S)) / 2, OY = 160;
const CAP_Y = 438; // where the store sub line was
const PAD = 22; // frames after each line before the next scene
const OUT = 9; // exit frames
export const sceneLen = (i: number) => Math.ceil(DUR[`s${i}`] * SV_FPS) + PAD;
const CTA_LEN = Math.ceil(DUR.cta * SV_FPS) + 40;
const starts = SLIDES.map((_, i) => SLIDES.slice(0, i).reduce((a, __, j) => a + sceneLen(j), 0));
export const SV_TOTAL = starts[starts.length - 1] + sceneLen(SLIDES.length - 1) + CTA_LEN;

// one layer: entrance by kind, a slow idle drift, a shared exit
const LayerView: React.FC<{ l: Layer; at: number; len: number; idx: number }> = ({ l, at, len, idx }) => {
  const f = useCurrentFrame();
  const [x, y, w, h] = l.box;
  const origin = `${x + w / 2}px ${y + h / 2}px`;
  const q = pop(f, at, l.kind === "chip" || l.kind === "card" ? 11 : 15);
  const t = f / SV_FPS;
  let transform = "";
  let opacity = Math.min(1, q * 1.4);
  switch (l.kind) {
    case "title":
      transform = `translateY(${(1 - q) * 50}px)`;
      break;
    case "person":
      transform = `translateX(${(1 - q) * -160}px) scale(${1 + 0.025 * Math.sin(t * 0.9)})`;
      break;
    case "phone":
      transform = `translateY(${(1 - q) * 420 + Math.sin(t * 1.3) * 7}px)`;
      opacity = Math.min(1, q * 2);
      break;
    case "chip":
    case "card":
      transform = `translateY(${Math.sin(t * 1.6 + idx) * 6}px) scale(${0.35 + q * 0.65})`;
      break;
    default: // glows and lines fade
      opacity = interpolate(f, [at, at + 16], [0, 1], clamp);
  }
  const out = interpolate(f, [len - OUT, len], [1, 0], clamp);
  return <Img src={staticFile(l.src)} style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transformOrigin: origin, transform, opacity: opacity * out }} />;
};

// a light beam sweeping the scanner brackets (slide "scan")
const Beam: React.FC<{ box: number[]; at: number; len: number }> = ({ box, at, len }) => {
  const f = useCurrentFrame();
  const [x, y, w, h] = box;
  const p = ((f - at) % 50) / 50;
  const by = y + h * 0.12 + h * 0.76 * (p < 0.5 ? p * 2 : 2 - p * 2);
  const o = interpolate(f, [at, at + 10, len - OUT, len], [0, 1, 1, 0], clamp);
  return (
    <div style={{ position: "absolute", left: x + w * 0.1, width: w * 0.8, top: by - 3, height: 6, borderRadius: 3, opacity: o,
      background: "linear-gradient(90deg,transparent,#E9D5FF 20%,#fff 50%,#E9D5FF 80%,transparent)", boxShadow: "0 0 30px 8px rgba(167,139,250,.8)" }} />
  );
};

// narration captions in place of the store sub line: chunks of up to 4 words, the spoken word lit lilac
const Caption: React.FC<{ vo: string; len: number }> = ({ vo, len }) => {
  const f = useCurrentFrame();
  const words = LINES[vo].split(" ");
  const weight = words.map((w) => w.length + 2 + (/[.,?!]$/.test(w) ? 5 : 0));
  const total = weight.reduce((a, b) => a + b, 0);
  const startOf: number[] = [];
  weight.reduce((acc, w) => (startOf.push((acc / total) * DUR[vo] * SV_FPS), acc + w), 0);
  const chunks: number[][] = [[]];
  words.forEach((w, i) => {
    const cur = chunks[chunks.length - 1];
    cur.push(i);
    if ((cur.length === 4 || /[.,?!]$/.test(w)) && i < words.length - 1) chunks.push([]);
  });
  let active = 0;
  while (active + 1 < words.length && f >= startOf[active + 1]) active++;
  const chunk = chunks.find((c) => c.includes(active))!;
  const q = pop(f, startOf[chunk[0]], 15);
  const out = interpolate(f, [len - OUT, len], [1, 0], clamp);
  return (
    <div style={{ position: "absolute", left: 70, right: 70, top: CAP_Y, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "0 16px",
      opacity: Math.min(1, q * 1.5) * out, transform: `translateY(${(1 - q) * 16}px)` }}>
      {chunk.map((i) => (
        <span key={i} style={{ fontFamily: BODY, fontWeight: 700, fontSize: 58, lineHeight: 1.25, letterSpacing: -0.5,
          color: i === active ? "#D8C8FF" : i < active ? "#fff" : "rgba(255,255,255,.55)",
          textShadow: i === active ? "0 0 26px rgba(167,139,250,.9)" : "0 4px 18px rgba(0,0,0,.7)" }}>
          {words[i]}
        </span>
      ))}
    </div>
  );
};

const Scene: React.FC<{ s: Slide; i: number }> = ({ s, i }) => {
  const f = useCurrentFrame();
  const len = sceneLen(i);
  const shown = s.layers.filter((l) => l.kind !== "sub");
  // entrance order: glows + title first, then person, phone, then the pop-outs one by one
  const rank = (k: string) => ({ glow: 0, title: 0, line: 3, person: 1, phone: 2 })[k] ?? 4;
  let pops = 0;
  const at = shown.map((l) => {
    const r = rank(l.kind);
    return r === 0 ? 0 : r === 1 ? 5 : r === 2 ? 9 : r === 3 ? 18 : 22 + 7 * pops++;
  });
  const scan = s.id === "scan" ? shown.find((l) => l.kind === "line") : undefined;
  const bgO = interpolate(f, [0, 8], [i === 0 ? 1 : 0, 1], clamp);
  return (
    <AbsoluteFill>
      <Img src={staticFile(s.bg)} style={{ position: "absolute", width: 1080, height: 1920, opacity: bgO }} />
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transformOrigin: "0 0", transform: `translate(${OX}px,${OY}px) scale(${S})` }}>
        {shown.map((l, k) => (
          <LayerView key={l.src} l={l} at={at[k]} len={len} idx={k} />
        ))}
        {scan ? <Beam box={scan.box} at={24} len={len} /> : null}
      </div>
      <Caption vo={`s${i}`} len={len} />
      <Audio src={staticFile(`storevid/vo/s${i}.wav`)} />
      <Audio src={staticFile("sfx/whoosh.wav")} volume={0.35} />
      {at.map((a, k) => (shown[k].kind === "chip" || shown[k].kind === "card" ? (
        <Sequence key={k} from={a}>
          <Audio src={staticFile("sfx/switch.wav")} volume={0.18} />
        </Sequence>
      ) : null))}
    </AbsoluteFill>
  );
};

const Cta: React.FC = () => {
  const f = useCurrentFrame();
  const a = pop(f, 2);
  const b = pop(f, 16);
  const c = pop(f, 34);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingBottom: 120 }}>
      <Img src={staticFile(SLIDES[0].bg)} style={{ position: "absolute", width: 1080, height: 1920 }} />
      <Img src={staticFile("storevid/foco-icon.png")} style={{ width: 230, height: 230, borderRadius: 52, opacity: a, transform: `scale(${0.6 + a * 0.4})`, boxShadow: "0 0 120px rgba(124,58,237,.7)" }} />
      <div style={{ fontFamily: BODY, fontWeight: 800, fontSize: 96, lineHeight: 1.06, letterSpacing: -2, textAlign: "center", marginTop: 56, opacity: b, transform: `translateY(${(1 - b) * 30}px)` }}>
        Can't start?
        <br />
        <span style={{ background: "linear-gradient(90deg,#E9D5FF,#A78BFA 60%,#C4B5FD)", WebkitBackgroundClip: "text", color: "transparent" }}>Start with FOCO.</span>
      </div>
      <div style={{ display: "flex", gap: 28, marginTop: 70, opacity: c, transform: `translateY(${(1 - c) * 30}px)` }}>
        <Img src={staticFile("badges/app-store.png")} style={{ height: 104 }} />
        <Img src={staticFile("badges/google-play-cropped.png")} style={{ height: 104 }} />
      </div>
      <Audio src={staticFile("storevid/vo/cta.wav")} />
      <Audio src={staticFile("sfx/ding.wav")} volume={0.3} />
    </AbsoluteFill>
  );
};

export const StoreVSL: React.FC = () => {
  const f = useCurrentFrame();
  const music = interpolate(f, [0, 20, SV_TOTAL - 40, SV_TOTAL], [0, 0.16, 0.16, 0], clamp);
  return (
    <AbsoluteFill style={{ background: "#05030a", color: "#fff" }}>
      {SLIDES.map((s, i) => (
        <Sequence key={s.id} from={starts[i]} durationInFrames={sceneLen(i)}>
          <Scene s={s} i={i} />
        </Sequence>
      ))}
      <Sequence from={SV_TOTAL - CTA_LEN}>
        <Cta />
      </Sequence>
      <Audio src={staticFile("music/dreamscape.mp3")} volume={music} />
    </AbsoluteFill>
  );
};
