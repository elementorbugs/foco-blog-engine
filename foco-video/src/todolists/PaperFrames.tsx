// Style frames for the "paper to-do list" direction (taste skill: page-is-the-object, Rokkitt / Literata, bone + chocolate,
// FOCO purple only as the highlighter). The idea: the viewer's own paper to-do list is the stage; every chapter is one line
// on it, and each app fixes its line. Four stills to approve before the TodoReview video is rebuilt in this look.
import React from "react";
import { AbsoluteFill, Img, continueRender, delayRender, staticFile } from "remotion";

// FOCO tokens: near-black desk with the purple glow, the sheet is a lifted purple card, lilac rules, purple marker, orange ticks.
export const P = { desk: "#040208", paper: "linear-gradient(160deg, #150a26 0%, #1a0a2e 55%, #22103d 100%)", surface: "rgba(167,139,250,0.16)", ink: "#FFFFFF", muted: "#B8B0CC", hi: "rgba(124,58,237,0.85)", hiSolid: "#7C3AED", tick: "#FB923C", tape: "rgba(167,139,250,0.55)" };
export const DISPLAY = "Sora", TEXT = "Poppins";

const fontHandle = delayRender("paper fonts");
Promise.all([
  new FontFace(DISPLAY, `url(${staticFile("fonts/Sora-ExtraBold.ttf")})`, { weight: "800" }).load(),
  new FontFace(TEXT, `url(${staticFile("fonts/Poppins-Bold.ttf")})`, { weight: "700" }).load(),
]).then((fs) => { fs.forEach((f) => document.fonts.add(f)); continueRender(fontHandle); }).catch(() => continueRender(fontHandle));

export const LIST: [string, string, string][] = [
  ["It lives in five apps.", "TickTick", "ticktick"],
  ["I forget it instantly.", "Todoist", "todoist"],
  ["Busy lists stress me out.", "Things 3", "things"],
  ["I just want it simple.", "Microsoft To Do", "mstodo"],
  ["It's too big to look at.", "Goblin Tools", "goblin"],
  ["I have the list. I still can't start.", "FOCO", "foconew"],
];

export const RULE = 78; // ruled-line spacing on the sheet
// The notepad sheet: a filled panel with spiral holes along the top and faint ruled lines (the object's own lines).
const Sheet: React.FC<{ children: React.ReactNode; tilt?: number }> = ({ children, tilt = -0.5 }) => (
  <AbsoluteFill style={{ background: `radial-gradient(ellipse at 85% 0%, rgba(124,58,237,0.35), transparent 55%), radial-gradient(ellipse at 0% 100%, rgba(167,139,250,0.12), transparent 50%), ${P.desk}` }}>
    <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 6, background: "linear-gradient(90deg, #7C3AED, #A78BFA, #7C3AED)", boxShadow: "0 0 24px rgba(124,58,237,0.9)" }} />
    <div style={{ position: "absolute", left: 96, top: 54, width: 1728, height: 990, background: P.paper, border: "2px solid rgba(167,139,250,0.4)", borderRadius: 20, boxShadow: "0 30px 80px rgba(0,0,0,0.6), 0 0 60px rgba(124,58,237,0.25)", transform: `rotate(${tilt}deg)`, overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 150, bottom: 0, backgroundImage: `repeating-linear-gradient(to bottom, transparent 0 ${RULE - 2}px, rgba(167,139,250,0.14) ${RULE - 2}px ${RULE}px)` }} />
      <div style={{ position: "absolute", left: 60, right: 60, top: 26, height: 22, display: "flex", justifyContent: "space-between" }}>
        {Array.from({ length: 30 }, (_, i) => <div key={i} style={{ width: 22, height: 22, borderRadius: 999, background: P.desk }} />)}
      </div>
      {children}
    </div>
  </AbsoluteFill>
);

// A marker swipe behind a line of text: purple, slightly skewed, like a real highlighter pass.
const Hi: React.FC<{ children: React.ReactNode; on?: boolean }> = ({ children, on = true }) => (
  <span style={{ position: "relative", display: "inline-block" }}>
    {on && <span style={{ position: "absolute", left: -10, right: -4, top: "18%", bottom: "8%", background: P.hi, transform: "skew(-6deg) rotate(-0.8deg)", borderRadius: 6 }} />}
    <span style={{ position: "relative" }}>{children}</span>
  </span>
);

const Box: React.FC<{ done?: boolean }> = ({ done }) => (
  <div style={{ width: 40, height: 40, background: P.surface, border: "2px solid rgba(167,139,250,0.45)", borderRadius: 8, flex: "none", position: "relative" }}>
    {done && <svg width={56} height={56} viewBox="0 0 56 56" style={{ position: "absolute", left: -2, top: -14 }}><path d="M8 30 L22 44 L50 8" fill="none" stroke={P.tick} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" /></svg>}
  </div>
);

const Tape: React.FC<{ x: number; y: number; r: number; w?: number }> = ({ x, y, r, w = 180 }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: 46, background: P.tape, transform: `rotate(${r}deg)`, zIndex: 3 }} />
);

// Fiona as a Polaroid taped to the sheet (the presenter clip will play inside it).
const Polaroid: React.FC<{ x: number; y: number; w: number; r: number; caption: string }> = ({ x, y, w, r, caption }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, padding: "18px 18px 0", background: "#0a0410", border: "2px solid rgba(167,139,250,0.4)", transform: `rotate(${r}deg)`, boxShadow: "0 18px 40px rgba(20,12,8,0.35)" }}>
    <Tape x={w / 2 - 90} y={-26} r={-3} />
    <Img src={staticFile("todo-avatar/fiona-still.png")} style={{ width: w - 36, height: (w - 36) * 1.12, objectFit: "cover", objectPosition: "50% 30%", display: "block" }} />
    <div style={{ fontFamily: TEXT, fontWeight: 700, fontSize: 28, color: P.muted, padding: "14px 4px 22px" }}>{caption}</div>
  </div>
);

const H: React.FC<{ size: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ size, children, style }) => (
  <div style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: size, lineHeight: 0.98, letterSpacing: "-0.02em", textTransform: "uppercase", color: P.ink, ...style }}>{children}</div>
);

// A: the hook, the whole list on one sheet
const FrameHook: React.FC = () => (
  <Sheet>
    <H size={138} style={{ position: "absolute", left: 110, top: 128, whiteSpace: "nowrap" }}>Where does your<br />list break?</H>
    <div style={{ position: "absolute", left: 110, top: 476, display: "flex", flexDirection: "column" }}>
      {LIST.map(([t], i) => (
        <div key={t} style={{ height: RULE, display: "flex", alignItems: "center", gap: 30 }}>
          <Box />
          <div style={{ fontFamily: TEXT, fontWeight: 700, fontSize: 40, color: P.ink }}>{i === 5 ? <Hi>{t}</Hi> : t}</div>
        </div>
      ))}
    </div>
    <Polaroid x={1250} y={370} w={400} r={3.5} caption="Six apps. One list." />
  </Sheet>
);

// B: a chapter card, the line being fixed is highlighted and the app is written next to it
const FrameChapter: React.FC = () => (
  <Sheet tilt={0.4}>
    <H size={176} style={{ position: "absolute", left: 104, top: 200, width: 1120 }}><Hi>It lives in</Hi><br /><Hi>five apps.</Hi></H>
    <div style={{ position: "absolute", left: 110, top: 720, display: "flex", alignItems: "center", gap: 34 }}>
      <Img src={staticFile("apps/ticktick-icon.png")} style={{ width: 132, height: 132, borderRadius: 30 }} />
      <div>
        <div style={{ fontFamily: TEXT, fontWeight: 700, fontSize: 36, color: P.muted }}>The fix</div>
        <H size={110}>TickTick</H>
      </div>
    </div>
    <Polaroid x={1260} y={150} w={400} r={-3} caption="“First: your tasks are everywhere.”" />
  </Sheet>
);

// C: an app segment, the real screenshot taped on, notes written beside it
const FrameApp: React.FC = () => (
  <Sheet tilt={-0.3}>
    <H size={150} style={{ position: "absolute", left: 110, top: 128 }}>TickTick</H>
    <div style={{ position: "absolute", left: 114, top: 312, width: 860, fontFamily: TEXT, fontWeight: 700, fontSize: 44, lineHeight: `${RULE}px`, color: P.ink }}>
      Tasks, a calendar, habits and a focus timer, <Hi>in one app</Hi>. One place to check.
    </div>
    <div style={{ position: "absolute", left: 114, top: 312 + RULE * 4, width: 1010 }}>
      <div style={{ display: "flex", gap: 22, alignItems: "baseline", fontFamily: TEXT, fontWeight: 700, fontSize: 34, lineHeight: `${RULE}px`, color: P.ink }}>
        <span style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 44, textTransform: "uppercase", whiteSpace: "nowrap", width: 300, flex: "none", color: "#A78BFA" }}>Best for</span> one app instead of four
      </div>
      <div style={{ display: "flex", gap: 22, alignItems: "baseline", fontFamily: TEXT, fontWeight: 700, fontSize: 34, lineHeight: `${RULE}px`, color: P.ink }}>
        <span style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 44, textTransform: "uppercase", whiteSpace: "nowrap", width: 300, flex: "none", color: P.tick }}>Watch out</span> organizing becomes the hobby
      </div>
    </div>
    <div style={{ position: "absolute", left: 1150, top: 120, width: 470, transform: "rotate(2.5deg)", boxShadow: "0 22px 50px rgba(20,12,8,0.35)" }}>
      <Tape x={150} y={-24} r={2} />
      <Img src={staticFile("apps/ticktick-2.png")} style={{ width: 470, display: "block" }} />
    </div>
  </Sheet>
);

// D: the recap, ticked off like a finished list, each line answered by its app
const FrameRecap: React.FC = () => (
  <Sheet tilt={0.3}>
    <H size={128} style={{ position: "absolute", left: 110, top: 150, whiteSpace: "nowrap" }}>Which one is yours?</H>
    <div style={{ position: "absolute", left: 110, right: 90, top: 330, display: "flex", flexDirection: "column" }}>
      {LIST.map(([t, app, id], i) => (
        <div key={t} style={{ height: RULE + 10, display: "grid", gridTemplateColumns: "70px 1fr 90px 520px", alignItems: "center" }}>
          <Box done />
          <div style={{ fontFamily: TEXT, fontWeight: 700, fontSize: 40, color: P.ink }}>{i === 5 ? <Hi>{t}</Hi> : t}</div>
          <Img src={staticFile(`apps/${id}-icon.png`)} style={{ width: 62, height: 62, borderRadius: 15 }} />
          <H size={50} style={{ whiteSpace: "nowrap" }}>{app}</H>
        </div>
      ))}
    </div>
  </Sheet>
);

export const PAPER_FRAMES = [FrameHook, FrameChapter, FrameApp, FrameRecap];
export const PaperFrame: React.FC<{ n: number }> = ({ n }) => {
  const F = PAPER_FRAMES[n];
  return <F />;
};
