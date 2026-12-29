// WinsReel close, "for an ADHD brain, starting is the win": confetti rains on the celebrating mascot.
import React from "react";
import { AbsoluteFill, Img, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";

const COLORS = ["#FB923C", "#A78BFA", "#7C3AED", "#fde68a", "#f472b6", "#34d399"];

export const ConfettiScene: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame: f, fps, config: { damping: 9, stiffness: 120 } });
  return (
    <AbsoluteFill style={{ background: "radial-gradient(600px 600px at 50% 62%, rgba(251,146,60,.22), transparent 70%)" }}>
      {Array.from({ length: 46 }, (_, i) => {
        const x = (i * 197) % 1080;
        const speed = 7 + (i % 5) * 2;
        const y = -60 + ((f * speed + i * 83) % 1700) + 480;
        return <div key={i} style={{ position: "absolute", left: x, top: y, width: 18 + (i % 3) * 6, height: 30, borderRadius: 4, background: COLORS[i % COLORS.length], transform: `rotate(${f * (i % 2 ? 9 : -7) + i * 40}deg)`, opacity: 0.9 }} />;
      })}
      <Img src={staticFile("mascots/foco_state_5_completion.png")} style={{ position: "absolute", left: 160, top: 760, width: 760, height: 760, transform: `scale(${0.6 + pop * 0.4})` }} />
    </AbsoluteFill>
  );
};
