// Two store badges that fly in from the sides, one after the other, each landing with an overshoot, a ring of sparks
// and a light sweeping across it. Use on an end card: pass the official badge images. at[0], at[1] are the frames each
// one starts; storeBadgeLandings gives the frames they land (for a sound). y is the row's centre, as a fraction.
import React from "react";
import { Img, interpolate, spring, useCurrentFrame, useVideoConfig } from "reelkit/frame";

export const storeBadgeLandings = (at: [number, number]): [number, number] => [at[0] + 9, at[1] + 9];

export const StoreBadges: React.FC<{ badges: [{ src: string; aspect: number }, { src: string; aspect: number }]; at: [number, number]; y?: number; height?: number; spark: string }> = ({ badges, at, y = 0.62, height = 0.062, spark }) => {
  const f = useCurrentFrame();
  const { width: W, height: H, fps } = useVideoConfig();
  const h = H * height, gap = W * 0.03, ws = badges.map((b) => h * b.aspect), total = ws[0] + ws[1] + gap;
  const xs = [W / 2 - total / 2, W / 2 - total / 2 + ws[0] + gap];
  return (
    <>
      {badges.map((b, i) => {
        const t = f - at[i];
        if (t < 0) return null;
        const k = spring({ frame: t, fps, config: { damping: 10, stiffness: 150 } });
        const from = i === 0 ? -W * 0.7 : W * 0.7;
        const sheen = interpolate(t, [10, 26], [-60, 160], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        const ring = interpolate(t, [8, 26], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        return (
          <div key={i} style={{ position: "absolute", left: xs[i] + interpolate(k, [0, 1], [from, 0]), top: H * y - h / 2, width: ws[i], height: h, transform: `rotate(${interpolate(k, [0, 1], [i === 0 ? -22 : 22, i === 0 ? -2 : 2])}deg) scale(${interpolate(k, [0, 1], [0.7, 1])})` }}>
            {t >= 8 && ring < 1 ? Array.from({ length: 10 }, (_, j) => {
              const a = (j / 10) * Math.PI * 2 + i, d = (0.55 + ring * 0.75) * ws[i] * 0.6;
              return <div key={j} style={{ position: "absolute", left: ws[i] / 2 + Math.cos(a) * d, top: h / 2 + Math.sin(a) * d * 0.55, width: h * 0.16, height: h * 0.07, borderRadius: h, background: spark, opacity: 1 - ring, transform: `rotate(${a * 57.3}deg)` }} />;
            }) : null}
            <div style={{ position: "absolute", inset: 0, borderRadius: h * 0.17, overflow: "hidden", boxShadow: `0 ${h * 0.12}px ${h * 0.4}px rgba(30,15,60,.35)` }}>
              <Img src={b.src} style={{ width: "100%", height: "100%", display: "block" }} />
              <div style={{ position: "absolute", top: 0, bottom: 0, left: `${sheen}%`, width: "28%", background: "linear-gradient(100deg, transparent, rgba(255,255,255,.55), transparent)", transform: "skewX(-18deg)" }} />
            </div>
          </div>
        );
      })}
    </>
  );
};
