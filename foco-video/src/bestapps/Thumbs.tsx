// YouTube thumbnails for "5 Best ADHD Apps (2026), Ranked" - 3 options, same Saner-style language as the video.
import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { CAP, HAND } from "../Composition";
import { FocoRig } from "../foco/FocoRig";
import { Cut } from "../unstuck/UnstuckRank";

const GROUND = "#f4f3f0", INK = "#111", OR = "#e8590c";
const icon = (id: string) => staticFile(`apps/${id}-icon.png`);
const Circle: React.FC<{ w: number; h: number; x: number; y: number; stroke?: number }> = ({ w, h, x, y, stroke = 10 }) => (
  <svg width={w} height={h} style={{ position: "absolute", left: x, top: y, overflow: "visible" }}>
    <path d={`M ${w * 0.8} ${h * 0.12} C ${w * 0.35} 0, 0 ${h * 0.3}, ${w * 0.06} ${h * 0.58} C ${w * 0.12} ${h * 0.9}, ${w * 0.65} ${h}, ${w * 0.92} ${h * 0.7} C ${w * 1.05} ${h * 0.5}, ${w * 0.95} ${h * 0.15}, ${w * 0.6} ${h * 0.1}`} fill="none" stroke={OR} strokeWidth={stroke} strokeLinecap="round" />
  </svg>
);

// A: light ground, headline + icon row, FOCO circled as #1, mascot
const A: React.FC = () => (
  <AbsoluteFill style={{ background: GROUND }}>
    <div style={{ position: "absolute", left: 60, top: 40, fontFamily: CAP, fontWeight: 900, fontSize: 150, lineHeight: 0.92, color: INK, letterSpacing: -6 }}>5 BEST<br />ADHD APPS</div>
    <div style={{ position: "absolute", left: 70, top: 330, fontFamily: HAND, fontWeight: 700, fontSize: 84, color: OR, transform: "rotate(-3deg)" }}>ranked (2026)</div>
    <div style={{ position: "absolute", left: 60, top: 480, display: "flex", gap: 34, alignItems: "flex-end" }}>
      {["foconew", "inflow", "forest", "finch", "habitica"].map((id, i) => (
        <Img key={id} src={icon(id)} style={{ width: i === 0 ? 170 : 120, height: i === 0 ? 170 : 120, borderRadius: i === 0 ? 40 : 28, boxShadow: "0 10px 24px rgba(0,0,0,0.18)" }} />
      ))}
    </div>
    <Circle w={230} h={230} x={30} y={455} />
    <div style={{ position: "absolute", left: 80, top: 650, fontFamily: HAND, fontWeight: 700, fontSize: 52, color: OR }}>#1</div>
    <FocoRig state="alignment" size={560} x={1050} y={700} delay={-60} />
  </AbsoluteFill>
);

// B: black, big claim, FOCO's real "tiny steps" phone, handwritten #1
const B: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    <div style={{ position: "absolute", left: 60, top: 70, fontFamily: CAP, fontWeight: 900, fontSize: 96, lineHeight: 0.98, color: "#fff", letterSpacing: -4 }}>ADHD APPS<br />THAT ACTUALLY<br /><span style={{ color: OR }}>HELP</span></div>
    <div style={{ position: "absolute", left: 66, top: 470, fontFamily: HAND, fontWeight: 700, fontSize: 70, color: "#ddd" }}>5 tested + ranked</div>
    <Cut n="s5-3" h={700} cx={1060} cy={380} pad={20} style={{ transform: "rotate(4deg)" }} />
    <div style={{ position: "absolute", left: 1120, top: 40, fontFamily: CAP, fontWeight: 900, fontSize: 120, color: "#fff" }}>#1</div>
    <Circle w={200} h={170} x={1090} y={30} />
  </AbsoluteFill>
);

// C: light ground, "the #1 ADHD app gets you started" + mascot cheering + 5 icons small
const C: React.FC = () => (
  <AbsoluteFill style={{ background: GROUND }}>
    <div style={{ position: "absolute", left: 60, top: 60, fontFamily: CAP, fontWeight: 900, fontSize: 128, lineHeight: 0.95, color: INK, letterSpacing: -5 }}>THE #1<br />ADHD APP</div>
    <div style={{ position: "absolute", left: 66, top: 330, fontFamily: HAND, fontWeight: 700, fontSize: 80, color: OR, transform: "rotate(-2deg)" }}>gets you started</div>
    <div style={{ position: "absolute", left: 60, top: 520, display: "flex", gap: 22 }}>
      {["foconew", "inflow", "forest", "finch", "habitica"].map((id) => (
        <Img key={id} src={icon(id)} style={{ width: 104, height: 104, borderRadius: 24, boxShadow: "0 8px 18px rgba(0,0,0,0.16)" }} />
      ))}
    </div>
    <FocoRig state="completion" size={600} x={1010} y={700} delay={-60} />
  </AbsoluteFill>
);

export const BestAppsThumb: React.FC<{ v: "A" | "B" | "C" }> = ({ v }) => (v === "A" ? <A /> : v === "B" ? <B /> : <C />);
