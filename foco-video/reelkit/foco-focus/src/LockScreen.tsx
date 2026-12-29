// A phone lock screen that wakes up as notifications arrive and stack, newest on top: the pile of things waiting.
// Generic look (no platform marks): a soft wallpaper, a clock, rounded notification cards with a coloured app tile.
// Put it inside a phone frame whose screen sets the font size (1em = 4% of the screen's width). Each item has the
// frame it arrives (at); notificationFrames gives those frames for a sound.
import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "reelkit/frame";

export type Notice = { app: string; tile: string; glyph: "message" | "mail" | "check"; title: string; body: string; ago: string; at: number };
export const notificationFrames = (items: Notice[]): number[] => items.map((i) => i.at + 3);

const Glyph: React.FC<{ kind: Notice["glyph"] }> = ({ kind }) => (
  <svg viewBox="0 0 24 24" style={{ width: "62%", height: "62%" }} fill="none" stroke="#fff" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
    {kind === "message" ? <path d="M4 5h16v11H9l-5 4z" /> : kind === "mail" ? <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 7l9 6 9-6" /></> : <><circle cx="12" cy="12" r="9" /><path d="M8 12l3 3 5-6" /></>}
  </svg>
);

export const LockScreen: React.FC<{ time: string; date: string; items: Notice[]; wallpaper: [string, string]; font: string }> = ({ time, date, items, wallpaper, font }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const first = Math.min(...items.map((i) => i.at));
  const wake = interpolate(f, [first - 4, first + 4], [0.25, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const shown = items.filter((i) => f >= i.at).sort((a, b) => b.at - a.at);
  return (
    <div style={{ position: "absolute", inset: 0, background: `linear-gradient(160deg, ${wallpaper[0]}, ${wallpaper[1]})`, fontFamily: font, color: "#fff", filter: `brightness(${wake})` }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: "9%", textAlign: "center", fontSize: "1.25em", opacity: 0.85 }}>{date}</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: "12%", textAlign: "center", fontSize: "5.6em", fontWeight: 600, letterSpacing: "-0.02em" }}>{time}</div>
      <div style={{ position: "absolute", left: "4.5%", right: "4.5%", top: "34%", display: "flex", flexDirection: "column", gap: "0.7em" }}>
        {shown.map((n) => {
          const k = spring({ frame: f - n.at, fps, config: { damping: 15, stiffness: 190 } });
          return (
            <div key={n.title} style={{ display: "flex", gap: "0.8em", alignItems: "flex-start", padding: "0.85em 0.9em", borderRadius: "1.5em", background: "rgba(245,245,250,.2)", border: "1px solid rgba(255,255,255,.16)", transform: `translateY(${(1 - k) * -40}px) scale(${interpolate(k, [0, 1], [0.92, 1])})`, opacity: Math.min(1, k * 2) }}>
              <div style={{ flex: "0 0 auto", width: "2.9em", height: "2.9em", borderRadius: "0.75em", background: n.tile, display: "flex", alignItems: "center", justifyContent: "center" }}><Glyph kind={n.glyph} /></div>
              <div style={{ minWidth: 0, flex: 1 }}>
                <div style={{ display: "flex", justifyContent: "space-between", gap: "0.6em", fontSize: "1.12em", fontWeight: 700 }}><span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{n.title}</span><span style={{ fontWeight: 400, opacity: 0.7, flex: "0 0 auto" }}>{n.ago}</span></div>
                <div style={{ fontSize: "1.12em", lineHeight: 1.28, opacity: 0.94, marginTop: "0.12em" }}>{n.body}</div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
