// Engine for the illustrated mascot list reels (9:16). Format from a viral @adhdfordummies reel (2026-10-25): one
// illustration per spoken line on a solid background, 2-3 word ALL-CAPS captions with one highlighted word, soft VO,
// emotional turn, then a short FOCO close on real app footage. Brief + script bank: tasks/video-illustrated-list-format-2026-10-25.md,
// tasks/reel-scripts-2026-10-25.md. Each reel is a config (see ../paralysis/ParalysisReel.tsx, ./waiting/Waiting.tsx).
// New reel: vo-lines.json -> `node tts/listreel-vo.mjs <dir>` -> `python tts/listreel-words.py <dir>` -> config -> Root.
import React from "react";
import { AbsoluteFill, Img, Sequence, getStaticFiles, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio, Video } from "@remotion/media";
import { BODY } from "../Composition";

export const LR_FPS = 30;
export const LR_BG = "#0f3346"; // sampled from the Canva-generated scene backgrounds so shifted art blends in
const HL = "#FB923C";
const GAP = 0.3; // seconds of air after each line
const END = 75;

type Word = { w: string; t: number; e: number };
type Cut = { at: number; from: number };
type Cam = { s: number; y: number }; // zoom + focus point (fraction of screen height)
// img: path under public/ without .png (falls back to a mascot state); drawn: a coded scene;
// clip: app footage in a phone, path under public/ without .mp4 (demo-clips/voice, reels/say...)
// fit: from viral-lab/tools/normalize.py, scales about the feet so FOCO is the same size on the same baseline
export type Fit = { scale: number; footX: number; footY: number; dy: number };
export type Art = { img: string; stand: string; dy?: number; fit?: Fit } | { drawn: React.FC } | { clip: string; from: number; rate: number; cut?: Cut; cam?: Cam };
export type Reel = {
  voDir: string; // under public/
  vo: Record<string, number>;
  words: Record<string, Word[]>;
  scenes: [string, Art][];
  highlight: string[];
  endLine: [string, string]; // end card: plain part, orange part. Every reel says something new here.
  bg?: string; // frame + end card background (defaults to LR_BG)
  still?: boolean; // genre look: pictures hard-cut with no pop or zoom (measured on the references)
};

// ParalysisReel's close: AI splits the task, it lands in the calendar, focus with music. Other reels build their own
// close from the FOCO feature that answers their problem (map in tasks/reel-scripts-2026-10-25.md); never reuse this one.
export const CTA_ART: Art[] = [
  { clip: "demo-clips/voice", from: 38.0, rate: 1.5 },
  { clip: "demo-clips/text", from: 18.5, rate: 1 },
  { clip: "demo-clips/voice", from: 67.8, rate: 1, cut: { at: 1.7, from: 79.0 } }, // soundscape picker, then the running timer
];

const len = (r: Reel, k: string) => Math.round((r.vo[k] + GAP) * LR_FPS);
const starts = (r: Reel) => r.scenes.reduce<number[]>((a, [k], i) => [...a, i ? a[i - 1] + len(r, r.scenes[i - 1][0]) : 0], []);
const endAt = (r: Reel) => { const s = starts(r); return s[s.length - 1] + len(r, r.scenes[r.scenes.length - 1][0]); };
export const reelTotal = (r: Reel) => endAt(r) + END;

const clean = (w: string) => w.replace(/[^A-Za-z0-9'.:]/g, "").replace(/\.$/, "").toUpperCase();

// 2-3 word chunks, broken early at commas/periods so a phrase never straddles two cards
const chunks = (ws: Word[]) => {
  const out: Word[][] = [];
  let cur: Word[] = [];
  for (const w of ws) {
    cur.push(w);
    if (cur.length === 3 || /[,.?!]$/.test(w.w)) { out.push(cur); cur = []; }
  }
  if (cur.length) out.push(cur);
  return out;
};

// karaoke: the word being spoken right now gets a box, the eye follows the voice (bob.saner reference)
export const Caption: React.FC<{ words: Word[]; hl: Set<string>; karaoke?: boolean }> = ({ words, hl, karaoke }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / fps;
  const cs = chunks(words);
  const i = Math.max(0, cs.findIndex((c, j) => t < (cs[j + 1]?.[0].t ?? Infinity)));
  const c = cs[i];
  const pop = spring({ frame: f - Math.round(c[0].t * fps), fps, config: { damping: 14, stiffness: 260 } });
  // one line at 70px holds ~20 caps; longer chunks shrink instead of running off the edge
  const chars = c.reduce((n, w) => n + clean(w.w).length + 1, -1);
  const size = chars > 20 ? Math.max(48, Math.round((70 * 20) / chars)) : 70;
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top: 330, textAlign: "center", fontFamily: BODY, fontWeight: 800, fontSize: size, lineHeight: 1.15, color: "#fff", WebkitTextStroke: "3px #0b1d24", paintOrder: "stroke", textShadow: "0 6px 0 #0b1d24", transform: `scale(${0.85 + pop * 0.15})` }}>
      {c.map((w, j) => {
        const word = clean(w.w);
        const now = karaoke && t >= w.t && (j === c.length - 1 || t < c[j + 1].t);
        const box: React.CSSProperties = now ? { background: "#0b1d24", borderRadius: 14, padding: "0 14px", WebkitTextStroke: "0px", textShadow: "none" } : {};
        return <span key={j} style={{ color: hl.has(word) ? HL : "#fff", marginRight: j < c.length - 1 ? size * 0.3 : 0, ...box }}>{word}</span>;
      })}
    </div>
  );
};

// punch: still pictures get a quick 6% zoom-out "hit" on the cut (zoom-in only, so the frame stays covered).
export const Illustration: React.FC<{ img: string; stand: string; dur: number; dy?: number; fit?: Fit; still?: boolean; punch?: boolean }> = ({ img, stand, dur, dy = 0, fit, still, punch }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: f, fps, config: { damping: 12, stiffness: 160 } });
  const zoom = interpolate(f, [0, dur], [1, 1.06]);
  const have = getStaticFiles().some((x) => x.name === `${img}.png`);
  const hit = spring({ frame: f, fps, config: { damping: 18, stiffness: 260 } });
  const move = still ? (punch ? 1 + 0.06 * (1 - hit) : 1) : (0.94 + s * 0.06) * zoom;
  const t = fit
    ? { transformOrigin: `${fit.footX}px ${fit.footY}px`, transform: `translateY(${fit.dy}px) scale(${fit.scale * move})` }
    : { transform: `translateY(${dy}px) scale(${move})` };
  return have ? (
    <Img src={staticFile(`${img}.png`)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", ...t }} />
  ) : (
    <Img src={staticFile(`mascots/${stand}.png`)} style={{ position: "absolute", left: 140, top: 640, width: 800, height: 800, transform: `scale(${(0.8 + s * 0.2) * zoom})` }} />
  );
};

const Phone: React.FC<{ clip: string; from: number; rate: number; cut?: Cut; cam?: Cam }> = ({ clip, from, rate, cut, cam }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: f, fps, config: { damping: 16, stiffness: 120 } });
  const W = 600, H = Math.round(W * 702 / 360);
  return (
    <div style={{ position: "absolute", left: (1080 - W - 28) / 2, top: 560, padding: 14, borderRadius: 72, background: "linear-gradient(150deg,#55555f,#1a1a20 30%,#0c0c10 60%,#3a3a44)", boxShadow: "0 0 140px rgba(124,58,237,.55), 0 50px 100px rgba(0,0,0,.6)", transform: `translateY(${(1 - s) * 260}px) scale(${0.92 + s * 0.08})`, opacity: s }}>
      <div style={{ width: W, height: H, borderRadius: 58, overflow: "hidden", background: "#0b0a14" }}>
        <div style={{ width: "100%", height: "100%", transformOrigin: `50% ${(cam?.y ?? 0.5) * 100}%`, transform: `scale(${cam ? interpolate(f, [0, 20], [1, cam.s], { extrapolateRight: "clamp" }) : 1})` }}>
        {cut && f >= cut.at * fps
          ? <Sequence from={Math.round(cut.at * fps)}><Video src={staticFile(`${clip}.mp4`)} trimBefore={Math.round(cut.from * 30)} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} /></Sequence>
          : <Video src={staticFile(`${clip}.mp4`)} trimBefore={Math.round(from * 30)} playbackRate={rate} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />}
        </div>
      </div>
    </div>
  );
};

export const EndCard: React.FC<{ line: [string, string]; bg: string }> = ({ line, bg }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: f, fps, config: { damping: 13, stiffness: 120 } });
  const b = spring({ frame: f - 12, fps, config: { damping: 16, stiffness: 140 } });
  return (
    <AbsoluteFill style={{ background: `radial-gradient(800px 800px at 50% 42%, rgba(124,58,237,.45), transparent 65%), ${bg}` }}>
      <Img src={staticFile("apps/foco-icon.png")} style={{ position: "absolute", left: 540 - 150, top: 520, width: 300, height: 300, borderRadius: 70, boxShadow: "0 0 120px rgba(124,58,237,.7)", transform: `scale(${s})` }} />
      <div style={{ position: "absolute", left: 60, right: 60, top: 880, textAlign: "center", fontFamily: BODY, fontWeight: 800, fontSize: 150, color: "#fff", opacity: s }}>FOCO</div>
      <div style={{ position: "absolute", left: 80, right: 80, top: 1070, textAlign: "center", fontFamily: BODY, fontWeight: 700, fontSize: 52, color: "#fff", opacity: b }}>{line[0]} <span style={{ color: HL }}>{line[1]}</span></div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1230, display: "flex", justifyContent: "center", gap: 28, opacity: b, transform: `translateY(${(1 - b) * 40}px)` }}>
        <Img src={staticFile("reels/badge-app-store.svg")} style={{ height: 100 }} />
        <Img src={staticFile("reels/badge-google-play.png")} style={{ height: 100 }} />
      </div>
    </AbsoluteFill>
  );
};

export const ListReel: React.FC<{ reel: Reel }> = ({ reel }) => {
  const f = useCurrentFrame();
  const total = reelTotal(reel);
  const vol = interpolate(f, [0, 10, total - 30, total], [0, 0.16, 0.16, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const st = starts(reel);
  const hl = new Set(reel.highlight);
  return (
    <AbsoluteFill style={{ background: reel.bg ?? LR_BG }}>
      <Audio src={staticFile("music/dreamscape.mp3")} volume={vol} />
      {reel.scenes.map(([k, art], i) => (
        <Sequence key={k} from={st[i]} durationInFrames={len(reel, k)}>
          {"img" in art ? <Illustration img={art.img} stand={art.stand} dur={len(reel, k)} dy={art.dy} fit={art.fit} still={reel.still} /> : "drawn" in art ? <art.drawn /> : <Phone clip={art.clip} from={art.from} rate={art.rate} cut={art.cut} cam={art.cam} />}
          <Caption words={reel.words[k]} hl={hl} />
          <Audio src={staticFile(`${reel.voDir}/${k}.wav`)} />
        </Sequence>
      ))}
      <Sequence from={endAt(reel)} durationInFrames={END}><EndCard line={reel.endLine} bg={reel.bg ?? LR_BG} /></Sequence>
    </AbsoluteFill>
  );
};
