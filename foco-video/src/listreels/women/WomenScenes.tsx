// WomenReel close, "one thing today that's just for you": a day of grey chips for everyone else, one glowing chip that's hers.
import React from "react";
import { AbsoluteFill, Img, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { BODY } from "../../Composition";

export const JustForYouScene: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const mine = spring({ frame: f - 18, fps, config: { damping: 11, stiffness: 140 } });
  const rows = [0, 1, 2, 3, 4];
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 150, top: 600, width: 520, padding: 28, borderRadius: 32, background: "rgba(255,255,255,.06)", border: "2px solid rgba(167,139,250,.25)" }}>
        {rows.map((i) => i === 2 ? (
          <div key={i} style={{ height: 96, margin: "14px 0", borderRadius: 22, background: "#FB923C", boxShadow: `0 0 ${60 * mine}px rgba(251,146,60,.8)`, display: "flex", alignItems: "center", paddingLeft: 30, fontFamily: BODY, fontWeight: 800, fontSize: 44, color: "#1b0b02", transform: `scale(${0.6 + mine * 0.4})`, opacity: mine }}>just for me</div>
        ) : (
          <div key={i} style={{ height: 96, margin: "14px 0", borderRadius: 22, background: "#2f4f5f", display: "flex", alignItems: "center", gap: 18, paddingLeft: 30 }}>
            <div style={{ width: 36, height: 36, borderRadius: 18, border: "5px solid #64748b" }} />
            <div style={{ width: 240 - i * 20, height: 20, borderRadius: 10, background: "#64748b" }} />
          </div>
        ))}
      </div>
      <Img src={staticFile("mascots/foco_state_2_alignment.png")} style={{ position: "absolute", left: 520, top: 1040 + Math.sin(f / 9) * 6, width: 520, height: 520 }} />
    </AbsoluteFill>
  );
};
