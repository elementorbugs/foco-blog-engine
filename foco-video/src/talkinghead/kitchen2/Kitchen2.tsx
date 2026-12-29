// "People with ADHD don't need more motivation" v2 (2026-10-28): rebuilt on the Stage engine after Adi rejected v1 as
// low-level. 13 scenes (~2.3s, the reference pace), light/dark alternation with the card-expand cut, real FOCO footage
// from demo-clips/voice.mp4 (the kitchen story: voice 18s, AI split 41s, steps 52s, music 68s, countdown 77s, done 85s).
// FOCO presents the hook and the close only. Shows all 3 differentiators: character, calendar, focus music.
import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { BODY } from "../../Composition";
import { FocoRig } from "../../foco/FocoRig";
import { Chip, Confetti, DARK, LIGHT, Phone, type Scene, type SceneProps, Sfx, Stage, type StageCfg, type StTiming, stageTotal, useSpring } from "../Stage";
import TIMING from "./flow-timing.json";

const V = "demo-clips/voice.mp4";
const RED = "#e5484d", GREEN = "#22c55e";
const font = (size: number, color: string, weight = 800): React.CSSProperties => ({ fontFamily: BODY, fontWeight: weight, fontSize: size, color });

const Hook: React.FC<SceneProps> = ({ th }) => (
  <>
    <Phone clip={{ src: "demo-clips/text.mp4", from: 2.2 }} w={290} x={395} y={110} tilt={-8} />
    <Chip at={8} x={95} y={260} th={th} icon="🧠" text="ADHD" accent rot={-6} />
    <Chip at={16} x={690} y={420} th={th} icon="🤫" text="nobody says it" size={34} rot={5} />
    <FocoRig state="presence" size={760} x={540} y={1330} motion={{ breathe: true, blink: true }} delay={-30} />
  </>
);

const Motivation: React.FC<SceneProps> = ({ th }) => {
  const f = useCurrentFrame();
  const level = interpolate(f, [6, 40], [78, 3], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: (x) => x * x });
  const col = level > 40 ? GREEN : level > 15 ? "#f59e0b" : RED;
  const x = useSpring(42, 9, 300);
  return (
    <>
      <Sfx at={40} name="explainer-sfx/wrong.wav" vol={0.5} />
      <div style={{ position: "absolute", left: 140, top: 300, ...font(40, th.sub, 700), letterSpacing: 6 }}>MOTIVATION</div>
      <div style={{ position: "absolute", left: 140, top: 370, width: 720, height: 300, borderRadius: 48, border: `14px solid ${th.ink}`, padding: 18 }}>
        <div style={{ width: `${level}%`, height: "100%", borderRadius: 28, background: col }} />
        <div style={{ position: "absolute", right: -64, top: 90, width: 40, height: 120, borderRadius: 14, background: th.ink }} />
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", ...font(120, th.ink) }}>{Math.round(level)}%</div>
      </div>
      <div style={{ position: "absolute", left: 760, top: 250, ...font(200, RED), transform: `scale(${x}) rotate(-8deg)`, opacity: f < 42 ? 0 : 1 }}>✕</div>
    </>
  );
};

const Stairs: React.FC<SceneProps> = ({ th, cue }) => {
  const at = cue("smaller");
  const lit = useSpring(at, 9, 260);
  return (
    <>
      <Sfx at={at} name="explainer-sfx/check.wav" vol={0.6} />
      {[0, 1, 2, 3, 4].map((i) => <Step key={i} i={i} th={th} lit={i === 0 ? lit : 0} />)}
      <Chip at={at + 4} x={100} y={520} th={th} icon="✓" text="first step" accent size={42} sfx="explainer-sfx/pop-soft.wav" />
    </>
  );
};
const Step: React.FC<{ i: number; th: typeof LIGHT; lit: number }> = ({ i, th, lit }) => {
  const s = useSpring(i * 3, 13, 220);
  const h = 90 + i * 130;
  return (
    <div style={{ position: "absolute", left: 120 + i * 170, top: 1000 - h - 40, width: 160, height: h * s, borderRadius: 22, background: lit > 0 ? th.hl : th.card, border: `2px solid ${th.stroke}`, boxShadow: lit > 0 ? `0 0 ${60 * lit}px ${th.hl}` : "0 16px 30px rgba(10,5,25,0.10)", transform: `scale(${1 + lit * 0.06})` }} />
  );
};

const Say: React.FC<SceneProps> = ({ th, cue }) => {
  const f = useCurrentFrame();
  return (
    <>
      {[0, 1, 2].map((k) => {
        const r = ((f + k * 14) % 42) / 42;
        return <div key={k} style={{ position: "absolute", left: 540 - 200 - r * 220, top: 600 - 200 - r * 220, width: 400 + r * 440, height: 400 + r * 440, borderRadius: "50%", border: `3px solid ${th.hl}`, opacity: (1 - r) * 0.5 }} />;
      })}
      <Phone clip={{ src: V, from: 18.0, rate: 1.25 }} w={500} x={290} y={110} tilt={6} />
      <Chip at={6} x={60} y={330} th={th} icon="🎙️" text="just say it" size={40} rot={-5} />
      <Chip at={cue("clean")} x={600} y={860} th={th} text="Clean the kitchen" accent size={40} rot={4} sfx="explainer-sfx/key.wav" />
    </>
  );
};

const Freeze: React.FC<SceneProps> = ({ th, cue }) => {
  const f = useCurrentFrame();
  const at = cue("freezes");
  const ice = interpolate(f, [at, at + 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const shake = f >= at && f < at + 12 ? Math.sin(f * 2.6) * (12 - (f - at)) * 1.8 : 0;
  return (
    <>
      <Sfx at={at} name="unstuck-sfx/freeze.wav" vol={0.6} />
      <div style={{ position: "absolute", left: 120, top: 270, width: 840, padding: "44px 50px", borderRadius: 40, background: th.card, border: `3px solid ${ice > 0 ? "#9fd8ff" : th.stroke}`, boxShadow: `0 0 ${90 * ice}px rgba(159,216,255,0.55)`, transform: `translateX(${shake}px)`, overflow: "hidden" }}>
        <div style={font(30, th.sub, 700)}>TODAY · 1 task</div>
        <div style={{ ...font(74, th.ink), marginTop: 8 }}>Clean the kitchen</div>
        <div style={{ position: "absolute", inset: 0, opacity: ice, background: "linear-gradient(135deg, rgba(200,235,255,0.55), rgba(120,190,255,0.15) 40%, rgba(220,245,255,0.6))" }} />
        <div style={{ position: "absolute", right: 40, top: 30, fontSize: 90, opacity: ice, transform: `rotate(${ice * 20}deg)` }}>❄️</div>
      </div>
      {Array.from({ length: 14 }, (_, i) => (
        <div key={i} style={{ position: "absolute", left: 60 + ((i * 137) % 960), top: ((f * (2 + (i % 3)) + i * 90) % 1000) + 100, fontSize: 26 + (i % 3) * 12, opacity: ice * 0.7 }}>❄</div>
      ))}
      <FocoRig state="drift" size={620} x={540} y={1060} motion={{ breathe: true }} delay={-30} />
    </>
  );
};

const Split: React.FC<SceneProps> = ({ th }) => (
  <>
    <Phone clip={{ src: V, from: 41.0, rate: 2.5 }} w={500} x={290} y={110} tilt={-6} />
    <Chip at={6} x={70} y={300} th={th} icon="✨" text="AI splitting" accent size={42} rot={-5} />
    <Chip at={30} x={640} y={820} th={th} icon="⚡" text="5 tiny steps" size={38} rot={5} />
  </>
);

const Steps: React.FC<SceneProps> = ({ th, cue }) => (
  <>
    <Phone clip={{ src: V, from: 52.4, rate: 0.7 }} w={360} x={50} y={150} tilt={10} />
    {[["🍽️", "Clear the dishes", "clear"], ["🫧", "Load the dishwasher", "load"], ["🧽", "Wipe the counters", "wipe"]].map(([icon, text, w], i) => (
      <StepCard key={i} at={cue(w)} y={250 + i * 200} icon={icon} text={text} th={th} />
    ))}
  </>
);
const StepCard: React.FC<{ at: number; y: number; icon: string; text: string; th: typeof LIGHT }> = ({ at, y, icon, text, th }) => {
  const f = useCurrentFrame();
  const s = useSpring(at, 12, 220);
  const done = useSpring(at + 14, 10, 300);
  if (f < at) return null;
  return (
    <div style={{ position: "absolute", left: 360, top: y, width: 680, padding: "28px 30px", borderRadius: 30, background: th.card, boxShadow: "0 24px 50px rgba(10,5,25,0.16)", display: "flex", alignItems: "center", gap: 22, transform: `translateX(${(1 - s) * -260}px) scale(${0.7 + s * 0.3})`, opacity: Math.min(1, s * 2) }}>
      <Sfx at={0} name="explainer-sfx/pop.wav" vol={0.5} />
      <Sfx at={14} name="explainer-sfx/check.wav" vol={0.3} />
      <span style={{ fontSize: 56 }}>{icon}</span>
      <span style={{ flex: 1, ...font(44, th.ink) }}>{text}</span>
      <span style={{ width: 62, height: 62, borderRadius: 31, background: GREEN, color: "#fff", ...font(38, "#fff"), display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${done})` }}>✓</span>
    </div>
  );
};

const Calendar: React.FC<SceneProps> = ({ th, cue }) => {
  const days = ["MON", "TUE", "WED", "THU", "FRI"];
  const items = [["7:00", "Clear the dishes", cue("every")], ["7:10", "Load the dishwasher", cue("lands")], ["7:20", "Wipe the counters", cue("calendar")]] as const;
  return (
    <>
      <div style={{ position: "absolute", left: 60, top: 170, width: 960, height: 900, borderRadius: 44, background: th.card, border: `2px solid ${th.stroke}`, overflow: "hidden" }}>
        <div style={{ display: "flex", padding: "34px 40px 20px", justifyContent: "space-between", alignItems: "center" }}>
          <span style={font(48, th.ink)}>Wednesday</span>
          <span style={{ ...font(30, th.hl), padding: "8px 20px", borderRadius: 18, background: "rgba(251,146,60,0.14)" }}>📅 Today</span>
        </div>
        <div style={{ display: "flex", padding: "0 40px", gap: 14 }}>
          {days.map((d) => <div key={d} style={{ flex: 1, textAlign: "center", padding: "12px 0", borderRadius: 16, background: d === "WED" ? "#7C3AED" : "transparent", ...font(28, d === "WED" ? "#fff" : th.sub, 700) }}>{d}</div>)}
        </div>
        {[0, 1, 2, 3, 4].map((r) => <div key={r} style={{ position: "absolute", left: 40, right: 40, top: 300 + r * 120, borderTop: `2px dashed ${th.stroke}` }} />)}
        {items.map(([time, text, at], i) => <CalBlock key={i} at={at} y={320 + i * 150} time={time} text={text} />)}
      </div>
    </>
  );
};
const CalBlock: React.FC<{ at: number; y: number; time: string; text: string }> = ({ at, y, time, text }) => {
  const f = useCurrentFrame();
  const s = useSpring(at, 11, 230);
  if (f < at) return null;
  return (
    <div style={{ position: "absolute", left: 40, right: 40, top: y - (1 - s) * 260, display: "flex", alignItems: "center", gap: 26, opacity: Math.min(1, s * 2) }}>
      <Sfx at={0} name="explainer-sfx/pop.wav" vol={0.45} />
      <span style={{ width: 110, ...font(32, "#b8b0cc", 700) }}>{time}</span>
      <div style={{ flex: 1, padding: "26px 30px", borderRadius: 24, background: "linear-gradient(90deg,#7C3AED,#9f67ff)", boxShadow: "0 18px 40px rgba(124,58,237,0.45)", ...font(40, "#fff") }}>{text}</div>
    </div>
  );
};

const Nope: React.FC<SceneProps> = ({ th, cue }) => (
  <>
    <NopeCard at={cue("guilt") + 6} x={70} rot={-6} th={th}>
      <div style={font(40, th.ink)}>Guilt list</div>
      {["Reply to Sam (3 days)", "Laundry", "Dentist form", "Taxes!!"].map((t) => <div key={t} style={{ marginTop: 14, ...font(28, RED, 700) }}>● Overdue · {t}</div>)}
    </NopeCard>
    <NopeCard at={cue("streak") + 6} x={560} rot={5} th={th}>
      <div style={font(40, th.ink)}>Streak</div>
      <div style={{ ...font(170, th.ink), lineHeight: 1.1 }}>🔥0</div>
      <div style={font(30, RED, 700)}>You lost your streak</div>
    </NopeCard>
  </>
);
const NopeCard: React.FC<{ at: number; x: number; rot: number; th: typeof LIGHT; children: React.ReactNode }> = ({ at, x, rot, th, children }) => {
  const f = useCurrentFrame();
  const enter = useSpring(0, 13, 200);
  const stamp = useSpring(at, 14, 420);
  const fly = interpolate(f, [at + 16, at + 30], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: (v) => v * v });
  return (
    <div style={{ position: "absolute", left: x, top: 300, width: 450, height: 560, padding: 40, borderRadius: 36, background: th.card, boxShadow: "0 30px 60px rgba(10,5,25,0.18)", transform: `translateY(${(1 - enter) * 200 + fly * 1400}px) rotate(${rot + fly * 30}deg)` }}>
      <Sfx at={at} name="unstuck-sfx/stamp.wav" vol={0.5} />
      <Sfx at={at + 16} name="explainer-sfx/swipe.wav" vol={0.35} />
      {children}
      {f >= at && <div style={{ position: "absolute", left: 70, top: 200, padding: "6px 30px", border: `10px solid ${RED}`, borderRadius: 20, ...font(110, RED), transform: `rotate(-16deg) scale(${2.4 - stamp * 1.4})`, background: "rgba(255,255,255,0.85)" }}>NOPE</div>}
    </div>
  );
};

const Music: React.FC<SceneProps> = ({ th }) => {
  const f = useCurrentFrame();
  return (
    <>
      {Array.from({ length: 9 }, (_, i) => {
        const p = ((f * 1.4 + i * 37) % 160) / 160;
        return <div key={i} style={{ position: "absolute", left: 120 + ((i * 113) % 840) + Math.sin(f / 10 + i) * 30, top: 1050 - p * 900, fontSize: 50 + (i % 3) * 20, color: i % 2 ? th.hl : "#A78BFA", opacity: Math.sin(p * Math.PI) }}>{i % 2 ? "♪" : "♫"}</div>;
      })}
      <Phone clip={{ src: V, from: 68.2, rate: 1 }} w={500} x={290} y={110} tilt={-5} />
      <Chip at={6} x={60} y={330} th={th} icon="🎧" text="focus music" accent size={42} rot={-5} />
    </>
  );
};

const Timer: React.FC<SceneProps> = ({ th }) => {
  const f = useCurrentFrame();
  const glow = 0.5 + Math.sin(f / 6) * 0.2;
  return (
    <>
      {[0, 30, 60].map((at) => <Sfx key={at} at={at} name="unstuck-sfx/tick.wav" vol={0.5} />)}
      <div style={{ position: "absolute", left: 140, top: 230, width: 800, height: 800, borderRadius: "50%", background: `radial-gradient(circle, rgba(251,146,60,${glow * 0.5}), transparent 65%)` }} />
      <Phone clip={{ src: V, from: 77.0, rate: 1 }} w={500} x={290} y={110} tilt={5} />
      <Chip at={34} x={640} y={330} th={th} icon="▶" text="timer on" size={40} rot={5} sfx="sfx/ding.wav" />
    </>
  );
};

const Done: React.FC<SceneProps> = ({ th }) => (
  <>
    <Sfx at={4} name="explainer-sfx/cash.wav" vol={0.5} />
    <Phone clip={{ src: V, from: 85.0, rate: 1 }} w={500} x={290} y={110} tilt={-4} />
    <Confetti at={4} x={540} y={520} />
    <Chip at={10} x={600} y={300} th={th} icon="✓" text="Kitchen done" accent size={44} rot={6} sfx="explainer-sfx/check.wav" />
  </>
);

const Cta: React.FC<SceneProps> = ({ th }) => {
  const f = useCurrentFrame();
  const n = Math.max(0, Math.min(5, Math.floor((f - 12) / 3)));
  const heart = useSpring(34, 8, 300);
  return (
    <>
      {[0, 1, 2, 3, 4].map((i) => <Sfx key={i} at={12 + i * 3} name="explainer-sfx/key.wav" vol={0.5} />)}
      <Sfx at={34} name="unstuck-sfx/notif.wav" vol={0.45} />
      <div style={{ position: "absolute", left: 90, top: 250, width: 900, padding: "34px 40px", borderRadius: 40, background: th.card, border: `2px solid ${th.stroke}`, display: "flex", alignItems: "center", gap: 28, boxShadow: "0 30px 80px rgba(124,58,237,0.35)" }}>
        <div style={{ width: 100, height: 100, borderRadius: 50, background: "linear-gradient(135deg,#7C3AED,#A78BFA)", ...font(52, "#fff"), display: "flex", alignItems: "center", justifyContent: "center" }}>F</div>
        <div style={{ flex: 1 }}>
          <div style={font(30, th.sub, 700)}>Add a comment...</div>
          <div style={{ ...font(84, th.ink), letterSpacing: 4 }}>{"START".slice(0, n)}<span style={{ opacity: f % 16 < 8 ? 1 : 0, color: th.hl }}>|</span></div>
        </div>
        <div style={{ fontSize: 70, color: "#ff4d6d", transform: `scale(${heart})` }}>♥</div>
      </div>
      <FocoRig state="alignment" size={820} x={540} y={1300} motion={{ breathe: true, bounce: true }} delay={-30} />
    </>
  );
};

const SCENES: Record<string, Scene> = {
  hook: { theme: DARK, enter: "none", caption: 770, View: Hook },
  motivation: { theme: LIGHT, enter: "expand", View: Motivation },
  stairs: { theme: LIGHT, enter: "push", View: Stairs },
  say: { theme: DARK, enter: "expand", View: Say },
  freeze: { theme: DARK, enter: "push", View: Freeze },
  split: { theme: LIGHT, enter: "expand", View: Split },
  steps: { theme: LIGHT, enter: "push", View: Steps },
  calendar: { theme: DARK, enter: "expand", View: Calendar },
  nope: { theme: LIGHT, enter: "expand", View: Nope },
  music: { theme: DARK, enter: "expand", View: Music },
  timer: { theme: DARK, enter: "push", View: Timer },
  done: { theme: LIGHT, enter: "expand", View: Done },
  cta: { theme: DARK, enter: "expand", caption: 500, View: Cta },
};

const CFG: StageCfg = {
  audio: "talkinghead/kitchen2-flow.wav",
  timing: TIMING as StTiming,
  scenes: SCENES,
  highlight: ["ADHD", "MOTIVATION", "SMALLER", "SAY", "FREEZES", "FOCO", "DISHES", "DISHWASHER", "COUNTERS", "CALENDAR", "GUILT", "STREAK", "TINY", "MUSIC", "DONE", "START"],
};

export const KITCHEN2_TOTAL = stageTotal(CFG);
export const Kitchen2: React.FC = () => <Stage cfg={CFG} />;
