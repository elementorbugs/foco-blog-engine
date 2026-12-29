// A phone lying on a real surface: slightly rotated and tipped in perspective, with a contact shadow, the screen's glow
// spilling onto the surface, a soft window glare and finger smudges on the glass, so it reads as an object that was
// filmed, not a mock-up. It plays a screen recording (src) or shows its children as the screen (they are sized in em:
// 1em is 4% of the screen's width). x, y are its centre and width its width (fractions of the frame); startFrom skips
// into the recording (frames), rate speeds it up; drop makes it land on the surface at the start of the shot.
import React from "react";
import { OffthreadVideo, interpolate, spring, useCurrentFrame, useVideoConfig } from "reelkit/frame";

export const RealPhone: React.FC<{ src?: string; aspect: number; x?: number; y?: number; width?: number; rotate?: number; tip?: number; rate?: number; startFrom?: number; drop?: boolean; body: string; glow?: string; children?: React.ReactNode }> = ({ src, aspect, x = 0.5, y = 0.48, width = 0.56, rotate = -3, tip = 7, rate = 1, startFrom = 0, drop = false, body, glow = "rgba(120,95,255,.22)", children }) => {
  const f = useCurrentFrame();
  const { width: W, height: H, fps } = useVideoConfig();
  const k = drop ? spring({ frame: f, fps, config: { damping: 13, stiffness: 130 } }) : 1;
  const w = W * width, h = w / aspect, pad = w * 0.03;
  const glare = 18 + Math.sin(f / 31) * 6;
  return (
    <div style={{ position: "absolute", left: W * x - w / 2 - pad, top: H * y - h / 2 - pad, width: w + pad * 2, height: h + pad * 2, perspective: W * 2.2 }}>
      <div style={{ position: "absolute", inset: 0, transform: `rotate(${rotate + (1 - k) * 9}deg) rotateX(${tip}deg) scale(${interpolate(k, [0, 1], [1.18, 1])})`, opacity: Math.min(1, k * 2.5) }}>
        <div style={{ position: "absolute", inset: `${pad}px ${-pad * 0.4}px ${-pad * 1.6}px ${pad * 0.8}px`, borderRadius: w * 0.14, background: "rgba(20,14,10,.55)", filter: `blur(${w * 0.05}px)` }} />
        <div style={{ position: "absolute", inset: -pad * 2.5, borderRadius: w * 0.2, background: glow, filter: `blur(${w * 0.09}px)` }} />
        <div style={{ position: "absolute", inset: 0, borderRadius: w * 0.135, background: body, boxShadow: `inset 0 0 0 ${Math.max(2, w * 0.006)}px rgba(255,255,255,.14)` }} />
        <div style={{ position: "absolute", inset: pad, borderRadius: w * 0.108, overflow: "hidden", background: "#000", fontSize: w * 0.04 }}>
          <div style={{ position: "absolute", inset: 0, filter: `blur(${w * 0.0012}px) brightness(1.07) contrast(.96)` }}>
            {src ? <OffthreadVideo src={src} muted startFrom={startFrom} playbackRate={rate} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} /> : children}
          </div>
          <div style={{ position: "absolute", inset: 0, background: `linear-gradient(112deg, rgba(255,255,255,0) ${glare}%, rgba(255,255,255,.13) ${glare + 9}%, rgba(255,255,255,.03) ${glare + 22}%, rgba(255,255,255,0) ${glare + 30}%)` }} />
          <div style={{ position: "absolute", left: "52%", top: "58%", width: "42%", height: "16%", borderRadius: "50%", background: "radial-gradient(ellipse, rgba(255,255,255,.075), rgba(255,255,255,0) 70%)", transform: "rotate(-24deg)" }} />
          <div style={{ position: "absolute", left: "8%", top: "74%", width: "34%", height: "11%", borderRadius: "50%", background: "radial-gradient(ellipse, rgba(255,255,255,.06), rgba(255,255,255,0) 70%)", transform: "rotate(31deg)" }} />
        </div>
      </div>
    </div>
  );
};
