// UGC edit of the Arcads actor ad (2026-11-24). Reference: viral-lab/references/instagram-1548401148-Dcp3yUCoWZc
// (talking head + a board in the lower half that fills up + icons popping beside the head + small native captions).
// The actor keeps the frame; a FOCO panel slides over her lower half with REAL app recordings (demo-clips) and a short label.
// The unverified "and a streak that brings you back" (30.35-32.4 s) is cut out with a jump cut.
import React from "react";
import { AbsoluteFill, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio, Video } from "@remotion/media";
import { BODY } from "../Composition";
import WORDS from "../../public/ugc/arcads-1124/words.json";

const FPS = 30;
const CUT_A = 30.35, CUT_B = 32.4; // source seconds removed
const SRC_END = 35.6;
export const UGC_TOTAL = Math.round((SRC_END - (CUT_B - CUT_A)) * FPS);
const t2f = (srcSec: number) => Math.round((srcSec <= CUT_A ? srcSec : srcSec - (CUT_B - CUT_A)) * FPS);

const LILAC = "#A78BFA", PURPLE = "#7C3AED";

// phone segments: [src start, src end, clip, clip seek (s), playbackRate, label]
type Seg = [number, number, string, number, number, string];
const SEGS: Seg[] = [
  [14.45, 15.15, "text", 2.0, 2.0, ""],
  [15.15, 15.62, "invoice", 7.0, 2.0, ""],
  [15.62, 17.45, "scan", 11.0, 2.6, ""],
  [17.45, 20.6, "scan", 20.0, 3.2, "→ a plan for your day"],
  [20.6, 26.4, "scan", 35.5, 2.2, "1 tap → tiny steps"],
  [26.4, CUT_A, "scan", 74.0, 3.6, "focus timer + calm sounds"],
];
const PANEL_IN = 14.3, PANEL_END = CUT_A;

// icons that pop beside her head: [src time, kind, x, y]
const POPS: [number, "foco" | "type" | "say" | "snap", number, number][] = [
  [11.6, "foco", 110, 330],
  [14.56, "type", 800, 300],
  [15.2, "say", 860, 470],
  [15.68, "snap", 760, 620],
];

const Icon: React.FC<{ kind: "type" | "say" | "snap" }> = ({ kind }) => (
  <svg width="86" height="86" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    {kind === "type" && (<><rect x="2" y="6" width="20" height="12" rx="2" /><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M7 14h10" /></>)}
    {kind === "say" && (<><rect x="9" y="2" width="6" height="12" rx="3" /><path d="M5 11a7 7 0 0 0 14 0M12 18v4" /></>)}
    {kind === "snap" && (<><path d="M4 8h3l2-3h6l2 3h3v11H4z" /><circle cx="12" cy="13" r="3.5" /></>)}
  </svg>
);

const Pop: React.FC<{ kind: "foco" | "type" | "say" | "snap"; x: number; y: number }> = ({ kind, x, y }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: f, fps, config: { damping: 11, stiffness: 180 } });
  const bob = Math.sin(f / 14) * 6;
  const box: React.CSSProperties = { position: "absolute", left: x, top: y, width: 160, height: 160, borderRadius: 38, transform: `translateY(${bob}px) scale(${s})`, boxShadow: "0 14px 34px rgba(0,0,0,.35)" };
  return kind === "foco" ? (
    <Img src={staticFile("apps/foco-icon.png")} style={box} />
  ) : (
    <div style={{ ...box, background: PURPLE, display: "flex", alignItems: "center", justifyContent: "center", border: "3px solid rgba(255,255,255,.85)" }}><Icon kind={kind} /></div>
  );
};

const Phone: React.FC<{ clip: string; seek: number; rate: number; zoom?: number; left?: number }> = ({ clip, seek, rate, zoom = 1, left = 70 }) => (
  <div style={{ position: "absolute", left, top: 1010, width: 400, height: 866, borderRadius: 44, overflow: "hidden", border: "5px solid #1d1530", boxShadow: "0 20px 50px rgba(0,0,0,.5)", background: "#0b0a14" }}>
    <Video src={staticFile(`demo-clips/${clip}.mp4`)} trimBefore={Math.round(seek * FPS)} playbackRate={rate} muted style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${zoom})`, transformOrigin: "50% 100%" }} />
  </div>
);

const Label: React.FC<{ text: string }> = ({ text }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: f, fps, config: { damping: 14, stiffness: 170 } });
  return (
    <div style={{ position: "absolute", left: 510, right: 140, top: 1090, fontFamily: BODY, fontWeight: 800, fontSize: 62, lineHeight: 1.1, color: "#fff", opacity: s, transform: `translateX(${(1 - s) * 40}px)` }}>{text}</div>
  );
};

const Panel: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const inS = spring({ frame: f, fps, config: { damping: 16, stiffness: 120 } });
  return (
    <div style={{ position: "absolute", left: 30, right: 30, top: 970, height: 1000, borderRadius: 40, background: "rgba(16,9,34,0.94)", border: "2px solid rgba(167,139,250,.35)", transform: `translateY(${(1 - inS) * 900}px)` }}>
      <div style={{ position: "absolute", left: 0, right: 0, textAlign: "center", top: 8, fontFamily: BODY, fontWeight: 700, fontSize: 30, color: LILAC, letterSpacing: 2 }}>FOCO</div>
    </div>
  );
};

const EndCard: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: f, fps, config: { damping: 14, stiffness: 130 } });
  return (
    <div style={{ position: "absolute", left: 30, right: 30, top: 970, height: 1000, borderRadius: 40, background: "rgba(16,9,34,0.96)", border: "2px solid rgba(167,139,250,.35)", transform: `translateY(${(1 - s) * 900}px)` }}>
      <Img src={staticFile("apps/foco-icon.png")} style={{ position: "absolute", left: 510 - 95, top: 50, width: 190, height: 190, borderRadius: 46 }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 255, textAlign: "center", fontFamily: BODY, fontWeight: 800, fontSize: 84, color: "#fff" }}>FOCO</div>
      <div style={{ position: "absolute", left: 60, right: 60, top: 360, textAlign: "center", fontFamily: BODY, fontWeight: 600, fontSize: 40, color: LILAC }}>the ADHD planner that helps you start</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 440, display: "flex", justifyContent: "center", gap: 26 }}>
        <Img src={staticFile("reels/badge-app-store.svg")} style={{ height: 92 }} />
        <Img src={staticFile("reels/badge-google-play.png")} style={{ height: 92 }} />
      </div>
    </div>
  );
};

// native-style captions: 3-word chunks above the panel, the spoken word in lilac
type W = { w: string; t: number; e: number };
const words = (WORDS as W[]).filter((w) => w.e <= CUT_A + 0.01 || w.t >= CUT_B - 0.01).map((w) => ({ ...w, w: w.w.replace(/^Foco/, "FOCO").replace(/^-/, "") }));
const chunks: W[][] = [];
for (const w of words) {
  const c = chunks[chunks.length - 1];
  if (!c || c.length >= 3 || /[.,]$/.test(c[c.length - 1].w) || w.t - c[c.length - 1].e > 0.35) chunks.push([w]);
  else c.push(w);
}
const Captions: React.FC = () => {
  const f = useCurrentFrame();
  const now = f / FPS;
  const src = now <= CUT_A ? now : now + (CUT_B - CUT_A);
  if (src >= 32.45) return null; // end card speaks for itself
  const c = chunks.find((k, i) => src >= k[0].t - 0.05 && src < (chunks[i + 1]?.[0].t ?? 99) - 0.05);
  if (!c) return null;
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top: 860, textAlign: "center", fontFamily: BODY, fontWeight: 800, fontSize: 58, color: "#fff", textShadow: "0 3px 0 #000, 0 0 12px rgba(0,0,0,.7)" }}>
      {c.map((w, j) => (
        <span key={j} style={{ color: src >= w.t && src < w.e + 0.15 ? LILAC : "#fff", marginRight: 14 }}>{w.w.replace(/[.,]$/, "")}</span>
      ))}
    </div>
  );
};

// punch-in zooms on the actor (src seconds): [start, end, scale]
const ZOOMS: [number, number, number][] = [[4.28, 5.6, 1.18], [7.48, 8.6, 1.12], [11.38, 12.9, 1.15], [CUT_B, 33.6, 1.12]];

const Actor: React.FC = () => {
  const f = useCurrentFrame();
  const now = f / FPS;
  const src = now <= CUT_A ? now : now + (CUT_B - CUT_A);
  const z = ZOOMS.find(([a, b]) => src >= a && src < b);
  const scale = z ? z[2] : 1;
  return (
    <AbsoluteFill style={{ transform: `scale(${scale})`, transformOrigin: "50% 38%" }}>
      <Sequence durationInFrames={t2f(CUT_A)}>
        <Video src={staticFile("ugc/arcads-1124/actor.mp4")} style={{ width: "100%", height: "100%" }} />
      </Sequence>
      <Sequence from={t2f(CUT_A)}>
        <Video src={staticFile("ugc/arcads-1124/actor.mp4")} trimBefore={Math.round(CUT_B * FPS)} style={{ width: "100%", height: "100%" }} />
      </Sequence>
    </AbsoluteFill>
  );
};

const Sfx: React.FC<{ at: number; name: string; vol?: number }> = ({ at, name, vol = 0.5 }) => (
  <Sequence from={t2f(at)} durationInFrames={30}><Audio src={staticFile(`sfx/${name}.wav`)} volume={vol} /></Sequence>
);

export const ArcadsUgc: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    <Actor />
    {POPS.map(([t, kind, x, y]) => (
      <Sequence key={kind} from={t2f(t)} durationInFrames={t2f(kind === "foco" ? 14.3 : PANEL_END) - t2f(t)}><Pop kind={kind} x={x} y={y} /></Sequence>
    ))}
    <Sequence from={t2f(PANEL_IN)} durationInFrames={t2f(PANEL_END) - t2f(PANEL_IN)}><Panel /></Sequence>
    {SEGS.map(([a, b, clip, seek, rate, label]) => (
      <Sequence key={a} from={t2f(a)} durationInFrames={t2f(b) - t2f(a)}>
        <Phone clip={clip} seek={seek} rate={rate} zoom={clip === "text" ? 1.9 : 1} left={label ? 70 : 340} />
        {label && <Label text={label} />}
      </Sequence>
    ))}
    <Sequence from={t2f(32.45)}><EndCard /></Sequence>
    <Captions />
    <Sfx at={11.6} name="ding" vol={0.4} />
    <Sfx at={14.3} name="whoosh" />
    {[14.56, 15.2, 15.68].map((t) => <Sfx key={t} at={t} name="mouse-click" vol={0.45} />)}
    <Sfx at={17.45} name="switch" vol={0.35} />
    <Sfx at={20.6} name="switch" vol={0.35} />
    <Sfx at={26.4} name="switch" vol={0.35} />
    <Sfx at={32.45} name="whoosh" />
  </AbsoluteFill>
);
