// Makes its children look filmed by a hand-held phone: a small seeded drift and tilt that never repeats exactly,
// a faint exposure flicker, a moment of focus and exposure hunting at the start of the shot, and snap zooms (a fast
// push that holds, like a creator punching in). Wrap a picture, a clip or a whole shot. amount 1 is a steady hand,
// 2 a walking one. snaps are frames in the shot; `to` is the zoom (1 = none) and x, y the point it grows from
// (fractions of the frame, may lie outside it). All snaps of one shot share the first snap's point, so a zoom in and
// a zoom back out never jump. snapTo(center, zoom, target) gives the point that brings `center` to `target`.
import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "reelkit/frame";

export const snapTo = (center: { x: number; y: number }, zoom: number, target: { x: number; y: number } = { x: 0.5, y: 0.5 }): { x: number; y: number } =>
  ({ x: (target.x - center.x * zoom) / (1 - zoom), y: (target.y - center.y * zoom) / (1 - zoom) });

export const Handheld: React.FC<{ amount?: number; seed?: number; base?: number; snaps?: { frame: number; to: number; x?: number; y?: number }[]; flicker?: number; children?: React.ReactNode }> = ({ amount = 1, seed = 1, base = 1.05, snaps = [], flicker = 0.02, children }) => {
  const f = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const n = (a: number, b: number) => Math.sin(f / a + seed * b) + 0.5 * Math.sin(f / (a * 0.41) + seed * b * 2.3);
  const x = n(23, 1.3) * width * 0.004 * amount, y = n(29, 2.1) * height * 0.003 * amount, r = n(37, 3.7) * 0.22 * amount;
  let z = 1;
  for (const s of snaps) if (f >= s.frame) z = interpolate(f, [s.frame, s.frame + 5], [z, s.to], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const ox = snaps[0]?.x ?? 0.5, oy = snaps[0]?.y ?? 0.5;
  // a phone camera hunts for focus and exposure for a moment at the start of every shot
  const hunt = interpolate(f, [0, 8], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const light = 1 + (Math.sin(f / 5.3 + seed) * 0.5 + Math.sin(f / 1.7 + seed * 4) * 0.5) * flicker + hunt * 0.2;
  const soft = hunt * width * 0.005;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: `${ox * 100}% ${oy * 100}%` }}>
        <AbsoluteFill style={{ transform: `translate(${x}px, ${y}px) rotate(${r}deg) scale(${base})`, filter: `brightness(${light}) blur(${soft}px)` }}>{children}</AbsoluteFill>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
