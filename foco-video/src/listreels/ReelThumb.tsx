// 9:16 cover for the list reels (Shorts / TikTok / Reels). Everything sits inside y 300-1450 and off the right edge:
// TikTok's UI covers the bottom and right, and the profile grid crops to the central 3:4.
// Render: npx remotion still src/index.ts ParalysisThumbA out/paralysis-thumb-a.png
import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { BODY } from "../Composition";
import { LR_BG } from "./ListReel";

const HL = "#FB923C";
const ink = { WebkitTextStroke: "5px #0b1d24", paintOrder: "stroke", textShadow: "0 10px 0 #0b1d24" } as const;

export type ThumbProps = { img?: string; dy?: number; scale?: number; kicker: string; big: string; sub: string; tag?: string; bg?: string; children?: React.ReactNode };

// img = a generated scene; or pass a coded scene as children (rendered at its final frame by the Still).
export const ReelThumb: React.FC<ThumbProps> = ({ img, dy = 0, scale = 1, kicker, big, sub, tag, bg = LR_BG, children }) => (
  <AbsoluteFill style={{ background: bg, overflow: "hidden" }}>
    {img && <Img src={staticFile(`${img}.png`)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", transform: `translateY(${dy}px) scale(${scale})` }} />}
    {children && <AbsoluteFill style={{ transform: `translateY(${dy}px) scale(${scale})` }}>{children}</AbsoluteFill>}
    {/* soft spotlight behind the character so it pops at thumbnail size */}
    <AbsoluteFill style={{ background: "radial-gradient(520px 420px at 50% 72%, rgba(167,139,250,.28), transparent 70%)" }} />
    <div style={{ position: "absolute", left: 70, right: 110, top: 300, textAlign: "center", fontFamily: BODY, fontWeight: 800, color: "#fff", lineHeight: 1.0 }}>
      <div style={{ fontSize: 78, ...ink }}>{kicker}</div>
      <div style={{ fontSize: Math.min(168, Math.round(1350 / big.length)), letterSpacing: -4, color: HL, marginTop: 18, ...ink }}>{big}</div>
      <div style={{ fontSize: 68, marginTop: 26, ...ink }}>{sub}</div>
    </div>
    {tag && (
      <div style={{ position: "absolute", left: 90, top: 1330, padding: "16px 34px", borderRadius: 999, background: HL, color: "#1b0b02", fontFamily: BODY, fontWeight: 800, fontSize: 50, transform: "rotate(-4deg)", boxShadow: "0 12px 0 #0b1d24" }}>{tag}</div>
    )}
  </AbsoluteFill>
);
