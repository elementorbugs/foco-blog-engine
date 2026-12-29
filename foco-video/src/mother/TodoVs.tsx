// "My to-do list vs. what I actually did" mom trend (Adi, 2026-11-18). No music, SFX only.
// Footage: Pexels (free). Plan = Sam Lion 6000432 (writing her list on the couch, cat).
// Day = ArtHouse Studio 7292495, kaboompics 6170529, Ivan S 8502734, Max Vakhtbovych 7394191.
// Beat: her neat 5-item list -> VS -> fast real-life montage while 12 done things pile up with checks,
// the list shrinks to a sticky note with 0 checks -> "0/5 on the list. 12 things done." -> "Not lazy. Busy all day."
// -> TRY FOCO card (shared with ImAMother). Validating, zero shame: she did a LOT, just not the list.
import React, { useState } from "react";
import { AbsoluteFill, Audio, OffthreadVideo, Sequence, continueRender, delayRender, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import { FONT, FocoEndCard, TAP1, TAP2 } from "./ImAMother";

const FPS = 30;
const s2f = (s: number) => Math.round(s * FPS);

const TODO = ["Answer emails", "Laundry", "Gym", "Finish the project", "Call mom"];
const DID = [
  "Made breakfast (twice)", "Found the other shoe", "Signed a permission slip", "Cleaned up spilled juice",
  "Answered \"why?\" 40 times", "Wiped the same table 6x", "Snack. Snack. Snack.", "Packed 2 lunch boxes",
  "Bath time negotiations", "Rescued a toy from the couch", "Booked the dentist", "Kept 3 humans alive",
];

const VS = s2f(4.6);                 // VS slam, cut to the day
const DAY = VS + s2f(0.6);           // montage + done list
const DID_AT: number[] = [];
{ let t = DAY + s2f(0.5), g = 0.95; for (let i = 0; i < DID.length; i++) { DID_AT.push(Math.round(t)); t += g * FPS; g = Math.max(0.5, g * 0.94); } }
const SCORE = DID_AT[DID_AT.length - 1] + s2f(1.4); // "0/5 vs 12"
const LINE = SCORE + s2f(2.2);                      // "Not lazy. Busy all day."
const CARD = LINE + s2f(2.0);
export const TODO_TOTAL = CARD + s2f(4.6);

// montage cuts (each clip 30fps, 1080x1920)
const CLIPS = [
  { file: "7292495", from: 0.3 }, { file: "6170529", from: 1.0 }, { file: "8502734", from: 2.0 }, { file: "7394191", from: 3.0 },
  { file: "7292495", from: 4.5 }, { file: "6170529", from: 6.0 },
];
const CUT = Math.ceil((SCORE - DAY) / CLIPS.length) + 1;

const stroke = (px: number): React.CSSProperties => ({ color: "#fff", WebkitTextStroke: `${px}px #000`, paintOrder: "stroke fill" });
const sp = (t: number, k = 200) => spring({ frame: t, fps: FPS, config: { damping: 13, stiffness: k } });

const Box: React.FC<{ checked?: boolean; size: number }> = ({ checked, size }) => (
  <div style={{ width: size, height: size, borderRadius: size * 0.28, border: `${Math.max(3, size * 0.1)}px solid ${checked ? "#22C55E" : "#9b92ad"}`,
    background: checked ? "#22C55E" : "transparent", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
    {checked && <svg width={size * 0.8} height={size * 0.8} viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="#fff" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" /></svg>}
  </div>
);

// the to-do list: a big notes card while she plans, then a small sticky note top-right during the day
const TodoCard: React.FC<{ f: number }> = ({ f }) => {
  const shrink = interpolate(sp(f - DAY, 160), [0, 1], [0, 1]);
  const big = { x: 90, y: 760, w: 840, scale: 1 }, small = { x: 690, y: 1205, w: 840, scale: 0.3 };
  const x = interpolate(shrink, [0, 1], [big.x, small.x]), y = interpolate(shrink, [0, 1], [big.y, small.y]);
  const sc = interpolate(shrink, [0, 1], [big.scale, small.scale]);
  const fade = interpolate(f, [SCORE - 2, SCORE + 6], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const enter = sp(f, 220);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: big.w, transformOrigin: "top left", transform: `scale(${sc * interpolate(enter, [0, 1], [0.85, 1])}) rotate(${-1.5 * (1 - shrink) + 3 * shrink}deg)`,
      opacity: enter * fade, background: "#FFFBEA", borderRadius: 34, padding: "34px 44px 30px", boxShadow: "0 18px 50px rgba(0,0,0,0.35)", fontFamily: FONT }}>
      <div style={{ fontWeight: 900, fontSize: 70, color: "#111", letterSpacing: -1 }}>MY TO-DO LIST</div>
      <div style={{ height: 6, width: 170, background: "#7C3AED", borderRadius: 3, margin: "8px 0 18px" }} />
      {TODO.map((item, i) => {
        const at = s2f(0.5) + i * s2f(0.45);
        const a = sp(f - at, 240);
        return (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 22, height: 78, opacity: f < at ? 0 : a, transform: `translateX(${interpolate(a, [0, 1], [-30, 0])}px)` }}>
            <Box size={46} />
            <div style={{ fontWeight: 700, fontSize: 52, color: "#222" }}>{item}</div>
          </div>
        );
      })}
    </div>
  );
};

const DidList: React.FC<{ f: number }> = ({ f }) => {
  if (f < DAY) return null;
  const fade = interpolate(f, [SCORE - 2, SCORE + 6], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const h = sp(f - DAY, 220);
  return (
    <div style={{ position: "absolute", left: 40, top: 286, fontFamily: FONT, opacity: fade }}>
      <div style={{ display: "inline-block", fontWeight: 900, fontSize: 50, background: "#7C3AED", color: "#fff", padding: "8px 20px", borderRadius: 14, transform: `scale(${h})`, transformOrigin: "left center" }}>WHAT I ACTUALLY DID</div>
      <div style={{ marginTop: 16 }}>
        {DID.map((item, i) => {
          const t = f - DID_AT[i];
          if (t < 0) return null;
          const a = sp(t, 260);
          return (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 10, transform: `scale(${interpolate(a, [0, 1], [0.6, 1])})`, transformOrigin: "left center", opacity: a }}>
              <div style={{ display: "flex", alignItems: "center", gap: 14, background: "#fff", borderRadius: 14, padding: "6px 18px 6px 10px", boxShadow: "0 6px 16px rgba(0,0,0,0.25)" }}>
                <Box size={36} checked={t > 3} />
                <div style={{ fontWeight: 800, fontSize: 38, color: "#111", whiteSpace: "nowrap" }}>{item}</div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const VsSlam: React.FC<{ f: number }> = ({ f }) => {
  const t = f - VS;
  if (t < 0 || t > s2f(1.0)) return null;
  const a = sp(t, 320);
  const out = interpolate(t, [s2f(0.75), s2f(1.0)], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", background: `rgba(0,0,0,${0.35 * out})` }}>
      <div style={{ ...stroke(14), fontFamily: FONT, fontWeight: 900, fontSize: 300, color: "#A78BFA", marginTop: -620, opacity: out, transform: `scale(${interpolate(a, [0, 1], [2.4, 1])}) rotate(-6deg)` }}>VS</div>
    </AbsoluteFill>
  );
};

const Score: React.FC<{ f: number }> = ({ f }) => {
  if (f < SCORE || f >= CARD + 6) return null;
  const dim = interpolate(f, [SCORE, SCORE + 8], [0, 0.66], { extrapolateRight: "clamp" });
  const out = interpolate(f, [CARD - 2, CARD + 6], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const a = sp(f - SCORE - 4), b = sp(f - SCORE - 16), c = sp(f - LINE, 180);
  const firstOut = interpolate(f, [LINE - 6, LINE], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const big: React.CSSProperties = { ...stroke(8), fontFamily: FONT, fontWeight: 900, textAlign: "center", lineHeight: 1.1 };
  return (
    <AbsoluteFill style={{ background: `rgba(0,0,0,${dim})`, opacity: out }}>
      <div style={{ position: "absolute", top: 520, width: 1000, left: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 34, opacity: firstOut }}>
        <div style={{ ...big, fontSize: 84, opacity: a, transform: `scale(${interpolate(a, [0, 1], [0.6, 1])})` }}>On my list: <span style={{ color: "#FCA5A5" }}>0/5</span></div>
        <div style={{ ...big, fontSize: 84, opacity: b, transform: `scale(${interpolate(b, [0, 1], [0.6, 1])})` }}>Actually done: <span style={{ color: "#86EFAC" }}>12</span></div>
      </div>
      {f >= LINE && (
        <div style={{ position: "absolute", top: 560, width: 1000, left: 0, display: "flex", justifyContent: "center" }}>
          <div style={{ ...big, fontSize: 104, width: 860, opacity: c, transform: `scale(${interpolate(c, [0, 1], [0.6, 1])})` }}>Not lazy.<br /><span style={{ color: "#C4B5FD" }}>Busy all day.</span></div>
        </div>
      )}
    </AbsoluteFill>
  );
};

export const TodoVs: React.FC = () => {
  const f = useCurrentFrame();
  const [h] = useState(() => delayRender("todo font"));
  useState(() => { document.fonts.load(`800 40px ${FONT}`).then(() => continueRender(h)); return 0; });
  const zoom = interpolate(f, [0, TODO_TOTAL], [1, 1.07]);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ transform: `scale(${zoom})` }}>
        <Sequence durationInFrames={DAY}><OffthreadVideo src={staticFile("mother/6000432.mp4")} muted /></Sequence>
        {CLIPS.map((c, i) => (
          <Sequence key={i} from={DAY + i * CUT} durationInFrames={i === CLIPS.length - 1 ? undefined : CUT}>
            <OffthreadVideo src={staticFile(`mother/${c.file}.mp4`)} muted startFrom={s2f(c.from)} />
          </Sequence>
        ))}
      </AbsoluteFill>
      <TodoCard f={f} />
      <DidList f={f} />
      <VsSlam f={f} />
      <Score f={f} />
      {f >= CARD && <FocoEndCard t={f - CARD} />}
      {/* SFX only, no music */}
      {TODO.map((_, i) => <Sequence key={"t" + i} from={s2f(0.5) + i * s2f(0.45)} durationInFrames={10}><Audio src={staticFile("explainer-sfx/pop-soft.wav")} volume={0.5} /></Sequence>)}
      <Sequence from={VS} durationInFrames={30}><Audio src={staticFile("explainer-sfx/thud.wav")} volume={0.8} /></Sequence>
      <Sequence from={VS} durationInFrames={30}><Audio src={staticFile("sfx/whoosh.wav")} volume={0.5} /></Sequence>
      {DID_AT.map((a, i) => <Sequence key={"d" + i} from={a + 3} durationInFrames={12}><Audio src={staticFile("explainer-sfx/check.wav")} volume={0.45} /></Sequence>)}
      <Sequence from={SCORE + 4} durationInFrames={20}><Audio src={staticFile("explainer-sfx/wrong.wav")} volume={0.45} /></Sequence>
      <Sequence from={SCORE + 16} durationInFrames={30}><Audio src={staticFile("sfx/ding.wav")} volume={0.5} /></Sequence>
      <Sequence from={LINE} durationInFrames={30}><Audio src={staticFile("sfx/whoosh.wav")} volume={0.5} /></Sequence>
      <Sequence from={CARD} durationInFrames={20}><Audio src={staticFile("explainer-sfx/pop.wav")} volume={0.6} /></Sequence>
      {[TAP1, TAP2].map((tp) => (
        <React.Fragment key={tp}>
          <Sequence from={CARD + tp} durationInFrames={15}><Audio src={staticFile("sfx/mouse-click.wav")} volume={0.8} /></Sequence>
          <Sequence from={CARD + tp + 24} durationInFrames={45}><Audio src={staticFile("sfx/ding.wav")} volume={0.55} /></Sequence>
        </React.Fragment>
      ))}
    </AbsoluteFill>
  );
};
