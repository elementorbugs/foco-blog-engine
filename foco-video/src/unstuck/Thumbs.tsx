// YouTube thumbnails (1280x720), three ideas each for Test & Compare:
// UnstuckThumb (UnstuckRank): A = "#1 first" joke, B = the frozen freelancer, C = 8 icons with FOCO crowned.
// PlannerThumb (PlannerReview): A = the presenter, B = the 4 stuck points, C = "best ADHD planner 2026" + 8 icons.
import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { BODY_STACK, C } from "../Composition";
import { Cut, Hypno } from "./UnstuckRank";
import { AppIcon, T } from "../versus/Thumb";

const ORDER = ["foco", "goblin", "llamalife", "tiimo", "structured", "sunsama", "motion", "todoist"];
const Bg: React.FC<{ t?: number; tint?: string }> = ({ t = 40, tint }) => (
  <div style={{ position: "absolute", left: -320, top: -180, width: 1920, height: 1080 }}>
    <Hypno t={t} tint={tint} />
  </div>
);
const icon = (id: string) => staticFile(`apps/${id}-icon.png`);

export const UnstuckThumb: React.FC<{ variant: "A" | "B" | "C" }> = ({ variant }) => (
  <AbsoluteFill style={{ background: C.bg, overflow: "hidden" }}>
    <Bg tint={variant === "B" ? "rgba(180,220,255,0.9)" : undefined} />
    {variant === "A" && (
      <>
        <T size={430} color={C.celebrate} style={{ position: "absolute", left: 40, top: 110, textShadow: "0 0 80px rgba(251,146,60,0.7), 0 10px 0 #0a0410" }}>#1</T>
        <AppIcon id="foco" size={300} glow="rgba(124,58,237,0.9)" style={{ left: 600, top: 200, transform: "rotate(5deg)" }} />
        <T size={92} style={{ position: "absolute", left: 50, top: 36 }}>STARTING WITH <span style={{ color: C.celebrate }}>#1</span></T>
        <T size={50} color="#C4B5FD" style={{ position: "absolute", left: 60, top: 590 }}>(you won't make it to the end)</T>
        <div style={{ position: "absolute", right: 40, top: 140, display: "flex", flexDirection: "column", gap: 14, opacity: 0.55 }}>
          {ORDER.slice(1, 5).map((id) => <Img key={id} src={icon(id)} style={{ width: 90, height: 90, borderRadius: 22, filter: "grayscale(0.6)" }} />)}
        </div>
      </>
    )}
    {variant === "B" && (
      <>
        <div style={{ position: "absolute", inset: 0, filter: "grayscale(0.85) brightness(0.95)", WebkitMaskImage: "radial-gradient(ellipse 30% 62% at 33% 60%, black 70%, transparent 100%)" }}>
          <Cut n="s0-4" h={800} cx={420} cy={420} pad={90} />
        </div>
        <svg width={1280} height={720} style={{ position: "absolute", inset: 0 }}>
          {[[420, 360, 120, 60], [420, 360, 700, 100], [420, 360, 200, 700], [420, 360, 640, 660], [420, 360, 40, 380]].map(([x1, y1, x2, y2], k) => (
            <path key={k} d={`M${x1},${y1} L${(x1 + x2) / 2 + 22 * Math.sin(k * 3)},${(y1 + y2) / 2 + 18 * Math.cos(k * 2)} L${x2},${y2}`} stroke="#e6f7ff" strokeWidth={5} fill="none" opacity={0.85} />
          ))}
        </svg>
        <div style={{ position: "absolute", inset: 0, boxShadow: "inset 0 0 160px rgba(190,230,255,0.55)" }} />
        <T size={150} color="#d8f1ff" style={{ position: "absolute", right: 50, top: 150, textShadow: "0 0 50px rgba(160,220,255,0.8), 0 8px 0 #0a0410" }}>FROZEN?</T>
        <T size={64} style={{ position: "absolute", right: 56, top: 330, textAlign: "right" }}>THIS APP<br />UNFREEZES YOU</T>
        <AppIcon id="foco" size={150} glow="rgba(124,58,237,0.9)" style={{ right: 70, top: 510 }} />
      </>
    )}
    {variant === "C" && (
      <>
        <T size={84} style={{ position: "absolute", left: 0, right: 0, top: 34, textAlign: "center" }}>ADHD APPS THAT</T>
        <T size={84} color={C.celebrate} style={{ position: "absolute", left: 0, right: 0, top: 128, textAlign: "center" }}>ACTUALLY WORK</T>
        <div style={{ position: "absolute", left: 0, right: 0, top: 290, display: "flex", justifyContent: "center", alignItems: "center", gap: 22 }}>
          {ORDER.map((id, k) => (
            <div key={id} style={{ position: "relative", display: "flex", flexDirection: "column", alignItems: "center" }}>
              {k === 0 && <div style={{ position: "absolute", top: -78, fontSize: 70, fontFamily: BODY_STACK }}>👑</div>}
              <Img src={icon(id)} style={{ width: k === 0 ? 210 : 112, height: k === 0 ? 210 : 112, borderRadius: k === 0 ? 50 : 26, boxShadow: k === 0 ? "0 0 80px rgba(124,58,237,0.9)" : "none", opacity: k === 0 ? 1 : 0.75 }} />
              <T size={k === 0 ? 60 : 36} color={k === 0 ? C.celebrate : "#C4B5FD"} style={{ marginTop: 10 }}>#{k + 1}</T>
            </div>
          ))}
        </div>
      </>
    )}
  </AbsoluteFill>
);

const STUCK: [string, string[]][] = [["Can't see my day", ["structured", "tiimo"]], ["Can't start", ["foco", "goblin"]], ["Drift mid-task", ["llamalife"]], ["Plan too much", ["todoist", "sunsama", "motion"]]];
export const PlannerThumb: React.FC<{ variant: "A" | "B" | "C" }> = ({ variant }) => (
  <AbsoluteFill style={{ background: C.bg, overflow: "hidden" }}>
    <Bg />
    {variant === "A" && (
      <>
        <div style={{ position: "absolute", right: 0, top: 0, width: 520, height: 720, WebkitMaskImage: "linear-gradient(90deg, transparent 0%, black 25%)" }}>
          <Img src={staticFile("planners-avatar/fiona-still.png")} style={{ width: 520, height: 927, objectFit: "cover", marginTop: -60 }} />
        </div>
        <T size={100} style={{ position: "absolute", left: 50, top: 60 }}>WHERE DO</T>
        <T size={100} style={{ position: "absolute", left: 50, top: 165 }}>YOU GET</T>
        <T size={130} color={C.celebrate} style={{ position: "absolute", left: 50, top: 270 }}>STUCK?</T>
        <div style={{ position: "absolute", left: 56, top: 470, display: "grid", gridTemplateColumns: "repeat(4, 110px)", gap: 16 }}>
          {ORDER.map((id) => <Img key={id} src={icon(id)} style={{ width: 110, height: 110, borderRadius: 26 }} />)}
        </div>
      </>
    )}
    {variant === "B" && (
      <>
        <T size={76} style={{ position: "absolute", left: 0, right: 0, top: 28, textAlign: "center" }}>8 ADHD PLANNERS, SORTED BY</T>
        <T size={76} color={C.celebrate} style={{ position: "absolute", left: 0, right: 0, top: 112, textAlign: "center" }}>WHERE YOU GET STUCK</T>
        <div style={{ position: "absolute", left: 50, right: 50, top: 240, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 22 }}>
          {STUCK.map(([label, apps], k) => (
            <div key={label} style={{ padding: "20px 26px", borderRadius: 28, background: "rgba(10,4,16,0.88)", border: `3px solid ${k === 1 ? C.celebrate : "rgba(167,139,250,0.45)"}`, display: "flex", flexDirection: "column", gap: 14 }}>
              <T size={46} color={k === 1 ? C.celebrate : "#fff"}>{label}</T>
              <div style={{ display: "flex", gap: 12 }}>{apps.map((id) => <Img key={id} src={icon(id)} style={{ width: 84, height: 84, borderRadius: 20 }} />)}</div>
            </div>
          ))}
        </div>
      </>
    )}
    {variant === "C" && (
      <>
        <T size={110} style={{ position: "absolute", left: 0, right: 0, top: 50, textAlign: "center" }}>BEST ADHD PLANNER</T>
        <T size={150} color={C.celebrate} style={{ position: "absolute", left: 0, right: 0, top: 170, textAlign: "center" }}>2026</T>
        <div style={{ position: "absolute", left: 0, right: 0, top: 420, display: "flex", justifyContent: "center", gap: 18 }}>
          {ORDER.map((id, k) => <Img key={id} src={icon(id)} style={{ width: 128, height: 128, borderRadius: 30, transform: `rotate(${(k - 3.5) * 2}deg) translateY(${Math.abs(k - 3.5) * 10}px)`, boxShadow: "0 20px 40px rgba(0,0,0,0.5)" }} />)}
        </div>
      </>
    )}
  </AbsoluteFill>
);
