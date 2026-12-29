// YouTube thumbnails for "Best To-Do List Apps for ADHD (2026)" in the paper to-do list look (PaperFrames / PaperReview).
// Keywords on the thumbnail: "best to-do list app" + "ADHD". 1280x720. A = keyword headline, B = the list with ticks.
import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { DISPLAY, P, TEXT } from "./PaperFrames";

const ICONS = ["ticktick", "todoist", "things", "mstodo", "goblin", "foconew"];

const Desk: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill style={{ background: `radial-gradient(ellipse at 85% 0%, rgba(124,58,237,0.45), transparent 55%), ${P.desk}` }}>
    <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 8, background: "linear-gradient(90deg, #7C3AED, #A78BFA, #7C3AED)", boxShadow: "0 0 24px rgba(124,58,237,0.9)" }} />
    <div style={{ position: "absolute", left: 34, top: 34, width: 1212, height: 652, background: P.paper, border: "3px solid rgba(167,139,250,0.45)", borderRadius: 18, transform: "rotate(-0.8deg)", overflow: "hidden", boxShadow: "0 24px 60px rgba(0,0,0,0.6)" }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 70, bottom: 0, backgroundImage: "repeating-linear-gradient(to bottom, transparent 0 58px, rgba(167,139,250,0.14) 58px 60px)" }} />
      <div style={{ position: "absolute", left: 40, right: 40, top: 18, height: 18, display: "flex", justifyContent: "space-between" }}>
        {Array.from({ length: 24 }, (_, i) => <div key={i} style={{ width: 18, height: 18, borderRadius: 999, background: P.desk }} />)}
      </div>
      {children}
    </div>
  </AbsoluteFill>
);

const Mark: React.FC<{ children: React.ReactNode; color?: string }> = ({ children, color = P.hiSolid }) => (
  <span style={{ position: "relative", display: "inline-block" }}>
    <span style={{ position: "absolute", left: -12, right: -8, top: "14%", bottom: "6%", background: color, transform: "skew(-6deg) rotate(-1.5deg)", borderRadius: 8 }} />
    <span style={{ position: "relative" }}>{children}</span>
  </span>
);

const H: React.FC<{ size: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ size, children, style }) => (
  <div style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: size, lineHeight: 1, letterSpacing: "-0.03em", textTransform: "uppercase", color: "#fff", whiteSpace: "nowrap", ...style }}>{children}</div>
);

const Fiona: React.FC<{ x: number; y: number; w: number; r: number }> = ({ x, y, w, r }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, padding: "14px 14px 44px", background: "#0a0410", border: "3px solid rgba(167,139,250,0.5)", transform: `rotate(${r}deg)`, boxShadow: "0 20px 50px rgba(0,0,0,0.6)" }}>
    <div style={{ position: "absolute", left: w / 2 - 70, top: -20, width: 140, height: 38, background: P.tape, transform: "rotate(-4deg)" }} />
    <Img src={staticFile("todo-avatar/fiona-still.png")} style={{ width: w - 28, height: (w - 28) * 1.18, objectFit: "cover", objectPosition: "50% 25%", display: "block" }} />
  </div>
);

const Tick: React.FC<{ on: boolean; size?: number }> = ({ on, size = 56 }) => (
  <div style={{ width: size, height: size, borderRadius: 10, background: P.surface, border: "3px solid rgba(167,139,250,0.55)", position: "relative", flex: "none" }}>
    {on && (
      <svg width={size * 1.45} height={size * 1.45} viewBox="0 0 56 56" style={{ position: "absolute", left: -size * 0.05, top: -size * 0.4 }}>
        <path d="M8 30 L22 44 L50 8" fill="none" stroke={P.tick} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    )}
  </div>
);

// A: the search phrase, huge; Fiona; the six icons as the evidence row
const ThumbA: React.FC = () => (
  <Desk>
    <H size={112} style={{ position: "absolute", left: 60, top: 80 }}>Best to-do</H>
    <H size={112} style={{ position: "absolute", left: 60, top: 196 }}>list app</H>
    <H size={128} style={{ position: "absolute", left: 66, top: 330 }}>
      <Mark>for ADHD</Mark>
    </H>
    <div style={{ position: "absolute", left: 64, top: 520, display: "flex", gap: 18 }}>
      {ICONS.map((id) => <Img key={id} src={staticFile(`apps/${id}-icon.png`)} style={{ width: 84, height: 84, borderRadius: 20, boxShadow: "0 10px 24px rgba(0,0,0,0.5)" }} />)}
    </div>
    <Fiona x={880} y={100} w={300} r={4} />
    <div style={{ position: "absolute", left: 900, top: 520, padding: "10px 22px", background: P.tick, color: "#0a0410", fontFamily: DISPLAY, fontWeight: 800, fontSize: 44, transform: "rotate(-4deg)", boxShadow: "0 12px 30px rgba(0,0,0,0.5)" }}>2026</div>
  </Desk>
);

// B: the viewer's list: five ticked, the last one circled; "Which one?" sells the sorting idea
const ThumbB: React.FC = () => (
  <Desk>
    <H size={80} style={{ position: "absolute", left: 60, top: 76 }}>
      <Mark>ADHD</Mark> to-do apps
    </H>
    <div style={{ position: "absolute", left: 64, top: 210, display: "flex", flexDirection: "column", gap: 20 }}>
      {ICONS.map((id, k) => (
        <div key={id} style={{ display: "flex", alignItems: "center", gap: 22, opacity: k === 5 ? 1 : 0.9 }}>
          <Tick on={k < 5} size={46} />
          <Img src={staticFile(`apps/${id}-icon.png`)} style={{ width: 52, height: 52, borderRadius: 13 }} />
          <div style={{ height: 6, width: 200 + ((k * 53) % 90), borderRadius: 3, background: "rgba(167,139,250,0.35)" }} />
        </div>
      ))}
    </div>
    <H size={112} style={{ position: "absolute", left: 440, top: 300, transform: "rotate(-3deg)", color: P.tick }}>Which</H>
    <H size={112} style={{ position: "absolute", left: 440, top: 420, transform: "rotate(-3deg)", color: P.tick }}>one?</H>
    <Fiona x={930} y={180} w={250} r={4} />
  </Desk>
);

// C: the hands-on test video (src/handson): same 5 tasks, 5 apps, with the three tests as the checklist
const HANDS: [string, string][] = [["apps/tweek-icon.svg", "#111"], ["apps/pomofocus-icon.png", ""], ["apps/superprod-icon.svg", "#fff"], ["apps/goblin-icon.png", ""], ["apps/foconew-icon.png", ""]];
const ThumbC: React.FC = () => (
  <Desk>
    <H size={104} style={{ position: "absolute", left: 60, top: 76 }}>Same 5 tasks.</H>
    <H size={134} style={{ position: "absolute", left: 66, top: 190 }}>
      <Mark>5 apps.</Mark>
    </H>
    <div style={{ position: "absolute", left: 64, top: 370, display: "flex", flexDirection: "column", gap: 16 }}>
      {["Add", "Break down", "Start?"].map((t, k) => (
        <div key={t} style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <Tick on={k < 2} size={48} />
          <div style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 52, color: k === 2 ? P.tick : "#fff", textTransform: "uppercase" }}>{t}</div>
        </div>
      ))}
    </div>
    <div style={{ position: "absolute", left: 700, top: 370, display: "grid", gridTemplateColumns: "repeat(3, 124px)", gap: "26px 36px" }}>
      {HANDS.map(([src, tile], k) => (
        <div key={src} style={{ width: 124, height: 124, borderRadius: 28, background: tile || "transparent", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden", transform: `rotate(${k % 2 ? 4 : -4}deg)`, boxShadow: "0 14px 34px rgba(0,0,0,0.55)" }}>
          <Img src={staticFile(src)} style={{ width: tile ? 76 : 124, height: tile ? 76 : 124, objectFit: "contain" }} />
        </div>
      ))}
    </div>
    <div style={{ position: "absolute", left: 830, top: 96, padding: "14px 26px", background: P.tick, color: "#0a0410", fontFamily: DISPLAY, fontWeight: 800, fontSize: 46, transform: "rotate(-4deg)", boxShadow: "0 12px 30px rgba(0,0,0,0.5)" }}>REAL TEST</div>
  </Desk>
);

// D: the timers test video (src/timers): a big running countdown, the 5 icons, the click counter chip
const TIMER_ICONS: [string, string][] = [["apps/visualtimer-icon.png", ""], ["apps/pomodor-icon.png", "#fff"], ["apps/mynoise-icon.png", ""], ["apps/flocus-icon.jpg", ""], ["apps/foconew-icon.png", ""]];
const ThumbD: React.FC = () => (
  <Desk>
    <H size={96} style={{ position: "absolute", left: 60, top: 76 }}>ADHD timers.</H>
    <H size={124} style={{ position: "absolute", left: 66, top: 180 }}>
      <Mark>Tested.</Mark>
    </H>
    <div style={{ position: "absolute", left: 66, top: 360, display: "flex", gap: 20 }}>
      {TIMER_ICONS.map(([src, tile], k) => (
        <div key={src} style={{ width: 104, height: 104, borderRadius: 24, background: tile || "transparent", overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center", transform: `rotate(${k % 2 ? 4 : -4}deg)`, boxShadow: "0 12px 30px rgba(0,0,0,0.55)" }}>
          <Img src={staticFile(src)} style={{ width: tile ? 84 : 104, height: tile ? 84 : 104, objectFit: "cover" }} />
        </div>
      ))}
    </div>
    <div style={{ position: "absolute", left: 66, top: 510, display: "flex", alignItems: "center", gap: 18 }}>
      <Tick on size={50} />
      <div style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 50, color: P.tick, textTransform: "uppercase" }}>Which gets you started?</div>
    </div>
    <div style={{ position: "absolute", left: 790, top: 110, width: 360, height: 360, borderRadius: "50%", background: "conic-gradient(#FB923C 0 72%, rgba(167,139,250,0.18) 72% 100%)", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 0 60px rgba(124,58,237,0.5)", transform: "rotate(3deg)" }}>
      <div style={{ width: 290, height: 290, borderRadius: "50%", background: "#140a26", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: DISPLAY, fontWeight: 800, fontSize: 96, color: "#fff" }}>24:56</div>
    </div>
    <div style={{ position: "absolute", left: 860, top: 70, padding: "12px 24px", background: P.tick, color: "#0a0410", fontFamily: DISPLAY, fontWeight: 800, fontSize: 40, transform: "rotate(-4deg)", boxShadow: "0 12px 30px rgba(0,0,0,0.5)" }}>REAL TEST</div>
  </Desk>
);

export const PaperThumb: React.FC<{ v: "A" | "B" | "C" | "D" }> = ({ v }) => (v === "A" ? <ThumbA /> : v === "B" ? <ThumbB /> : v === "C" ? <ThumbC /> : <ThumbD />);
