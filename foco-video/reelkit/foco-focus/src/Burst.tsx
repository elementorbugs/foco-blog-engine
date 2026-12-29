// A one-shot burst of small dots and dashes thrown out from a point, slowing and fading: a win, a confirmation.
// Lay it behind the object that "caused" it. Seeded, so every render is the same. Also draws an optional pulsing ring.
import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "reelkit/frame";

export const Burst: React.FC<{ origin: { x: number; y: number }; colors: string[]; count?: number; delay?: number; frames?: number; reach?: number; ring?: string }> = ({ origin, colors, count = 46, delay = 0, frames = 40, reach = 0.6, ring }) => {
  const f = useCurrentFrame() - delay;
  const { width, height } = useVideoConfig();
  if (f < 0) return null;
  const rnd = (i: number, k: number) => { const x = Math.sin(i * 91.7 + k * 47.3) * 43758.5453; return x - Math.floor(x); };
  const t = interpolate(f, [0, frames], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const out = 1 - Math.pow(1 - t, 3);
  return (
    <AbsoluteFill>
      {ring ? <div style={{ position: "absolute", left: origin.x * width, top: origin.y * height, width: width * (0.3 + out * 1.1), height: width * (0.3 + out * 1.1), transform: "translate(-50%, -50%)", borderRadius: "50%", border: `${width * 0.006}px solid ${ring}`, opacity: (1 - t) * 0.8 }} /> : null}
      {Array.from({ length: count }, (_, i) => {
        const a = rnd(i, 1) * Math.PI * 2, d = (0.25 + rnd(i, 2) * 0.75) * reach * width * out;
        const s = width * (0.008 + rnd(i, 3) * 0.014), dash = i % 3 === 0;
        return <div key={i} style={{ position: "absolute", left: origin.x * width + Math.cos(a) * d, top: origin.y * height + Math.sin(a) * d + out * out * width * 0.12, width: dash ? s * 2.4 : s, height: s, borderRadius: s, background: colors[i % colors.length], transform: `rotate(${a * 57.3 + f * 6}deg)`, opacity: interpolate(t, [0, 0.6, 1], [1, 1, 0]) }} />;
      })}
    </AbsoluteFill>
  );
};
