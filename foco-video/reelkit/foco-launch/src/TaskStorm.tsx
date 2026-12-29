// Task chips that fly in from every side, stack into a messy pile and start to shake: the feeling of too many
// things to do. Use it for an "overwhelm" beat before the product appears. Everything is driven by props.
import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "reelkit/frame";

export const TaskStorm: React.FC<{ items: string[]; hero: string; ink: string; surface: string; font: string; per?: number; shakeFrom?: number }> = ({ items, hero, ink, surface, font, per = 3, shakeFrom = 24 }) => {
  const f = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  // a fixed, seeded layout: positions spiral around the middle so chips overlap like a pile
  const rnd = (i: number, k: number) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
  const shake = interpolate(f, [shakeFrom, shakeFrom + 14], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill>
      {items.map((t, i) => {
        const k = spring({ frame: f - i * per, fps, config: { damping: 13, stiffness: 150 } });
        const tx = 0.3 + rnd(i, 1) * 0.4, ty = 0.24 + (i / Math.max(1, items.length - 1)) * 0.42 + (rnd(i, 2) - 0.5) * 0.05;
        const side = i % 4, fromX = side === 0 ? -0.7 : side === 1 ? 1.2 : tx, fromY = side === 2 ? -0.2 : side === 3 ? 1.2 : ty;
        const x = interpolate(k, [0, 1], [fromX, tx]) * width + Math.sin(f * 1.9 + i * 2.1) * 7 * shake;
        const y = interpolate(k, [0, 1], [fromY, ty]) * height + Math.cos(f * 2.3 + i * 1.3) * 6 * shake;
        const rot = (rnd(i, 3) - 0.5) * 16 * k + Math.sin(f * 1.4 + i) * 2.5 * shake;
        return (
          <div key={t} style={{ position: "absolute", left: x, top: y, transform: `translate(-50%, -50%) rotate(${rot}deg) scale(${0.6 + 0.4 * k})`, opacity: Math.min(1, k * 2), padding: `${width * 0.022}px ${width * 0.04}px`, borderRadius: width * 0.04, background: surface, border: `${Math.max(2, width * 0.003)}px solid ${hero}`, boxShadow: `0 ${width * 0.02}px ${width * 0.05}px rgba(0,0,0,.55)`, color: ink, fontFamily: font, fontWeight: 700, fontSize: width * 0.05, whiteSpace: "nowrap", display: "flex", alignItems: "center", gap: width * 0.022 }}>
            <span style={{ width: width * 0.034, height: width * 0.034, borderRadius: "50%", border: `${Math.max(2, width * 0.004)}px solid ${hero}`, flex: "0 0 auto" }} />
            {t}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
