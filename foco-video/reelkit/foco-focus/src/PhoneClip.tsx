// A phone frame that plays a screen recording (portrait video) and slides up into place. Use it to show a real app
// recording as an object, the same phone in every product shot. x, y are its centre and width its width, as fractions
// of the frame; rate speeds the recording up or slows it; startAt delays the recording so an action lands on a word.
import React from "react";
import { OffthreadVideo, Sequence, interpolate, spring, useCurrentFrame, useVideoConfig } from "reelkit/frame";

export const PhoneClip: React.FC<{ src: string; aspect: number; x?: number; y?: number; width?: number; rate?: number; startAt?: number; enter?: boolean; bezel: string; glow: string }> = ({ src, aspect, x = 0.5, y = 0.45, width = 0.56, rate = 1, startAt = 0, enter = true, bezel, glow }) => {
  const f = useCurrentFrame();
  const { width: W, height: H, fps } = useVideoConfig();
  const k = enter ? spring({ frame: f, fps, config: { damping: 16, stiffness: 120 } }) : 1;
  const w = W * width, h = w / aspect, pad = w * 0.028;
  return (
    <div style={{ position: "absolute", left: W * x - w / 2 - pad, top: H * y - h / 2 - pad + interpolate(k, [0, 1], [H * 0.12, 0]), width: w + pad * 2, height: h + pad * 2, opacity: Math.min(1, k * 1.6), borderRadius: w * 0.13, background: bezel, boxShadow: `0 0 ${W * 0.12}px ${glow}, 0 ${W * 0.03}px ${W * 0.07}px rgba(0,0,0,.65)`, transform: `scale(${interpolate(k, [0, 1], [0.94, 1])})` }}>
      <div style={{ position: "absolute", inset: pad, borderRadius: w * 0.105, overflow: "hidden", background: "#000" }}>
        <Sequence from={startAt} layout="none">
          <OffthreadVideo src={src} muted playbackRate={rate} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
        </Sequence>
      </div>
    </div>
  );
};
