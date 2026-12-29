// Style preview v2 for "Best ADHD Apps (2026)", in the Saner.AI YouTube language (Adi, 2026-11-15:
// "must not look AI-designed", reference = Saner.AI's own videos): plain black type-on title cards, real app screens on
// a plain light ground with slow punch-in zooms, hand-drawn arrows + handwritten notes, simple white captions.
// No glow, no gradients, no designed cards. FOCO = real screen recordings (public/calrank/*.mp4).
import React from "react";
import { AbsoluteFill, Easing, Img, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Video } from "@remotion/media";
import { CAP, HAND } from "../Composition";

export const GROUND = "#f4f3f0";
export const INK = "#111";
export const ease = Easing.inOut(Easing.cubic);
export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// black card, text typed on letter by letter (second line starts after the first)
export const TypeCard: React.FC<{ lines: string[] }> = ({ lines }) => {
  const f = useCurrentFrame();
  let t = f - 4;
  return (
    <AbsoluteFill style={{ background: "#000", justifyContent: "center", paddingLeft: 250, gap: 18 }}>
      {lines.map((l, i) => {
        const n = Math.max(0, Math.min(l.length, Math.floor(t * 1.6)));
        t -= l.length / 1.6 + 8;
        return (
          <div key={i} style={{ fontFamily: CAP, fontWeight: i === 0 ? 700 : 600, fontSize: i === 0 ? 92 : 64, color: i === 0 ? "#fff" : "#d9d9d9", letterSpacing: -1 }}>
            {l.slice(0, n)}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// plain phone: thin dark bezel, soft real shadow
export const Phone: React.FC<{ cx: number; cy: number; h: number; ratio: number; children: React.ReactNode }> = ({ cx, cy, h, ratio, children }) => {
  const w = h * ratio;
  return (
    <div style={{ position: "absolute", left: cx - w / 2 - 12, top: cy - h / 2 - 12, padding: 12, borderRadius: 58, background: "#1b1b1d", boxShadow: "0 30px 60px rgba(0,0,0,0.18), 0 6px 14px rgba(0,0,0,0.12)" }}>
      <div style={{ width: w, height: h, borderRadius: 46, overflow: "hidden", background: "#000" }}>{children}</div>
    </div>
  );
};

// hand-drawn arrow (drawn on) + handwritten note
export const Note: React.FC<{ at: number; until?: number; text: string; tx: number; ty: number; to: [number, number]; bend?: number; size?: number }> = ({ at, until = 9999, text, tx, ty, to, bend = -60, size = 64 }) => {
  const f = useCurrentFrame();
  const k = interpolate(f, [at, at + 12], [0, 1], { ...clamp, easing: ease });
  const tk = interpolate(f, [at + 6, at + 14], [0, 1], clamp);
  if (f < at || f > until) return null;
  const [x0, y0] = [tx - 20, ty + size * 0.45];
  const [x1, y1] = to;
  const mx = (x0 + x1) / 2, my = (y0 + y1) / 2 + bend;
  const d = `M ${x0} ${y0} Q ${mx} ${my} ${x1} ${y1}`;
  const ang = Math.atan2(y1 - my, x1 - mx);
  const head = (a: number) => `M ${x1} ${y1} L ${x1 - 26 * Math.cos(ang + a)} ${y1 - 26 * Math.sin(ang + a)}`;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        <path d={d} fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - k} />
        {k > 0.95 && <path d={`${head(0.5)} ${head(-0.5)}`} fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />}
      </svg>
      <div style={{ position: "absolute", left: tx, top: ty, fontFamily: HAND, fontWeight: 700, fontSize: size, lineHeight: 0.95, color: INK, opacity: tk, whiteSpace: "pre" }}>{text}</div>
    </>
  );
};

// simple caption: white, thin dark outline, bottom centre
const Cap: React.FC<{ text: string; from: number; to: number }> = ({ text, from, to }) => {
  const f = useCurrentFrame();
  if (f < from || f > to) return null;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 122, textAlign: "center", fontFamily: CAP, fontWeight: 700, fontSize: 46, color: "#fff", WebkitTextStroke: "5px #111", paintOrder: "stroke fill" }}>{text}</div>
  );
};

// slow punch-in toward a point, like a screen-recording edit
export const Zoom: React.FC<{ keys: [number, number][]; ox: number; oy: number; children: React.ReactNode }> = ({ keys, ox, oy, children }) => {
  const f = useCurrentFrame();
  const s = interpolate(f, keys.map((k) => k[0]), keys.map((k) => k[1]), { ...clamp, easing: ease });
  return <AbsoluteFill style={{ transform: `scale(${s})`, transformOrigin: `${ox}px ${oy}px` }}>{children}</AbsoluteFill>;
};

const PH = 760, PCY = 445; // phone height + centre y, leaves the bottom strip for captions
// competitor = NO images of theirs (Adi, 2026-11-15): name typed on + handwritten notes, like a whiteboard
const AppNotes: React.FC<{ name: string; best: string; notes: string[] }> = ({ name, best, notes }) => {
  const f = useCurrentFrame();
  const n = Math.max(0, Math.min(name.length, Math.floor((f - 2) * 0.7)));
  const u = interpolate(f, [12, 26], [0, 1], { ...clamp, easing: ease });
  const w = name.length * 92;
  return (
    <AbsoluteFill style={{ background: GROUND }}>
      <Zoom keys={[[0, 1], [130, 1.05]]} ox={600} oy={400}>
        <div style={{ position: "absolute", left: 250, top: 190, fontFamily: CAP, fontWeight: 800, fontSize: 170, color: INK, letterSpacing: -4 }}>{name.slice(0, n)}</div>
        <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
          <path d={`M 255 425 C ${255 + w * 0.3} 412, ${255 + w * 0.7} 438, ${255 + w} 418`} fill="none" stroke="#e8590c" strokeWidth={9} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - u} />
        </svg>
        <div style={{ position: "absolute", left: 260, top: 450, fontFamily: HAND, fontWeight: 700, fontSize: 60, color: "#e8590c", opacity: interpolate(f, [22, 30], [0, 1], clamp) }}>best for: {best}</div>
        {notes.map((t, i) => {
          const at = 40 + i * 22;
          const k = interpolate(f, [at, at + 10], [0, 1], { ...clamp, easing: ease });
          return (
            <div key={t} style={{ position: "absolute", left: 300, top: 560 + i * 92, display: "flex", alignItems: "center", gap: 22, fontFamily: HAND, fontWeight: 700, fontSize: 64, color: INK, opacity: k, clipPath: `inset(0 ${(1 - k) * 100}% 0 0)` }}>
              <span>→</span>{t}
            </div>
          );
        })}
      </Zoom>
    </AbsoluteFill>
  );
};
const TiimoScene: React.FC = () => (
  <>
    <AppNotes name="Tiimo" best="seeing your day" notes={["your day as a color-coded timeline", "a countdown on every task", "AI Co-planner turns a brain dump into steps"]} />
    <Cap text="Tiimo shows your day as a timeline" from={10} to={130} />
  </>
);

// split.mp4 at 1.5x: menu (0-1.5s) -> "breaking this into steps" -> steps added (~140f)
const FocoSplit: React.FC = () => (
  <AbsoluteFill style={{ background: GROUND }}>
    <Zoom keys={[[0, 1], [135, 1], [165, 1.22]]} ox={780} oy={760}>
      <Phone cx={760} cy={PCY} h={PH} ratio={768 / 1496}>
        <Video src={staticFile("calrank/split.mp4")} playbackRate={1.5} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </Phone>
      <Note at={4} until={50} text={"one tap"} tx={1080} ty={640} to={[860, 770]} bend={30} />
      <Note at={60} until={130} text={"FOCO is thinking..."} tx={1080} ty={200} to={[960, 160]} bend={-30} size={56} />
      <Note at={150} text={"tiny first steps"} tx={1050} ty={560} to={[960, 760]} bend={-40} />
    </Zoom>
    <Cap text="FOCO breaks it into tiny steps" from={6} to={200} />
  </AbsoluteFill>
);

// the "Let's get this done" screen: FOCO + soundscapes, held as a still with a slow push
const FocoFocus: React.FC = () => (
  <AbsoluteFill style={{ background: GROUND }}>
    <Zoom keys={[[0, 1], [130, 1.1]]} ox={760} oy={480}>
      <Phone cx={760} cy={PCY} h={PH} ratio={768 / 1496}>
        <Img src={staticFile("bestapps/foco-focus-ready.png")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </Phone>
      <Note at={12} text={`FOCO sits
with you`} tx={1080} ty={250} to={[850, 420]} bend={-40} />
      <Note at={50} text={`+ music while
you work`} tx={1080} ty={620} to={[960, 590]} bend={30} size={56} />
    </Zoom>
    <Cap text="and FOCO stays with you while you do it" from={6} to={140} />
  </AbsoluteFill>
);

// non-direct apps: their own store screenshots are fine (Adi, 2026-11-15); shown flat as cards, never inside a phone
export const Rank: React.FC<{ n: number }> = ({ n }) => {
  const f = useCurrentFrame();
  const k = interpolate(f, [0, 14], [0, 1], { ...clamp, easing: ease });
  return (
    <div style={{ position: "absolute", left: 90, top: 60, width: 190, height: 150 }}>
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: CAP, fontWeight: 800, fontSize: 96, color: INK, letterSpacing: -3 }}>#{n}</div>
      <svg width={190} height={150} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        <path d="M 150 22 C 70 0, 6 40, 14 82 C 22 128, 120 150, 172 108 C 200 80, 182 30, 120 18" fill="none" stroke="#e8590c" strokeWidth={7} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - k} />
      </svg>
    </div>
  );
};
export const Shot: React.FC<{ src: string; h: number; x: number; y: number; at: number; rot?: number }> = ({ src, h, x, y, at, rot = 0 }) => {
  const f = useCurrentFrame();
  const k = interpolate(f, [at, at + 12], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  return <Img src={staticFile(src)} style={{ position: "absolute", left: x, top: y + (1 - k) * 40, height: h, borderRadius: 28, opacity: k, transform: `rotate(${rot}deg)`, boxShadow: "0 24px 50px rgba(0,0,0,0.16)" }} />;
};
const InflowScene: React.FC = () => (
  <AbsoluteFill style={{ background: GROUND }}>
    <Zoom keys={[[0, 1], [150, 1.05]]} ox={960} oy={450}>
      <Shot src="apps/inflow-2.png" h={760} x={380} y={110} at={6} rot={-2} />
      <Shot src="apps/inflow-4.png" h={760} x={760} y={110} at={16} rot={2} />
      <div style={{ position: "absolute", left: 1180, top: 120, fontFamily: CAP, fontWeight: 800, fontSize: 110, color: INK, letterSpacing: -3 }}>Inflow</div>
      <div style={{ position: "absolute", left: 1190, top: 260, fontFamily: HAND, fontWeight: 700, fontSize: 50, color: "#e8590c" }}>best for: understanding ADHD</div>
      <Note at={40} text={`5-minute lessons
based on CBT`} tx={1240} ty={400} to={[1080, 330]} bend={-30} size={58} />
      <Note at={75} text={`coping tricks
that fit real life`} tx={1240} ty={620} to={[1110, 560]} bend={30} size={58} />
    </Zoom>
    <Rank n={2} />
    <Cap text="Inflow helps you understand how your brain works" from={8} to={150} />
  </AbsoluteFill>
);

// fixed call to action, whole video: the goal is the download link in the description
export const CTA: React.FC = () => {
  const f = useCurrentFrame();
  const bob = Math.abs(Math.sin(f / 9)) * 6;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 96, background: "#111", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 60px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
        <Img src={staticFile("apps/foco-icon.png")} style={{ width: 60, height: 60, borderRadius: 14 }} />
        <div style={{ fontFamily: CAP, fontWeight: 700, fontSize: 32, color: "#fff" }}>FOCO <span style={{ fontWeight: 500, color: "#bbb" }}>· the ADHD planner that gets you started</span></div>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 16, padding: "12px 28px", borderRadius: 999, background: "#e8590c", fontFamily: CAP, fontWeight: 800, fontSize: 30, color: "#fff" }}>
        Download FOCO: link in the description <span style={{ display: "inline-block", transform: `translateY(${bob}px)` }}>↓</span>
      </div>
    </div>
  );
};

const SC: [React.FC, number][] = [
  [() => <TypeCard lines={["5 apps that actually help with ADHD.", "Ranked."]} />, 90],
  [() => <TypeCard lines={["#1"]} />, 30],
  [() => <><FocoSplit /><Rank n={1} /></>, 200],
  [() => <><FocoFocus /><Rank n={1} /></>, 140],
  [() => <TypeCard lines={["#2"]} />, 30],
  [InflowScene, 160],
];
export const BA_SANER_TOTAL = SC.reduce((a, [, l]) => a + l, 0);
export const BestAppsSanerPreview: React.FC = () => {
  let at = 0;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {SC.map(([S, len], i) => { const from = at; at += len; return <Sequence key={i} from={from} durationInFrames={len}><S /></Sequence>; })}
      <CTA />
    </AbsoluteFill>
  );
};
