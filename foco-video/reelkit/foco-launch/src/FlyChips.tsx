// Numbered chips that shoot out of one point (a phone, a card) and land at their own places, one after another:
// "the big thing breaks into small steps". Positions are fractions of the frame. flyChipFrames gives each landing frame
// (in the component's own clock) so a sound can sit on it.
import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "reelkit/frame";

export const flyChipFrames = (count: number, opts: { delay?: number; per?: number } = {}): number[] =>
  Array.from({ length: count }, (_, i) => (opts.delay ?? 0) + i * (opts.per ?? 12) + 7);

export const FlyChips: React.FC<{ items: { text: string; x: number; y: number }[]; origin: { x: number; y: number }; hero: string; ink: string; surface: string; font: string; delay?: number; per?: number }> = ({ items, origin, hero, ink, surface, font, delay = 0, per = 12 }) => {
  const f = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  return (
    <AbsoluteFill>
      {items.map((it, i) => {
        const at = delay + i * per;
        if (f < at) return null;
        const k = spring({ frame: f - at, fps, config: { damping: 11, stiffness: 170 } });
        const x = interpolate(k, [0, 1], [origin.x, it.x]) * width, y = interpolate(k, [0, 1], [origin.y, it.y]) * height;
        const float = Math.sin((f - at) / 14 + i) * width * 0.004;
        return (
          <div key={it.text} style={{ position: "absolute", left: x, top: y + float, transform: `translate(-50%, -50%) scale(${interpolate(k, [0, 1], [0.2, 1])}) rotate(${(1 - k) * (i % 2 ? 14 : -14)}deg)`, opacity: Math.min(1, k * 1.6), display: "flex", alignItems: "center", gap: width * 0.022, padding: `${width * 0.02}px ${width * 0.036}px ${width * 0.02}px ${width * 0.02}px`, borderRadius: width * 0.05, background: surface, border: `${Math.max(2, width * 0.003)}px solid ${hero}`, boxShadow: `0 0 ${width * 0.05}px ${hero}88, 0 ${width * 0.02}px ${width * 0.04}px rgba(0,0,0,.6)`, color: ink, fontFamily: font, fontWeight: 700, fontSize: width * 0.04, whiteSpace: "nowrap" }}>
            <span style={{ width: width * 0.062, height: width * 0.062, borderRadius: "50%", background: hero, color: ink, display: "flex", alignItems: "center", justifyContent: "center", fontSize: width * 0.036, fontWeight: 800, flex: "0 0 auto" }}>{i + 1}</span>
            {it.text}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
