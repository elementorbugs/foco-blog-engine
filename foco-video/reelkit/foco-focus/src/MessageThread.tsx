// A text-message thread on a phone screen: messages appear at their frames, and a reply from "me" is preceded by
// typing dots. Generic look (no platform marks). Put it inside a phone frame whose screen sets the font size
// (1em = 4% of the screen's width). sentFrames gives the frames the "me" messages land, for a sound.
import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "reelkit/frame";

export type Bubble = { from: "them" | "me"; text: string; at: number };
export const sentFrames = (messages: Bubble[]): number[] => messages.filter((m) => m.from === "me").map((m) => m.at);

export const MessageThread: React.FC<{ name: string; messages: Bubble[]; font: string; mine: string; typing?: number }> = ({ name, messages, font, mine, typing = 16 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const nextMine = messages.find((m) => m.from === "me" && f < m.at && f >= m.at - typing);
  return (
    <div style={{ position: "absolute", inset: 0, background: "#0d0d10", fontFamily: font, color: "#fff" }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: "13%", background: "rgba(28,28,32,.96)", borderBottom: "1px solid rgba(255,255,255,.08)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "flex-end", paddingBottom: "0.7em" }}>
        <div style={{ width: "3em", height: "3em", borderRadius: "50%", background: "linear-gradient(140deg,#8e8e96,#5d5d66)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1em", fontWeight: 600 }}><span style={{ fontSize: "1.3em" }}>{name.slice(0, 1)}</span></div>
        <div style={{ fontSize: "0.95em", marginTop: "0.3em", opacity: 0.9 }}>{name}</div>
      </div>
      <div style={{ position: "absolute", left: "4%", right: "4%", top: "16%", display: "flex", flexDirection: "column", gap: "0.55em" }}>
        {messages.filter((m) => f >= m.at).map((m) => {
          const k = spring({ frame: f - m.at, fps, config: { damping: 14, stiffness: 200 } }), me = m.from === "me";
          return <div key={m.text} style={{ alignSelf: me ? "flex-end" : "flex-start", maxWidth: "78%", padding: "0.6em 0.95em", borderRadius: "1.35em", background: me ? mine : "#2a2a2f", fontSize: "1.3em", lineHeight: 1.28, transform: `scale(${interpolate(k, [0, 1], [0.6, 1])})`, transformOrigin: me ? "100% 100%" : "0% 100%", opacity: Math.min(1, k * 2) }}>{m.text}</div>;
        })}
        {nextMine ? <div style={{ alignSelf: "flex-end", padding: "0.75em 1em", borderRadius: "1.35em", background: mine, display: "flex", gap: "0.35em", opacity: 0.85 }}>{[0, 1, 2].map((d) => <span key={d} style={{ width: "0.5em", height: "0.5em", borderRadius: "50%", background: "#fff", opacity: 0.45 + 0.55 * Math.abs(Math.sin(f / 4 + d)) }} />)}</div> : null}
      </div>
    </div>
  );
};
