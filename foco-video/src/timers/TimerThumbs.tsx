// High-CTR thumbnails for "5 ADHD Timers, Tested" (1280x720). Full bleed, max 4 big words, one real number from the test.
// E: "1 CLICK vs 8 CLICKS" split (real counts: Pomodor vs Flocus). F: giant countdown ring + stuck FOCO + "ADHD TIMERS TESTED".
import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { DISPLAY } from "../todolists/PaperFrames";

const BG = "radial-gradient(ellipse at 70% 20%, #3b1580 0%, #14072a 55%, #05020b 100%)";
const T: React.FC<{ size: number; color?: string; children: React.ReactNode; style?: React.CSSProperties }> = ({ size, color = "#fff", children, style }) => (
  <div style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: size, lineHeight: 0.92, letterSpacing: "-0.04em", textTransform: "uppercase", color, whiteSpace: "nowrap", WebkitTextStroke: "6px #05020b", paintOrder: "stroke fill", textShadow: "0 10px 0 #05020b, 0 18px 40px rgba(0,0,0,0.7)", ...style }}>{children}</div>
);

const Shot: React.FC<{ src: string; x: number; y: number; w: number; h: number; r: number; pos?: string; ring: string }> = ({ src, x, y, w, h, r, pos = "50% 30%", ring }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: h, borderRadius: 22, overflow: "hidden", transform: `rotate(${r}deg)`, border: `8px solid ${ring}`, boxShadow: `0 24px 60px rgba(0,0,0,0.7), 0 0 60px ${ring}88` }}>
    <Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: pos }} />
  </div>
);

const ThumbE: React.FC = () => (
  <AbsoluteFill style={{ background: BG, overflow: "hidden" }}>
    <Shot src="handson/stills/pomodor.png" x={40} y={150} w={560} h={350} r={-4} pos="60% 25%" ring="#FB923C" />
    <Shot src="handson/stills/flocus.png" x={680} y={150} w={560} h={350} r={4} pos="50% 50%" ring="#A78BFA" />
    <T size={120} color="#FB923C" style={{ position: "absolute", left: 50, top: 470, transform: "rotate(-4deg)" }}>1 click</T>
    <T size={120} color="#A78BFA" style={{ position: "absolute", left: 690, top: 470, transform: "rotate(3deg)" }}>8 clicks</T>
    <div style={{ position: "absolute", left: 560, top: 250, width: 160, height: 160, borderRadius: "50%", background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: DISPLAY, fontWeight: 800, fontSize: 64, color: "#05020b", boxShadow: "0 0 0 8px #05020b, 0 0 60px rgba(255,255,255,0.6)", zIndex: 5 }}>VS</div>
    <T size={88} style={{ position: "absolute", left: 0, right: 0, top: 22, textAlign: "center" }}>ADHD timers</T>
    <div style={{ position: "absolute", right: 30, bottom: 26, padding: "8px 18px", background: "#FB923C", color: "#05020b", fontFamily: DISPLAY, fontWeight: 800, fontSize: 30, transform: "rotate(-3deg)" }}>REAL TEST</div>
  </AbsoluteFill>
);

const ThumbF: React.FC = () => (
  <AbsoluteFill style={{ background: BG, overflow: "hidden" }}>
    <div style={{ position: "absolute", left: 640, top: 40, width: 640, height: 640, borderRadius: "50%", background: "conic-gradient(#FB923C 0 81%, rgba(167,139,250,0.16) 81% 100%)", boxShadow: "0 0 120px rgba(251,146,60,0.45)" }}>
      <div style={{ position: "absolute", inset: 56, borderRadius: "50%", background: "#0c0518", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 150, color: "#fff", letterSpacing: "-0.04em" }}>24:56</div>
      </div>
    </div>
    <Img src={staticFile("mascots/foco_state_6_pause.png")} style={{ position: "absolute", left: 830, top: 380, width: 360, height: 360, objectFit: "contain", filter: "drop-shadow(0 20px 40px rgba(0,0,0,0.7))" }} />
    <T size={150} style={{ position: "absolute", left: 50, top: 60 }}>ADHD</T>
    <T size={150} color="#FB923C" style={{ position: "absolute", left: 50, top: 200 }}>timers</T>
    <div style={{ position: "absolute", left: 56, top: 370, padding: "14px 30px", background: "#7C3AED", transform: "rotate(-3deg)", boxShadow: "0 16px 40px rgba(0,0,0,0.6)" }}>
      <T size={92} style={{ WebkitTextStroke: "0px", textShadow: "none" }}>tested</T>
    </div>
    <div style={{ position: "absolute", left: 60, top: 540, display: "flex", gap: 16 }}>
      {["visualtimer-icon.png", "pomodor-icon.png", "mynoise-icon.png", "flocus-icon.jpg", "foconew-icon.png"].map((i, k) => (
        <div key={i} style={{ width: 96, height: 96, borderRadius: 22, overflow: "hidden", background: k === 1 ? "#fff" : "transparent", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 0 0 4px #05020b, 0 12px 30px rgba(0,0,0,0.6)" }}>
          <Img src={staticFile(`apps/${i}`)} style={{ width: k === 1 ? 76 : 96, height: k === 1 ? 76 : 96, objectFit: "cover" }} />
        </div>
      ))}
    </div>
  </AbsoluteFill>
);

export const TimerThumb: React.FC<{ v: "E" | "F" }> = ({ v }) => (v === "E" ? <ThumbE /> : <ThumbF />);
