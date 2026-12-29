// Scenes 6-9 of ParalysisReel, drawn in code around the mascot states (Canva's image quota ran out after s1-s5).
// Same teal ground and lower-middle staging as the generated art, so the cut doesn't jump.
import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { HAND } from "../Composition";

const useIn = (delay = 0) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: f - delay, fps, config: { damping: 12, stiffness: 160 } });
};

const Mascot: React.FC<{ state: string; x: number; y: number; size: number; flip?: boolean }> = ({ state, x, y, size, flip }) => {
  const f = useCurrentFrame();
  const s = useIn();
  const bob = Math.sin(f / 9) * 6;
  return <Img src={staticFile(`mascots/foco_state_${state}.png`)} style={{ position: "absolute", left: x, top: y + bob, width: size, height: size, transform: `scale(${(0.8 + s * 0.2) * (flip ? -1 : 1)}, ${0.8 + s * 0.2})` }} />;
};

// "A five minute task, sitting on your list for three weeks": a dusty sticky note under cobwebs, mascot peeking.
export const StickyScene: React.FC = () => {
  const s = useIn(4);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 250, top: 690, width: 420, height: 420, background: "linear-gradient(160deg,#fde68a,#facc15)", borderRadius: 10, transform: `rotate(-5deg) scale(${s})`, boxShadow: "0 30px 60px rgba(0,0,0,.35)", filter: "saturate(.7) brightness(.9)" }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 60, background: "rgba(0,0,0,.06)" }} />
        <div style={{ position: "absolute", left: 40, top: 110, fontFamily: HAND, fontWeight: 700, fontSize: 64, color: "#5b4a1a", lineHeight: 1.1 }}>reply to<br />that email<br /><span style={{ fontSize: 46 }}>(5 min)</span></div>
        {/* dust specks */}
        {Array.from({ length: 26 }, (_, i) => <div key={i} style={{ position: "absolute", left: (i * 137) % 400, top: (i * 89) % 400, width: 6 + (i % 3) * 3, height: 6 + (i % 3) * 3, borderRadius: 9, background: "rgba(90,80,60,.35)" }} />)}
      </div>
      {/* cobweb over the top-right corner */}
      <svg style={{ position: "absolute", left: 520, top: 600, opacity: s }} width="260" height="260" viewBox="0 0 260 260" fill="none" stroke="rgba(255,255,255,.55)" strokeWidth="3">
        <path d="M260 0 L60 200 M260 0 L120 240 M260 0 L20 120 M260 0 L200 260 M260 0 L0 40" />
        {[60, 110, 160, 210].map((r) => <path key={r} d={`M${260 - r} ${r * 0.18} C ${260 - r * 0.7} ${r * 0.5}, ${260 - r * 0.45} ${r * 0.75}, ${260 - r * 0.2} ${r}`} />)}
      </svg>
      <Mascot state="6_pause" x={560} y={1060} size={520} />
    </AbsoluteFill>
  );
};

// "...doing all of it at two a.m.": night window with a moon, glowing laptop, papers flying.
export const NightScene: React.FC = () => {
  const f = useCurrentFrame();
  const s = useIn();
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 620, top: 600, width: 300, height: 340, borderRadius: 18, background: "#0c1f28", border: "10px solid #24505e", opacity: s }}>
        <div style={{ position: "absolute", left: 150, top: 60, width: 90, height: 90, borderRadius: 99, boxShadow: "-22px 14px 0 0 #fef3c7", transform: "rotate(-20deg)" }} />
        {[[40, 220], [90, 120], [200, 250]].map(([x, y], i) => <div key={i} style={{ position: "absolute", left: x, top: y, width: 8, height: 8, borderRadius: 9, background: "#fef3c7", opacity: 0.5 + 0.5 * Math.sin(f / 6 + i) }} />)}
      </div>
      {Array.from({ length: 9 }, (_, i) => {
        const t = (f + i * 17) % 90;
        const x = 540 + Math.cos(i * 1.9) * (120 + t * 4);
        const y = 1250 - t * 6 + Math.sin(i) * 40;
        return <div key={i} style={{ position: "absolute", left: x, top: y, width: 110, height: 140, background: "#f1f5f9", borderRadius: 6, opacity: interpolate(t, [0, 10, 70, 90], [0, 1, 1, 0]), transform: `rotate(${(i % 2 ? 1 : -1) * t * 4}deg)`, boxShadow: "0 10px 20px rgba(0,0,0,.25)", backgroundImage: "repeating-linear-gradient(180deg,transparent 0 22px,#cbd5e1 22px 25px)", backgroundPosition: "0 20px" }} />;
      })}
      <Mascot state="3_focus" x={260} y={860} size={560} />
      <div style={{ position: "absolute", left: 320, top: 1470, width: 440, height: 26, borderRadius: 8, background: "#94a3b8" }} />
      <div style={{ position: "absolute", left: 370, top: 1330, width: 340, height: 140, borderRadius: "16px 16px 4px 4px", background: "#334155", border: "8px solid #94a3b8", boxShadow: "0 -20px 80px rgba(167,139,250,.55)" }} />
    </AbsoluteFill>
  );
};

// "You care so much, it freezes you": mascot hugging a heart, both inside a block of ice.
export const IceScene: React.FC = () => {
  const s = useIn(6);
  return (
    <AbsoluteFill>
      <Mascot state="6_pause" x={240} y={780} size={600} />
      <svg style={{ position: "absolute", left: 430, top: 1130 }} width="220" height="200" viewBox="0 0 24 22"><path d="M12 21.6 1.8 11.4A5.6 5.6 0 0 1 12 3.3a5.6 5.6 0 0 1 10.2 8.1Z" fill="#ef4444" stroke="#7f1d1d" strokeWidth=".6" /></svg>
      <div style={{ position: "absolute", left: 200, top: 760, width: 680, height: 700, borderRadius: 40, background: "linear-gradient(150deg,rgba(186,230,253,.45),rgba(125,211,252,.18) 45%,rgba(224,242,254,.4))", border: "6px solid rgba(224,242,254,.75)", boxShadow: "inset 0 0 80px rgba(255,255,255,.35), 0 40px 80px rgba(0,0,0,.3)", opacity: s, transform: `scale(${1.15 - s * 0.15})` }}>
        <div style={{ position: "absolute", left: 50, top: 40, width: 180, height: 24, borderRadius: 20, background: "rgba(255,255,255,.7)", transform: "rotate(-30deg)" }} />
        <div style={{ position: "absolute", left: 60, top: 110, width: 90, height: 18, borderRadius: 20, background: "rgba(255,255,255,.55)", transform: "rotate(-30deg)" }} />
        <div style={{ position: "absolute", right: 60, bottom: 70, width: 140, height: 18, borderRadius: 20, background: "rgba(255,255,255,.45)", transform: "rotate(-30deg)" }} />
      </div>
    </AbsoluteFill>
  );
};

// "It needs a smaller first step": stairs where step one is tiny, mascot hops onto it.
export const StepScene: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const hop = spring({ frame: f - 14, fps, config: { damping: 10, stiffness: 120 } });
  const steps = [40, 110, 200, 310, 440];
  return (
    <AbsoluteFill>
      {steps.map((h, i) => <div key={i} style={{ position: "absolute", left: 300 + i * 140, top: 1500 - h, width: 140, height: h, background: i === 0 ? "#FB923C" : "#2f6577", borderTop: `10px solid ${i === 0 ? "#fdba74" : "#3f8197"}`, boxShadow: i === 0 ? "0 0 70px rgba(251,146,60,.6)" : "none" }} />)}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1500, height: 20, background: "#0f2a33" }} />
      <div style={{ position: "absolute", left: 20 + hop * 130, top: 1080 - Math.sin(hop * Math.PI) * 120 - hop * 30 }}>
        <Img src={staticFile("mascots/foco_state_5_completion.png")} style={{ width: 440, height: 440 }} />
      </div>
    </AbsoluteFill>
  );
};
