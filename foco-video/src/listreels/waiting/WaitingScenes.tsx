// Coded scenes for WaitingReel (Canva quota ran out): mascot states plus drawn props, staged like the generated art.
import React from "react";
import { AbsoluteFill, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { BODY } from "../../Composition";
import { ReelThumb } from "../ReelThumb";

const useIn = (delay = 0) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: f - delay, fps, config: { damping: 12, stiffness: 160 } });
};

const Mascot: React.FC<{ state: string; x: number; y: number; size: number; float?: number }> = ({ state, x, y, size, float = 6 }) => {
  const f = useCurrentFrame();
  const s = useIn();
  return <Img src={staticFile(`mascots/foco_state_${state}.png`)} style={{ position: "absolute", left: x, top: y + Math.sin(f / 9) * float, width: size, height: size, transform: `scale(${0.8 + s * 0.2})` }} />;
};

const Clock: React.FC<{ x: number; y: number; r: number; h: number; m: number; spin?: number }> = ({ x, y, r, h, m, spin = 0 }) => {
  const f = useCurrentFrame();
  const mm = m + f * spin;
  const hand = (deg: number, len: number, w: number) => <div style={{ position: "absolute", left: r - w / 2, top: r - len, width: w, height: len, borderRadius: w, background: "#3b2a6b", transformOrigin: `50% ${len}px`, transform: `rotate(${deg}deg)` }} />;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: r * 2, height: r * 2, borderRadius: "50%", background: "#ede9fe", border: `${r * 0.12}px solid #7C3AED`, boxShadow: "0 0 60px rgba(124,58,237,.5)", boxSizing: "border-box" }}>
      {Array.from({ length: 12 }, (_, i) => <div key={i} style={{ position: "absolute", left: r - 4 - r * 0.12, top: r * 0.1, width: 8, height: r * 0.16, borderRadius: 4, background: "#a78bfa", transformOrigin: `4px ${r * 0.78}px`, transform: `rotate(${i * 30}deg)` }} />)}
      <div style={{ position: "absolute", left: -r * 0.12, top: -r * 0.12, width: r * 2, height: r * 2 }}>
        {hand(h * 30 + mm * 0.5, r * 0.5, r * 0.09)}
        {hand(mm * 6, r * 0.72, r * 0.06)}
      </div>
    </div>
  );
};

// "You wake up with a whole free day": window with a rising sun, mascot stretching.
export const WakeScene: React.FC = () => {
  const f = useCurrentFrame();
  const sun = interpolate(f, [0, 60], [80, 0], { extrapolateRight: "clamp" });
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 300, top: 640, width: 480, height: 400, borderRadius: 24, overflow: "hidden", background: "linear-gradient(180deg,#fde68a,#fdba74)", border: "14px solid #2f6577" }}>
        <div style={{ position: "absolute", left: 160, top: 120 + sun, width: 160, height: 160, borderRadius: "50%", background: "#fff7ed", boxShadow: "0 0 90px #fff7ed" }} />
        <div style={{ position: "absolute", left: 226, top: 0, width: 14, height: "100%", background: "#2f6577" }} />
      </div>
      <Mascot state="2_alignment" x={190} y={900} size={700} />
    </AbsoluteFill>
  );
};

// "Except there's a dentist appointment at four": an empty month with one circled day.
export const CalendarScene: React.FC = () => {
  const s = useIn(4);
  const ring = useIn(16);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 170, top: 620, width: 740, height: 560, borderRadius: 28, background: "#f8fafc", boxShadow: "0 30px 60px rgba(0,0,0,.35)", overflow: "hidden", transform: `scale(${0.85 + s * 0.15})`, opacity: s }}>
        <div style={{ height: 90, background: "#7C3AED" }} />
        <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 10, padding: 26 }}>
          {Array.from({ length: 28 }, (_, i) => (
            <div key={i} style={{ position: "relative", height: 88, borderRadius: 12, background: "#eef2ff" }}>
              {i === 17 && (
                <>
                  <div style={{ position: "absolute", left: 30, top: 30, width: 28, height: 28, borderRadius: "50%", background: "#FB923C" }} />
                  <div style={{ position: "absolute", left: -8, top: -8, right: -8, bottom: -8, borderRadius: "50%", border: "7px solid #ef4444", transform: `scale(${ring})`, opacity: ring }} />
                </>
              )}
            </div>
          ))}
        </div>
      </div>
      <Mascot state="6_pause" x={470} y={1050} size={600} />
    </AbsoluteFill>
  );
};

// "You check the time at ten. And eleven. And eleven fifteen.": clocks pop in one by one.
export const ClocksScene: React.FC = () => {
  const a = useIn(0), b = useIn(28), c = useIn(56);
  return (
    <AbsoluteFill>
      <div style={{ transform: `scale(${a})`, opacity: a }}><Clock x={120} y={700} r={130} h={10} m={0} /></div>
      <div style={{ transform: `scale(${b})`, opacity: b }}><Clock x={420} y={620} r={130} h={11} m={0} /></div>
      <div style={{ transform: `scale(${c})`, opacity: c }}><Clock x={720} y={700} r={130} h={11} m={15} /></div>
      <Mascot state="4_drift" x={190} y={940} size={700} />
    </AbsoluteFill>
  );
};

// "You don't rest either. You just hover.": floating mascot, a shadow that breathes with it.
export const HoverScene: React.FC = () => {
  const f = useCurrentFrame();
  const lift = Math.sin(f / 14) * 30;
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 340, top: 1500, width: 400, height: 60, borderRadius: "50%", background: "rgba(0,0,0,.35)", filter: "blur(10px)", transform: `scale(${1 - lift / 200})` }} />
      <Img src={staticFile("mascots/foco_state_4_drift.png")} style={{ position: "absolute", left: 160, top: 660 + lift, width: 760, height: 760 }} />
      {[0, 1, 2].map((i) => <div key={i} style={{ position: "absolute", left: 300 + i * 200, top: 1400 + ((f * 2 + i * 40) % 80), width: 10, height: 30, borderRadius: 6, background: "rgba(167,139,250,.35)", opacity: 1 - ((f * 2 + i * 40) % 80) / 80 }} />)}
    </AbsoluteFill>
  );
};

// "Your brain was guarding that appointment all day": mascot with a shield beside the circled day.
export const GuardScene: React.FC = () => {
  const s = useIn(8);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 620, top: 720, width: 300, height: 320, borderRadius: 24, background: "#f8fafc", overflow: "hidden", boxShadow: "0 30px 60px rgba(0,0,0,.35)" }}>
        <div style={{ height: 70, background: "#7C3AED" }} />
        <div style={{ textAlign: "center", fontFamily: BODY, fontWeight: 800, fontSize: 130, color: "#1e1b4b", marginTop: 10 }}>4</div>
        <div style={{ position: "absolute", left: 105, top: 115, width: 90, height: 90, borderRadius: "50%", border: "8px solid #ef4444", transform: "scale(1.9)" }} />
      </div>
      <Mascot state="1_presence" x={60} y={820} size={700} float={3} />
      <svg style={{ position: "absolute", left: 420, top: 1150, transform: `rotate(-8deg) scale(${s})` }} width="230" height="270" viewBox="0 0 100 118">
        <path d="M50 4 94 20v34c0 30-20 50-44 60C26 104 6 84 6 54V20Z" fill="#FB923C" stroke="#7c2d12" strokeWidth="4" />
        <path d="M50 18 80 29v25c0 21-13 36-30 44-17-8-30-23-30-44V29Z" fill="#fdba74" />
      </svg>
    </AbsoluteFill>
  );
};

// Hook, "one thing at 4pm and your whole day is gone": the day as a bar, grey creeping from 8am up to the 4pm block.
export const DayBarScene: React.FC = () => {
  const f = useCurrentFrame();
  const eat = interpolate(f, [15, 120], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const L = 110, W = 860, slot = W / 12; // 8am .. 8pm
  const at4 = L + slot * 8;
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: L, top: 720, width: W, height: 120, borderRadius: 26, background: "#2f6577", overflow: "hidden" }}>
        <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: slot * 8 * eat, background: "repeating-linear-gradient(135deg,#475569 0 18px,#334155 18px 36px)" }} />
      </div>
      <div style={{ position: "absolute", left: at4, top: 700, width: slot * 1.2, height: 160, borderRadius: 20, background: "#FB923C", boxShadow: `0 0 ${50 + Math.sin(f / 5) * 20}px rgba(251,146,60,.8)` }} />
      {[["8am", 0], ["12", 4], ["4pm", 8], ["8pm", 12]].map(([t, i]) => (
        <div key={t} style={{ position: "absolute", left: L + slot * (i as number) - 60, width: 120, top: 880, textAlign: "center", fontFamily: BODY, fontWeight: 800, fontSize: 40, color: t === "4pm" ? "#FB923C" : "#94a3b8" }}>{t}</div>
      ))}
      <Mascot state="6_pause" x={250} y={960} size={580} />
    </AbsoluteFill>
  );
};

// "So you can't really start anything": three tasks within reach, each locked.
export const LockedScene: React.FC = () => {
  const cards = [[110, 650, -6], [400, 600, 2], [690, 660, 7]];
  const a = useIn(0), b = useIn(8), c = useIn(16);
  const pops = [a, b, c];
  return (
    <AbsoluteFill>
      {cards.map(([x, y, r], i) => (
        <div key={i} style={{ position: "absolute", left: x, top: y, width: 280, height: 220, borderRadius: 24, background: "#e2e8f0", opacity: 0.55 * pops[i], transform: `rotate(${r}deg) scale(${pops[i]})`, boxShadow: "0 20px 40px rgba(0,0,0,.3)" }}>
          {[40, 90, 140].map((t) => <div key={t} style={{ position: "absolute", left: 30, top: t, width: t === 40 ? 180 : 210, height: 22, borderRadius: 11, background: "#94a3b8" }} />)}
          <svg style={{ position: "absolute", left: 95, top: 55 }} width="90" height="110" viewBox="0 0 24 30"><rect x="3" y="12" width="18" height="15" rx="3" fill="#7C3AED" /><path d="M7 12V8a5 5 0 0 1 10 0v4" stroke="#7C3AED" strokeWidth="3" fill="none" /></svg>
        </div>
      ))}
      <Mascot state="4_drift" x={190} y={940} size={700} />
    </AbsoluteFill>
  );
};

// "Four o'clock comes, and the day is already gone": the morning window from w2, now at sunset.
export const SunsetScene: React.FC = () => {
  const f = useCurrentFrame();
  const sun = interpolate(f, [0, 90], [100, 230], { extrapolateRight: "clamp" });
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 300, top: 640, width: 480, height: 400, borderRadius: 24, overflow: "hidden", background: "linear-gradient(180deg,#4c1d95,#f97316)", border: "14px solid #2f6577" }}>
        <div style={{ position: "absolute", left: 160, top: sun, width: 160, height: 160, borderRadius: "50%", background: "#fdba74", boxShadow: "0 0 90px #fb923c" }} />
        <div style={{ position: "absolute", left: 226, top: 0, width: 14, height: "100%", background: "#2f6577" }} />
      </div>
      <Mascot state="6_pause" x={190} y={940} size={700} float={2} />
    </AbsoluteFill>
  );
};

// Close, "the rest of the day is yours again": the grey lifts off the day bar, mascot celebrates.
export const FreeDayScene: React.FC = () => {
  const f = useCurrentFrame();
  const lift = interpolate(f, [0, 40], [1, 0], { extrapolateRight: "clamp" });
  const L = 110, W = 860, slot = W / 12;
  return (
    <AbsoluteFill style={{ background: `radial-gradient(700px 600px at 50% 70%, rgba(251,191,36,${0.25 * (1 - lift)}), transparent 70%)` }}>
      <div style={{ position: "absolute", left: L, top: 720, width: W, height: 120, borderRadius: 26, background: "linear-gradient(90deg,#a78bfa,#7C3AED)", overflow: "hidden" }}>
        <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: slot * 8 * lift, background: "repeating-linear-gradient(135deg,#475569 0 18px,#334155 18px 36px)" }} />
      </div>
      <div style={{ position: "absolute", left: L + slot * 8, top: 700, width: slot * 1.2, height: 160, borderRadius: 20, background: "#FB923C" }} />
      <Mascot state="5_completion" x={190} y={900} size={700} float={14} />
    </AbsoluteFill>
  );
};

// Cover: the day bar mid-way through being eaten, frozen (Sequence offset puts the scene at its frame 110).
export const WaitingThumb: React.FC = () => (
  <ReelThumb kicker="ONE THING AT 4PM?" big="DAY GONE" sub="it's called waiting mode" tag="is it just me?" dy={60}>
    <Sequence from={-110}><DayBarScene /></Sequence>
  </ReelThumb>
);
