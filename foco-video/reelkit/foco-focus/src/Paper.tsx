// A notebook page as the ground: squared (grid) paper with a margin line and a soft shadow at the edges.
// Use it behind real objects (a phone, a card, a photo) when the film should feel hand-made rather than designed.
import React from "react";
import { AbsoluteFill, useVideoConfig } from "reelkit/frame";

export const Paper: React.FC<{ paper: string; line: string; margin?: string; cell?: number }> = ({ paper, line, margin, cell = 0.058 }) => {
  const { width } = useVideoConfig();
  const c = width * cell, w = Math.max(1.5, width * 0.0018);
  return (
    <AbsoluteFill style={{ background: paper }}>
      <AbsoluteFill style={{ backgroundImage: `linear-gradient(${line} ${w}px, transparent ${w}px), linear-gradient(90deg, ${line} ${w}px, transparent ${w}px)`, backgroundSize: `${c}px ${c}px`, backgroundPosition: `${c * 0.4}px ${c * 0.3}px` }} />
      {margin ? <div style={{ position: "absolute", left: width * 0.085, top: 0, bottom: 0, width: Math.max(2, width * 0.003), background: margin, opacity: 0.7 }} /> : null}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, transparent 55%, rgba(60,40,20,.16) 100%)" }} />
    </AbsoluteFill>
  );
};
