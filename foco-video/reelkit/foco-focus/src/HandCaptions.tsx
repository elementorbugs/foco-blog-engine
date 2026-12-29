// Captions with no plate: a short phrase in plain type, and the word being spoken gets a highlighter swipe behind it,
// like a marker on paper. Use instead of the kit's Captions when a boxed caption would look too "designed".
// words are the scene's words (seconds from the scene start); bottom is the distance from the bottom edge (fraction).
import React from "react";
import { useCurrentFrame, useVideoConfig } from "reelkit/frame";

type W = { word: string; startSec: number; endSec: number };
export const captionGroups = (words: W[], max = 3, chars = 20): W[][] => {
  const out: W[][] = [];
  let cur: W[] = [];
  for (const w of words) {
    const len = cur.reduce((a, x) => a + x.word.length + 1, 0);
    if (cur.length && (cur.length >= max || len + w.word.length > chars)) { out.push(cur); cur = []; }
    cur.push(w);
    if (/[.?!,]$/.test(w.word)) { out.push(cur); cur = []; }
  }
  if (cur.length) out.push(cur);
  return out;
};

export const HandCaptions: React.FC<{ words: W[]; ink: string; highlight: string; font: string; bottom?: number; size?: number; shadow?: boolean }> = ({ words, ink, highlight, font, bottom = 0.12, size = 0.062, shadow }) => {
  const f = useCurrentFrame();
  const { width: W_, height: H, fps } = useVideoConfig();
  const t = f / fps, groups = captionGroups(words);
  const gi = groups.findIndex((g, i) => t >= g[0].startSec - 0.04 && t < (groups[i + 1]?.[0].startSec ?? g[g.length - 1].endSec + 0.5) - 0.04);
  if (gi < 0) return null;
  const fs = W_ * size;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, bottom: H * bottom, display: "flex", justifyContent: "center", gap: fs * 0.3, fontFamily: font, fontWeight: 800, fontSize: fs, color: ink, whiteSpace: "nowrap", textShadow: shadow ? `0 ${fs * 0.05}px ${fs * 0.3}px rgba(0,0,0,.85)` : "none" }}>
      {groups[gi].map((w, i) => {
        const on = t >= w.startSec - 0.04, cur = on && t < (groups[gi][i + 1]?.startSec ?? Infinity) - 0.04;
        const grow = Math.min(1, Math.max(0, (t - (w.startSec - 0.04)) / 0.1));
        return (
          <span key={i} style={{ position: "relative", opacity: on ? 1 : 0.28, display: "inline-block" }}>
            {cur ? <span style={{ position: "absolute", left: "-8%", top: "12%", height: "80%", width: `${116 * grow}%`, background: highlight, borderRadius: fs * 0.12, transform: `rotate(${i % 2 ? 1.2 : -1.4}deg) skewX(-6deg)` }} /> : null}
            <span style={{ position: "relative" }}>{w.word}</span>
          </span>
        );
      })}
    </div>
  );
};
