// "Best ADHD Apps (2026)" style frames: one ADHD day, each stuck moment rescued by one app.
// 3 stills for Adi to approve the look before the full build: stuck moment / app scene / FOCO scene.
import React from "react";
import { AbsoluteFill, Img, Sequence, interpolate, staticFile, useCurrentFrame, Easing } from "remotion";
import { Video } from "@remotion/media";
import { BODY, BODY_STACK, C, CAP, HEAD } from "../Composition";
import { Cut, pop, popStyle } from "../unstuck/UnstuckRank";
import { FocoRig } from "../foco/FocoRig";

// time of day -> light tint (morning gold, midday clear, evening violet, night deep)
const TINT: Record<string, string> = {
  morning: "rgba(251,176,90,0.22)",
  midday: "rgba(255,255,255,0.0)",
  evening: "rgba(124,58,237,0.28)",
  night: "rgba(10,4,30,0.55)",
};
const STOPS = ["7:00", "9:00", "11:00", "14:00", "16:00", "19:00", "21:00", "23:00"];

// analog clock face
const Clock: React.FC<{ h: number; m: number; size: number }> = ({ h, m, size }) => {
  const r = size / 2;
  const ha = ((h % 12) + m / 60) * 30, ma = m * 6;
  return (
    <svg width={size} height={size}>
      <circle cx={r} cy={r} r={r - 3} fill="#fff" stroke={C.primary} strokeWidth={5} />
      {Array.from({ length: 12 }, (_, i) => (
        <line key={i} x1={r} y1={7} x2={r} y2={i % 3 ? 12 : 16} stroke="#3b2a5c" strokeWidth={i % 3 ? 2 : 4} transform={`rotate(${i * 30} ${r} ${r})`} />
      ))}
      <line x1={r} y1={r} x2={r} y2={r * 0.45} stroke="#14081f" strokeWidth={6} strokeLinecap="round" transform={`rotate(${ha} ${r} ${r})`} />
      <line x1={r} y1={r} x2={r} y2={r * 0.2} stroke={C.primary} strokeWidth={4} strokeLinecap="round" transform={`rotate(${ma} ${r} ${r})`} />
      <circle cx={r} cy={r} r={6} fill={C.celebrate} />
    </svg>
  );
};

// top bar: clock + time + the day as a track of stops (where we are in the day)
const DayBar: React.FC<{ time: string; label: string; stop: number; from?: string; fromStop?: number }> = ({ time, label, stop, from, fromStop }) => {
  const f = useCurrentFrame();
  const k = interpolate(f, [0, 18], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });
  const toMin = (t: string) => { const [a, b] = t.split(":").map(Number); return a * 60 + b; };
  const cur = Math.round(toMin(from ?? time) + (toMin(time) - toMin(from ?? time)) * k);
  const h = Math.floor(cur / 60), m = cur % 60;
  const shown = `${h}:${String(m).padStart(2, "0")}`;
  const st = (fromStop ?? stop) + (stop - (fromStop ?? stop)) * k;
  const lab = interpolate(f, [12, 24], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", top: 44, left: 60, right: 60, display: "flex", alignItems: "center", gap: 28 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 18, padding: "10px 28px 10px 10px", borderRadius: 999, background: "rgba(8,4,16,0.78)", border: "2px solid rgba(167,139,250,0.35)", backdropFilter: "blur(8px)" }}>
        <Clock h={h} m={m} size={84} />
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontFamily: HEAD, fontWeight: 800, fontSize: 46, color: "#fff", lineHeight: 1 }}>{shown} <span style={{ fontSize: 26, color: C.muted }}>{h < 12 ? "AM" : "PM"}</span></div>
          <div style={{ fontFamily: BODY, fontWeight: 700, fontSize: 22, color: C.celebrate, letterSpacing: 1, opacity: lab, transform: `translateX(${(1 - lab) * 20}px)` }}>{label}</div>
        </div>
      </div>
      <div style={{ flex: 1, position: "relative", height: 40, display: "flex", alignItems: "center" }}>
        <div style={{ position: "absolute", left: 0, right: 0, height: 6, borderRadius: 6, background: "rgba(255,255,255,0.22)" }} />
        <div style={{ position: "absolute", left: 0, width: `${(st / (STOPS.length - 1)) * 100}%`, height: 6, borderRadius: 6, background: `linear-gradient(90deg, ${C.celebrate}, ${C.primary2})` }} />
        {STOPS.map((s, i) => (
          <div key={s} style={{ position: "absolute", left: `${(i / (STOPS.length - 1)) * 100}%`, transform: "translateX(-50%)", display: "flex", flexDirection: "column", alignItems: "center" }}>
            <div style={{ width: i === stop ? 26 : 14, height: i === stop ? 26 : 14, borderRadius: 99, background: i <= st + 0.01 ? (i === stop ? C.celebrate : C.primary2) : "rgba(255,255,255,0.35)", border: i === stop ? "4px solid #fff" : "none", boxShadow: i === stop ? `0 0 ${18 + 10 * Math.sin(f / 6)}px rgba(251,146,60,0.9)` : "none", transform: i === stop ? `scale(${0.6 + 0.4 * k})` : undefined }} />
          </div>
        ))}
      </div>
    </div>
  );
};

// VSL caption: 3 words, the spoken one in a purple pill
const Caption: React.FC<{ chunks: string[][]; start?: number; per?: number; y?: number }> = ({ chunks, start = 14, per = 9, y = 900 }) => {
  const f = useCurrentFrame();
  const idx = Math.floor((f - start) / per);
  if (idx < 0) return null;
  let n = idx, c = 0;
  while (c < chunks.length - 1 && n >= chunks[c].length) { n -= chunks[c].length; c++; }
  const words = chunks[c], on = Math.min(n, words.length - 1);
  const q = pop(f, start + chunks.slice(0, c).reduce((a, x) => a + x.length, 0) * per, 14);
  return (
  <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center", gap: 22, transform: `translateY(${(1 - q) * 18}px)`, opacity: Math.min(1, q * 1.6) }}>
    {words.map((w, i) => (
      <span key={i} style={{ fontFamily: CAP, fontWeight: 900, fontSize: 70, textTransform: "uppercase", letterSpacing: -1, color: "#fff", padding: i === on ? "2px 22px" : "2px 0", borderRadius: 18, background: i === on ? C.primary : "transparent", WebkitTextStroke: i === on ? "0" : "10px #07030d", paintOrder: "stroke fill", boxShadow: i === on ? "0 10px 40px rgba(124,58,237,0.6)" : "none" }}>
        {w}
      </span>
    ))}
  </div>
  );
};

const Broll: React.FC<{ src: string; blur?: number; dim?: number; tint: string; trim?: number }> = ({ src, blur = 0, dim = 0.25, tint, trim = 0 }) => {
  const f = useCurrentFrame();
  return (
  <AbsoluteFill>
    <Video src={staticFile(src)} trimBefore={trim * 30} muted style={{ width: "100%", height: "100%", objectFit: "cover", filter: blur ? `blur(${blur}px) saturate(1.1)` : undefined, transform: `scale(${(blur ? 1.08 : 1) + f * 0.0006})` }} />
    <AbsoluteFill style={{ background: tint }} />
    <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(4,2,8,${dim + 0.35}) 0%, rgba(4,2,8,${dim}) 30%, rgba(4,2,8,${dim}) 62%, rgba(4,2,8,${dim + 0.55}) 100%)` }} />
  </AbsoluteFill>
  );
};

// 1) THE STUCK MOMENT, real footage
const Stuck: React.FC = () => {
  const f = useCurrentFrame();
  const mins = Math.min(72, 58 + Math.floor(f / 6));
  return (
  <AbsoluteFill style={{ background: C.bg }}>
    <Broll src="bestapps/stuck-laptop.mp4" trim={2} tint={TINT.midday} dim={0.12} />
    <DayBar from="7:00" fromStop={0} time="9:00" stop={1} label="THE EMAIL YOU'VE BEEN AVOIDING" />
    <div style={{ position: "absolute", left: 1150, top: 420, ...popStyle(f, 16, -4) }}>
      <div style={{ display: "flex", alignItems: "center", gap: 18, padding: "20px 30px", borderRadius: 24, background: "#fff", boxShadow: "0 30px 80px rgba(0,0,0,0.45)", transform: `rotate(-4deg) translateX(${f > 60 ? Math.sin(f * 1.7) * 3 : 0}px)` }}>
        <div style={{ width: 34, height: 34, borderRadius: 10, border: `4px solid ${C.primary}` }} />
        <div style={{ fontFamily: BODY_STACK, fontWeight: 800, fontSize: 40, color: "#14081f" }}>Write that email</div>
        <div style={{ fontFamily: BODY_STACK, fontSize: 40 }}>😶</div>
      </div>
    </div>
    <div style={{ position: "absolute", left: 1190, top: 540, fontFamily: BODY, fontWeight: 700, fontSize: 28, color: "#fff", padding: "8px 20px", borderRadius: 999, background: "rgba(239,68,68,0.85)", ...popStyle(f, 30) }}>open for 1 hr {mins - 60} min</div>
    <Caption chunks={[["STARING", "AT", "IT"], ["FOR", "AN", "HOUR"]]} start={18} per={10} />
  </AbsoluteFill>
  );
};

// 2) AN APP SCENE: phone with the app's own store screenshot over the blurred moment
const AppScene: React.FC = () => {
  const f = useCurrentFrame();
  return (
  <AbsoluteFill style={{ background: C.bg }}>
    <Broll src="bestapps/morning-late.mp4" blur={18} tint={TINT.morning} dim={0.35} />
    <DayBar time="7:00" stop={0} from="6:30" fromStop={0} label="WHERE DID THE MORNING GO?" />
    <div style={{ position: "absolute", left: 220, top: 190, ...popStyle(f, 10, -8) }}>
      <Img src={staticFile("bestapps/tiimo-phone.png")} style={{ height: 820, transform: "rotate(-3deg)", filter: "drop-shadow(0 50px 80px rgba(0,0,0,0.6))" }} />
    </div>
    <div style={{ position: "absolute", left: 760, top: 230, width: 1000, display: "flex", flexDirection: "column", gap: 26 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 26, ...popStyle(f, 20, 3) }}>
        <Img src={staticFile("apps/tiimo-icon.png")} style={{ width: 120, height: 120, borderRadius: 28, boxShadow: "0 16px 40px rgba(0,0,0,0.5)" }} />
        <div>
          <div style={{ fontFamily: HEAD, fontWeight: 800, fontSize: 96, color: "#fff", lineHeight: 1 }}>Tiimo</div>
          <div style={{ fontFamily: BODY, fontWeight: 700, fontSize: 32, color: C.celebrate }}>BEST FOR: SEEING YOUR DAY</div>
        </div>
      </div>
      {["Your day as a color-coded timeline", "AI Co-planner breaks tasks into steps", "A countdown on every task"].map((t, i) => (
        <div key={t} style={{ alignSelf: "flex-start", marginLeft: i * 28, display: "flex", alignItems: "center", gap: 16, padding: "16px 28px", borderRadius: 20, background: "rgba(8,4,16,0.72)", border: "2px solid rgba(167,139,250,0.35)", fontFamily: BODY_STACK, fontWeight: 700, fontSize: 36, color: "#fff", ...popStyle(f, 40 + i * 16, 2) }}>
          <span style={{ color: C.green, fontSize: 36 }}>✓</span>{t}
        </div>
      ))}
    </div>
    <Caption chunks={[["TIIMO", "SHOWS", "YOUR"], ["DAY", "AS", "A"], ["TIMELINE"]]} start={14} per={9} />
  </AbsoluteFill>
  );
};

// 3) FOCO: task breaks into steps -> lands in the calendar -> FOCO sits with you in focus (music)
const FocoScene: React.FC = () => {
  const f = useCurrentFrame();
  const P = [["s5-3", 640, 430, 600, -4, "1  Tiny steps", 10], ["s4-2", 600, 900, 610, 2, "2  Lands in your day", 40], ["s6-4", 640, 1370, 600, 4, "3  FOCO focuses with you", 70]] as const;
  return (
  <AbsoluteFill style={{ background: "radial-gradient(circle at 70% 30%, #2d1257 0%, #120724 45%, #040208 100%)" }}>
    <Broll src="bestapps/stuck-laptop.mp4" trim={8} blur={26} tint={TINT.evening} dim={0.55} />
    <DayBar from="9:00" fromStop={1} time="9:05" stop={1} label="FOCO: FIRST STEP, NOT THE WHOLE EMAIL" />
    {P.map(([n, h, cx, cy, tilt, t, at]) => (
      <React.Fragment key={n}>
        <div style={{ position: "absolute", inset: 0, ...popStyle(f, at, tilt * 3) }}>
          <Cut n={n} h={h} cx={cx} cy={cy} pad={30} style={{ transform: `rotate(${tilt}deg)` }} />
        </div>
        <div style={{ position: "absolute", top: 196, left: cx - 230, width: 460, textAlign: "center", fontFamily: BODY, fontWeight: 800, fontSize: 30, color: "#fff", ...popStyle(f, at + 6, 0, 0) }}>
          <span style={{ padding: "8px 20px", borderRadius: 999, background: "rgba(124,58,237,0.55)", border: `2px solid ${C.primary2}` }}>{t}</span>
        </div>
      </React.Fragment>
    ))}
    <div style={{ position: "absolute", left: 1540, top: 300, ...popStyle(f, 92, -10) }}>
      <div style={{ padding: "10px 22px", borderRadius: 999, background: "rgba(251,146,60,0.9)", fontFamily: BODY_STACK, fontWeight: 800, fontSize: 28, color: "#fff", transform: "rotate(-5deg)" }}>🎵 Jazzy</div>
    </div>
    <FocoRig state="focus" size={250} x={1745} y={1035} delay={80} motion={{ breathe: true, glow: true }} />
    <Caption chunks={[["ONE", "TINY", "STEP,"], ["RIGHT", "IN", "YOUR DAY,"], ["AND", "FOCO", "SITS"], ["WITH", "YOU"]]} start={12} per={9} y={930} />
  </AbsoluteFill>
  );
};

// fade + slight zoom between scenes
const Xfade: React.FC<{ len: number; children: React.ReactNode }> = ({ len, children }) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [0, 8, len - 8, len], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return <AbsoluteFill style={{ opacity: o }}>{children}</AbsoluteFill>;
};
const SC: [React.FC, number][] = [[AppScene, 135], [Stuck, 120], [FocoScene, 165]];
export const BA_PREVIEW_TOTAL = SC.reduce((a, [, l]) => a + l, 0);
export const BestAppsPreview: React.FC = () => {
  let at = 0;
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      {SC.map(([S, len], i) => { const from = at; at += len; return <Sequence key={i} from={from} durationInFrames={len}><Xfade len={len}><S /></Xfade></Sequence>; })}
    </AbsoluteFill>
  );
};

export const BestAppsFrame: React.FC<{ which: "stuck" | "app" | "foco" }> = ({ which }) =>
  which === "stuck" ? <Stuck /> : which === "app" ? <AppScene /> : <FocoScene />;
