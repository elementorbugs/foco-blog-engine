// FOCO as a puppet built from Adi's official .ai layers (viral-lab/character/official/ai -> public/foco-rig/<state>/<part>.png,
// exported by viral-lab/tools/export-rig.py; boxes + draw order in manifest.json). Every part keeps the official art,
// we only move it: breathing, blinking (dot-eye states), waving or cheering hands, bouncing with a squash.
// The canvas is the 1536px artboard; `size` scales it, (x, y) is where the bottom-glow centre (the floor point) lands.
import React from "react";
import { Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import MANIFEST from "../../public/foco-rig/manifest.json";

export type FocoState = "presence" | "alignment" | "focus" | "drift" | "completion" | "pause";
export type FocoMotion = { breathe?: boolean; blink?: boolean; wave?: "left" | "right"; cheer?: boolean; bounce?: boolean; glow?: boolean };

type Part = { box: [number, number, number, number] };
const M = MANIFEST as unknown as Record<FocoState, Record<string, Part | string[]>>;
const CANVAS = 1536;

const box = (state: FocoState, name: string) => (M[state][name] as Part).box;

export const FocoRig: React.FC<{ state: FocoState; size: number; x: number; y: number; motion?: FocoMotion; delay?: number }> = ({ state, size, x, y, motion = {}, delay = 0 }) => {
  const f = useCurrentFrame() - delay;
  const { fps } = useVideoConfig();
  const k = size / CANVAS;
  const order = M[state]._order as string[];
  const glowBox = box(state, "bottom-glow");
  const floorX = (glowBox[0] + glowBox[2]) / 2, floorY = (glowBox[1] + glowBox[3]) / 2;

  // whole-body motion (everything except the floor glow)
  const t = f / fps;
  const hop = motion.bounce ? Math.max(0, Math.sin(t * Math.PI * 2.2)) : 0;
  const lift = hop * 70;
  const squash = motion.bounce ? 1 - Math.max(0, -Math.sin(t * Math.PI * 2.2)) * 0.07 : 1;
  const breathe = motion.breathe ? 1 + Math.sin(t * Math.PI * 0.9) * 0.015 : 1;
  // squash: wider + shorter on landing; breathe: a slow 1.5% rise
  const bodyT = `translateY(${-lift}px) scale(${1 + (1 - squash)}, ${squash * breathe})`;

  // blink: dot eyes close for 4 frames every ~2.7s
  const cyc = f % Math.round(fps * 2.7);
  const blink = motion.blink && cyc < 4 ? 0.12 : 1;

  const partStyle = (name: string): React.CSSProperties => {
    const b = box(state, name);
    const cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2;
    if (name.includes("eye") && blink < 1) return { transformOrigin: `${cx}px ${cy}px`, transform: `scaleY(${blink})` };
    const hand = name.endsWith("-hand") ? (name.startsWith("left") ? "left" : "right") : null;
    if (hand) {
      // pivot at the shoulder: top of the hand, on the side nearest the body centre
      const px = hand === "left" ? b[2] : b[0], py = b[1] + (b[3] - b[1]) * 0.15;
      const dir = hand === "left" ? -1 : 1;
      let deg = 0;
      if (motion.wave === hand) deg = dir * (25 + Math.sin(t * Math.PI * 5) * 18);
      if (motion.cheer) deg = dir * Math.sin(t * Math.PI * 4) * 12;
      if (deg) return { transformOrigin: `${px}px ${py}px`, transform: `rotate(${deg}deg)` };
    }
    return {};
  };

  const glowStyle: React.CSSProperties = {
    transformOrigin: `${floorX}px ${floorY}px`,
    transform: `scale(${1 - hop * 0.25})`,
    opacity: motion.glow ? 0.75 + Math.sin(t * Math.PI * 1.4) * 0.25 : 1,
  };

  const appear = interpolate(f, [0, 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", left: x - floorX * k, top: y - floorY * k, width: CANVAS, height: CANVAS, transform: `scale(${k})`, transformOrigin: "0 0", opacity: appear }}>
      {order.map((name) => {
        const src = staticFile(`foco-rig/${state}/${name}.png`);
        const img = <Img key={name} src={src} style={{ position: "absolute", inset: 0, width: CANVAS, height: CANVAS, ...partStyle(name) }} />;
        if (name === "bottom-glow" || name === "background-circle") return <div key={name} style={{ position: "absolute", inset: 0, ...(name === "bottom-glow" ? glowStyle : {}) }}>{img}</div>;
        return <div key={name} style={{ position: "absolute", inset: 0, transformOrigin: `${floorX}px ${floorY}px`, transform: bodyT }}>{img}</div>;
      })}
    </div>
  );
};
