// UGC edit v2 of the Arcads actor ad (2026-11-24), rebuilt on the moves of Adi's reference
// viral-lab/references/instagram-1548401148-Dcp3yUCoWZc (tier list): a typographic title (bold sans + handwriting) over
// her chest, items floating in above her head one by one, the items flying DOWN into a board when the topic turns,
// a close framing on punchlines with the board gone, full-screen real b-roll, small captions. Real FOCO recordings only.
import React from "react";
import { AbsoluteFill, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, Easing } from "remotion";
import { Audio, Video } from "@remotion/media";
import { BODY, HAND, EMOJI } from "../Composition";
import WORDS from "../../public/ugc/arcads-1124/words.json";

const FPS = 30;
const CUT_A = 30.35, CUT_B = 32.4; // the unverified "streak" line is cut
export const UGC2_TOTAL = Math.round((35.6 - (CUT_B - CUT_A)) * FPS);
const t2f = (s: number) => Math.round((s <= CUT_A ? s : s - (CUT_B - CUT_A)) * FPS);
const useSrc = () => { const n = useCurrentFrame() / FPS; return n <= CUT_A ? n : n + (CUT_B - CUT_A); };
const LILAC = "#A78BFA";
const BOARD_IN = 13.0, BOARD_OUT = CUT_A;
const CLOSE: [number, number][] = [[5.84, 8.6], [11.38, 12.95], [20.62, 21.75], [32.45, 40]];
const BROLL: [number, number] = [8.72, 10.95];
const BOARD_HIDDEN: [number, number][] = [[20.62, 21.75]];

// ---- actor (wide / close framing, jump cut over the removed line) ----
const Actor: React.FC = () => {
  const src = useSrc();
  const close = CLOSE.some(([a, b]) => src >= a && src < b);
  return (
    <AbsoluteFill style={{ transform: `scale(${close ? 1.32 : 1})`, transformOrigin: "50% 30%" }}>
      <Sequence durationInFrames={t2f(CUT_A)}><Video src={staticFile("ugc/arcads-1124/actor.mp4")} style={{ width: "100%", height: "100%" }} /></Sequence>
      <Sequence from={t2f(CUT_A)}><Video src={staticFile("ugc/arcads-1124/actor.mp4")} trimBefore={Math.round(CUT_B * FPS)} style={{ width: "100%", height: "100%" }} /></Sequence>
    </AbsoluteFill>
  );
};

// ---- the opening title, like the reference's "productivity tool tier list" ----
const Title: React.FC<{ big: string; hand: string; top: number }> = ({ big, hand, top }) => {
  const f = useCurrentFrame();
  const n = Math.min(big.length, Math.floor(f / 1.4));
  const h = interpolate(f, [big.length * 1.4, big.length * 1.4 + 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", left: 40, right: 40, top, textAlign: "center", textShadow: "0 4px 18px rgba(0,0,0,.55)" }}>
      <div style={{ fontFamily: BODY, fontWeight: 800, fontSize: 92, lineHeight: 1, color: "#fff", letterSpacing: -2 }}>{big.slice(0, n)}</div>
      <div style={{ fontFamily: HAND, fontWeight: 700, fontSize: 84, lineHeight: 1.1, color: LILAC, opacity: h, transform: `rotate(-3deg) translateY(${(1 - h) * 16}px)` }}>{hand}</div>
    </div>
  );
};

// ---- task chips that float above her head, then drop into the board ----
const CHIPS: { e: string; t: string; x: number; y: number; r: number; at: number }[] = [
  { e: "📧", t: "email the client", x: 70, y: 300, r: -5, at: 0.4 },
  { e: "🧾", t: "send invoice", x: 640, y: 330, r: 4, at: 0.9 },
  { e: "🗂️", t: "update portfolio", x: 40, y: 470, r: 3, at: 1.5 },
  { e: "🦷", t: "call the dentist", x: 650, y: 500, r: -4, at: 2.1 },
  { e: "🧺", t: "laundry", x: 420, y: 250, r: -2, at: 2.7 },
];
const DROP = 13.0;
const Chips: React.FC = () => {
  const src = useSrc();
  const { fps } = useVideoConfig();
  if (src >= DROP + 1.2 || (src >= BROLL[0] && src < BROLL[1])) return null;
  return (
    <>
      {CHIPS.map((c, i) => {
        if (src < c.at) return null;
        const s = spring({ frame: (src - c.at) * fps, fps, config: { damping: 10, stiffness: 190 } });
        const shake = src > 5.84 && src < 8.6 ? Math.sin(src * 40 + i) * 5 : 0; // "task paralysis": the pile trembles
        const bob = Math.sin(src * 2.2 + i * 1.3) * 7;
        const d = interpolate(src, [DROP + i * 0.09, DROP + 0.55 + i * 0.09], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.in(Easing.cubic) });
        const ty = d * (1150 - c.y), tx = d * (400 - c.x);
        return (
          <div key={i} style={{ position: "absolute", left: c.x, top: c.y, transform: `translate(${tx + shake}px, ${ty + bob}px) rotate(${c.r * (1 - d)}deg) scale(${s * (1 - d * 0.45)})`, opacity: 1 - d * 0.9,
            display: "flex", alignItems: "center", gap: 12, padding: "16px 26px", borderRadius: 40, background: "#fff", boxShadow: "0 12px 30px rgba(0,0,0,.28)",
            fontFamily: `${BODY}, ${EMOJI}`, fontWeight: 700, fontSize: 38, color: "#1d1530", whiteSpace: "nowrap" }}>
            <span>{c.e}</span><span>{c.t}</span>
          </div>
        );
      })}
    </>
  );
};

const FocoPop: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: f, fps, config: { damping: 9, stiffness: 170 } });
  return <Img src={staticFile("apps/foco-icon.png")} style={{ position: "absolute", left: 540 - 110, top: 270, width: 220, height: 220, borderRadius: 52, transform: `scale(${s}) rotate(${(1 - s) * -20}deg)`, boxShadow: "0 20px 50px rgba(124,58,237,.6)" }} />;
};

// ---- the board (the reference's tier list) with real FOCO recordings ----
type Seg = { a: number; b: number; clip: string; seek: number; rate: number; y: number };
const SEGS: Seg[] = [
  { a: 13.0, b: 14.45, clip: "snap", seek: 16.0, rate: 0.6, y: 0.27 },
  { a: 14.45, b: 15.15, clip: "type", seek: 3.5, rate: 1.6, y: 0.8 },
  { a: 15.15, b: 15.62, clip: "say", seek: 1.5, rate: 1.6, y: 0.6 },
  { a: 15.62, b: 17.45, clip: "snap", seek: 1.0, rate: 2.4, y: 0.42 },
  { a: 17.45, b: 20.62, clip: "snap", seek: 9.0, rate: 2.4, y: 0.3 },
  { a: 21.75, b: 26.4, clip: "split", seek: 0.5, rate: 1.9, y: 0.38 },
  { a: 26.4, b: CUT_A, clip: "focus", seek: 2.5, rate: 3.4, y: 0.55 },
];
const BX = 40, BY = 1010, BW = 1000, BH = 700, VX = 26, VY = 86, VW = 948, VH = 590;
const CLIP_W = 768, CLIP_H = 1496;
const srcOf = (globalFrame: number) => { const n = globalFrame / FPS; return n <= CUT_A ? n : n + (CUT_B - CUT_A); };
const boardY = (src: number) => {
  const inS = spring({ frame: (src - BOARD_IN) * FPS, fps: FPS, config: { damping: 15, stiffness: 120 } });
  const out = interpolate(src, [BOARD_OUT - 0.25, BOARD_OUT], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (1 - inS + out) * 760;
};
const hidden = (src: number) => BOARD_HIDDEN.some(([a, b]) => src >= a && src < b);
const Board: React.FC = () => {
  const src = useSrc();
  if (src < BOARD_IN || src >= BOARD_OUT || hidden(src)) return null;
  return (
    <div style={{ position: "absolute", left: BX, top: BY, width: BW, height: BH, borderRadius: 34, background: "#1b1030", border: "2px solid rgba(167,139,250,.4)", boxShadow: "0 24px 60px rgba(0,0,0,.45)", transform: `translateY(${boardY(src)}px)` }}>
      <div style={{ position: "absolute", left: 30, top: 20, fontFamily: BODY, fontWeight: 800, fontSize: 38, color: "#fff" }}>FOCO</div>
      <div style={{ position: "absolute", right: 34, top: 14, fontFamily: HAND, fontWeight: 700, fontSize: 46, color: LILAC }}>my day</div>
      <div style={{ position: "absolute", left: VX, top: VY, width: VW, height: VH, borderRadius: 22, background: "#0b0a14" }} />
    </div>
  );
};
const BoardVideo: React.FC<{ seg: Seg }> = ({ seg }) => {
  const src = srcOf(useCurrentFrame() + t2f(seg.a));
  if (hidden(src)) return null;
  const k = VW / CLIP_W, dispH = CLIP_H * k;
  return (
    <div style={{ position: "absolute", left: BX + VX, top: BY + VY, width: VW, height: VH, borderRadius: 22, overflow: "hidden", transform: `translateY(${boardY(src)}px)` }}>
      <Video src={staticFile(`ugc/arcads-1124/clips/${seg.clip}.mp4`)} trimBefore={Math.round(seg.seek * FPS)} playbackRate={seg.rate} muted
        style={{ position: "absolute", left: 0, top: -(dispH * seg.y - VH / 2), width: VW, height: dispH }} />
    </div>
  );
};

// ---- full-screen real b-roll ----
const Broll: React.FC = () => (
  <AbsoluteFill><Video src={staticFile("ugc/arcads-1124/clips/paper.mp4")} trimBefore={8 * FPS} playbackRate={1.6} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} /></AbsoluteFill>
);

// ---- end: typography bookend, like the opening title ----
const End: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: f, fps, config: { damping: 13, stiffness: 140 } });
  const b = spring({ frame: f - 10, fps, config: { damping: 15, stiffness: 140 } });
  return (
    <div style={{ position: "absolute", left: 40, right: 40, top: 1000, textAlign: "center", textShadow: "0 4px 18px rgba(0,0,0,.55)" }}>
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 22, transform: `scale(${s})` }}>
        <Img src={staticFile("apps/foco-icon.png")} style={{ width: 120, height: 120, borderRadius: 30 }} />
        <div style={{ fontFamily: BODY, fontWeight: 800, fontSize: 120, color: "#fff", letterSpacing: -3 }}>FOCO</div>
      </div>
      <div style={{ fontFamily: HAND, fontWeight: 700, fontSize: 72, color: LILAC, opacity: b, transform: "rotate(-2deg)" }}>the ADHD planner that helps you start</div>
      <div style={{ marginTop: 26, display: "flex", justifyContent: "center", gap: 24, opacity: b }}>
        <Img src={staticFile("reels/badge-app-store.svg")} style={{ height: 96 }} />
        <Img src={staticFile("reels/badge-google-play.png")} style={{ height: 96 }} />
      </div>
    </div>
  );
};

// ---- small captions, like the reference ----
type W = { w: string; t: number; e: number };
const words = (WORDS as W[]).filter((w) => w.e <= CUT_A + 0.01 || w.t >= CUT_B - 0.01).map((w) => ({ ...w, w: w.w.replace(/^Foco/, "FOCO").replace(/^-/, "") }));
const chunks: W[][] = [];
for (const w of words) {
  const c = chunks[chunks.length - 1];
  if (!c || c.length >= 4 || /[.,]$/.test(c[c.length - 1].w) || w.t - c[c.length - 1].e > 0.35) chunks.push([w]); else c.push(w);
}
const Captions: React.FC = () => {
  const src = useSrc();
  if (src < 5.3 || src >= 32.45) return null; // the title and the end card carry those parts
  const c = chunks.find((k, i) => src >= k[0].t - 0.05 && src < (chunks[i + 1]?.[0].t ?? 99) - 0.05);
  if (!c) return null;
  const board = src >= BOARD_IN && src < BOARD_OUT && !BOARD_HIDDEN.some(([a, b]) => src >= a && src < b);
  return (
    <div style={{ position: "absolute", left: 80, right: 80, top: board ? 935 : 1180, textAlign: "center", fontFamily: BODY, fontWeight: 700, fontSize: 46, color: "#fff", textShadow: "0 2px 6px rgba(0,0,0,.85)" }}>
      {c.map((w, j) => <span key={j} style={{ marginRight: 12, color: src >= w.t && src < w.e + 0.12 ? LILAC : "#fff" }}>{w.w.replace(/[.,]$/, "")}</span>)}
    </div>
  );
};

const Sfx: React.FC<{ at: number; name: string; vol?: number }> = ({ at, name, vol = 0.45 }) => (
  <Sequence from={t2f(at)} durationInFrames={30}><Audio src={staticFile(`sfx/${name}.wav`)} volume={vol} /></Sequence>
);

export const ArcadsUgc2: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    <Actor />
    <Sequence from={t2f(BROLL[0])} durationInFrames={t2f(BROLL[1]) - t2f(BROLL[0])}><Broll /></Sequence>
    <Sequence durationInFrames={t2f(5.6)}><Title big="ADHD task paralysis" hand="explained in under a minute" top={1060} /></Sequence>
    <Chips />
    <Sequence from={t2f(11.45)} durationInFrames={t2f(13.0) - t2f(11.45)}><FocoPop /></Sequence>
    <Board />
    {SEGS.map((g) => <Sequence key={g.a} from={t2f(g.a)} durationInFrames={t2f(g.b) - t2f(g.a)}><BoardVideo seg={g} /></Sequence>)}
    <Sequence from={t2f(32.45)}><End /></Sequence>
    <Captions />
    {CHIPS.map((c) => <Sfx key={c.t} at={c.at} name="mouse-click" vol={0.35} />)}
    <Sfx at={8.72} name="switch" vol={0.4} />
    <Sfx at={11.45} name="ding" vol={0.4} />
    <Sfx at={13.0} name="whoosh" />
    {[14.45, 15.15, 15.62, 17.45, 21.75, 26.4].map((t) => <Sfx key={t} at={t} name="switch" vol={0.25} />)}
    <Sfx at={32.45} name="whoosh" />
  </AbsoluteFill>
);
