// Captions that look like the ones a phone app adds: heavy white type with a black outline, a few words at a time,
// the spoken word in one colour, set a little off-centre and tilted as if placed by hand. Use for a UGC look.
// words are the scene's words (seconds from the scene start); y is the caption's centre as a fraction of the height.
import React from "react";
import { useCurrentFrame, useVideoConfig } from "reelkit/frame";

type W = { word: string; startSec: number; endSec: number };
const groupsOf = (words: W[], max = 3, chars = 18): W[][] => {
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

export const NativeCaptions: React.FC<{ words: W[]; font: string; color: string; active: string; y?: number; size?: number; offset?: number; tilt?: number }> = ({ words, font, color, active, y = 0.8, size = 0.07, offset = -0.02, tilt = -1.5 }) => {
  const f = useCurrentFrame();
  const { width: W_, height: H, fps } = useVideoConfig();
  const t = f / fps, groups = groupsOf(words);
  const gi = groups.findIndex((g, i) => t >= g[0].startSec - 0.04 && t < (groups[i + 1]?.[0].startSec ?? g[g.length - 1].endSec + 0.5) - 0.04);
  if (gi < 0) return null;
  const fs = W_ * size, o = Math.max(3, fs * 0.075);
  // the outline is drawn with stacked shadows so it works in every browser the same way
  const outline = Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * Math.PI * 2; return `${(Math.cos(a) * o).toFixed(1)}px ${(Math.sin(a) * o).toFixed(1)}px 0 #000`; }).join(", ") + `, 0 ${o * 1.4}px ${o * 1.2}px rgba(0,0,0,.45)`;
  const since = t - (groups[gi][0].startSec - 0.04), pop = Math.min(1, 0.86 + since * 1.6);
  return (
    <div style={{ position: "absolute", left: W_ * offset, right: -W_ * offset, top: H * y, transform: `translateY(-50%) rotate(${gi % 2 ? tilt : -tilt * 0.5}deg) scale(${pop})`, display: "flex", justifyContent: "center", gap: fs * 0.28, fontFamily: font, fontWeight: 900, fontSize: fs, color, whiteSpace: "nowrap", textShadow: outline }}>
      {groups[gi].map((w, i) => {
        const on = t >= w.startSec - 0.04, cur = on && t < (groups[gi][i + 1]?.startSec ?? Infinity) - 0.04;
        return <span key={i} style={{ color: cur ? active : color, opacity: on ? 1 : 0, display: "inline-block" }}>{w.word}</span>;
      })}
    </div>
  );
};
