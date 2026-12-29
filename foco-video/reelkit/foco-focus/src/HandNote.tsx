// A handwritten note: marker lettering that is written on from left to right, with an optional number in a hand-drawn
// circle, a marker underline, a strike-through, and a hand-drawn arrow curving down toward what it points at.
// x, y are the note's centre as fractions of the frame; at is the frame it starts being written.
import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "reelkit/frame";

export const HandNote: React.FC<{ text: string; at?: number; x?: number; y?: number; size?: number; ink: string; marker: string; font: string; n?: number; underline?: boolean; strikeAt?: number; strikeColor?: string; arrow?: "down-left" | "down-right"; rotate?: number; shadow?: boolean }> = ({ text, at = 0, x = 0.5, y = 0.1, size = 0.075, ink, marker, font, n, underline, strikeAt, strikeColor, arrow, rotate = -2, shadow }) => {
  const f = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  if (f < at) return null;
  const clamp = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };
  const write = interpolate(f, [at, at + Math.max(8, text.length * 0.7)], [0, 100], clamp);
  const done = at + Math.max(8, text.length * 0.7);
  const line = interpolate(f, [done, done + 8], [0, 1], clamp);
  const strike = strikeAt === undefined ? 0 : interpolate(f, [strikeAt, strikeAt + 8], [0, 1], clamp);
  const arr = interpolate(f, [at + 10, at + 24], [0, 1], clamp);
  const fs = W * size, sw = fs * 0.11;
  return (
    <div style={{ position: "absolute", left: W * x, top: H * y, transform: `translate(-50%, -50%) rotate(${rotate}deg)`, mixBlendMode: shadow ? "normal" : "multiply", display: "flex", alignItems: "center", gap: fs * 0.3, whiteSpace: "nowrap" }}>
      {n !== undefined ? (
        <div style={{ position: "relative", width: fs * 1.25, height: fs * 1.25, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: font, fontSize: fs * 0.9, color: ink, opacity: Math.min(1, write / 20) }}>
          <svg viewBox="0 0 100 100" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", overflow: "visible" }}>
            <path d="M52 6 C22 4 6 26 8 52 C10 80 34 96 58 92 C84 88 97 64 92 40 C88 20 70 8 44 9" fill="none" stroke={marker} strokeWidth={7} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - line} />
          </svg>
          {n}
        </div>
      ) : null}
      <div style={{ position: "relative", fontFamily: font, fontSize: fs, color: ink, lineHeight: 1.1, textShadow: shadow ? `0 ${fs * 0.06}px ${fs * 0.35}px rgba(0,0,0,.8)` : "none" }}>
        <span style={{ display: "inline-block", clipPath: `inset(-20% ${100 - write}% -20% -5%)` }}>{[...text].map((ch, i) => { const r = (k: number) => { const x = Math.sin((i + 1) * 12.9898 * k + text.length * 78.233) * 43758.5453; return x - Math.floor(x); }; return <span key={i} style={{ display: "inline-block", whiteSpace: "pre", transform: `translateY(${(r(1) - 0.5) * fs * 0.1}px) rotate(${(r(2) - 0.5) * 9}deg) scale(${0.93 + r(3) * 0.14})`, opacity: 0.82 + r(4) * 0.18 }}>{ch}</span>; })}</span>
        {underline ? <span style={{ position: "absolute", left: "-2%", bottom: -fs * 0.16, height: sw, width: `${104 * line}%`, background: marker, borderRadius: sw, transform: "rotate(-1.2deg)" }} /> : null}
        {strikeAt !== undefined && f >= strikeAt ? <span style={{ position: "absolute", left: "-4%", top: "50%", height: sw * 1.15, width: `${108 * strike}%`, background: strikeColor ?? marker, borderRadius: sw, transform: "rotate(-2.5deg)" }} /> : null}
      </div>
      {arrow ? (
        <svg viewBox="0 0 100 100" style={{ position: "absolute", left: arrow === "down-right" ? "62%" : "18%", top: "92%", width: fs * 1.7, height: fs * 1.7, overflow: "visible", transform: arrow === "down-left" ? "scaleX(-1)" : undefined }}>
          <path d="M10 6 C8 46 30 74 78 82" fill="none" stroke={marker} strokeWidth={6} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - arr} />
          {arr > 0.95 ? <path d="M58 66 L80 83 L56 96" fill="none" stroke={marker} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" /> : null}
        </svg>
      ) : null}
    </div>
  );
};
