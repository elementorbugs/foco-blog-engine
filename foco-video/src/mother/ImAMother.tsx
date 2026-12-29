// "I'm a mother, but I'm also a..." trend reel (Adi, 2026-11-18).
// Real Pexels footage of a mom vacuuming around her family on the couch (Kampus Production 7491833; loft version: cottonbro studio 4109345).
// 0-5 s: the title alone over her vacuuming. Then the roles pop in, faster and faster, until the safe zone is full.
// Text style = native TikTok (Montserrat, white+stroke / boxes). No text ever covers other text (collision packing).
import React, { useEffect, useState } from "react";
import { AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, continueRender, delayRender, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";

export const MOTHER_FPS = 30;
export const FONT = "MotherMontserrat";
// "native" look (Adi, 2026-11-18: texts must look typed in the TikTok editor, not designed): TikTok Sans
// (OFL, Google Fonts), white/black text-with-background boxes per line, lowercase copy, emoji.
export const NATIVE = "TikTokSansReel";
const EMOJI_FAMILY = "Noto Color Emoji";
const fontReady = Promise.all([
  new FontFace(FONT, `url(${staticFile("fonts/Montserrat.ttf")})`, { weight: "100 900" }).load(),
  new FontFace(NATIVE, `url(${staticFile("fonts/TikTokSans-latin.woff2")})`, { weight: "400 900" }).load(),
  new FontFace(EMOJI_FAMILY, `url(${staticFile("fonts/NotoColorEmoji.woff2")})`).load(),
]).then((fs) => { fs.forEach((x) => document.fonts.add(x)); });

// TikTok "text with background": each wrapped line gets its own rounded box
export const NativeText: React.FC<{ text: React.ReactNode; size: number; dark?: boolean; width?: number; style?: React.CSSProperties }> = ({ text, size, dark, width = 880, style }) => (
  <div style={{ width, textAlign: "center", lineHeight: 1.42, ...style }}>
    <span style={{ fontFamily: `${NATIVE}, ${EMOJI_FAMILY}`, fontWeight: 700, fontSize: size, background: dark ? "#000" : "#fff", color: dark ? "#fff" : "#000",
      padding: `${size * 0.1}px ${size * 0.3}px`, borderRadius: size * 0.26, boxDecorationBreak: "clone", WebkitBoxDecorationBreak: "clone" }}>{text}</span>
  </div>
);

export const ROLES = [
  "Cleaner", "Chef", "Photographer", "Nurse", "Driver", "Teacher", "Therapist", "Referee", "Accountant",
  "Event Planner", "Alarm Clock", "Tutor", "Laundry Service", "Search Engine", "Lost & Found", "Negotiator",
  "Doctor", "Mind Reader", "Security Guard", "Human Napkin", "Entertainer", "Dishwasher", "Snack Bar", "Coach",
  "Night Nurse", "Storyteller", "Taxi", "ATM", "Hairstylist", "Judge", 
  "IT Support", "Mediator", "Barista", "Janitor", "Bodyguard", "DJ", "Waitress",
];

// Timing for any role list (the reel is a template: "I'm a mother", "I'm a freelancer", ...).
// Roles start after 5 s of footage; gap 0.55 s, shrinking 7% each, never under 0.1 s.
// Ending (Adi, 2026-11-18: "no music, then TRY FOCO"): hold the full screen, ask the question, answer with FOCO.
export function roleTiming(n: number, segs: DemoSeg[] = DEMO_SEGS) {
  const DEMO_LEN = demoLen(segs);
  const starts: number[] = [];
  let t = 5 * MOTHER_FPS, gap = 0.55;
  for (let i = 0; i < n; i++) { starts.push(Math.round(t)); t += gap * MOTHER_FPS; gap = Math.max(0.1, gap * 0.93); }
  const HOLD = starts[n - 1] + Math.round(1.4 * MOTHER_FPS);
  const DEMO = HOLD + Math.round(1.8 * MOTHER_FPS);   // the real app answers the question
  const CARD = DEMO + DEMO_LEN;
  return { starts, HOLD, DEMO, CARD, TOTAL: CARD + Math.round(4.6 * MOTHER_FPS) };
}
// Real FOCO screen recording (Adi's phone, public/demo-clips/voice.mp4, 384x832): say a task -> it lands in the day
// -> one tap breaks it into steps (Adi, 2026-11-18: the cute mascot alone had no link to the product).
// Segments in source seconds, played sped up: [from, to, rate, caption]
export type DemoSeg = [number, number, number, string];
// home task (kitchen): for the mother versions
export const DEMO_SEGS: DemoSeg[] = [
  [17, 25, 2.5, "Say it."],
  [38, 40, 1.3, "It lands in your day."],
  [42, 52, 4, "One tap: tiny steps."],
];
// work task (emails): for freelancer / working-mom versions, so the task on screen is HER pain (Adi, 2026-11-18:
// "what does clean the kitchen have to do with it, her pain is that she works"). Same recording, later part.
export const DEMO_WORK: DemoSeg[] = [
  [49.5, 52.5, 1, "that email task you keep avoiding → 3 tiny steps"],
  [106, 111, 1.7, "just the first one. 5 min."],
  [113, 123.5, 3, "and FOCO sits with you while you start 💜"],
];
const segLen = (s: DemoSeg) => Math.round(((s[1] - s[0]) / s[2]) * MOTHER_FPS);
const demoLen = (segs: DemoSeg[]) => segs.reduce((a, s) => a + segLen(s), 0);

// a phone showing the real recording, over the dimmed footage, one caption per segment
// must be mounted inside a <Sequence from={start}> so the nested clip Sequences count from the beat's start
export const AppDemo: React.FC<{ segs?: DemoSeg[]; native?: boolean }> = ({ segs = DEMO_SEGS, native }) => {
  const t = useCurrentFrame();
  let at = 0;
  const enter = spring({ frame: t, fps: MOTHER_FPS, config: { damping: 14, stiffness: 170 } });
  const W = 380, H = Math.round(W * 832 / 384); // Adi 2026-11-19: 470 was too big
  return (
    <AbsoluteFill style={{ background: "rgba(0,0,0,0.62)" }}>
      <div style={{ position: "absolute", left: (1030 - W) / 2 - 14, top: 330, width: W + 28, height: H + 28, borderRadius: 70, background: "#0b0b0f", padding: 14,
        boxShadow: "0 30px 80px rgba(0,0,0,0.6)", transform: `translateY(${interpolate(enter, [0, 1], [260, 0])}px)`, opacity: enter }}>
        <div style={{ width: W, height: H, borderRadius: 56, overflow: "hidden", position: "relative", background: "#000" }}>
          {segs.map((sg, i) => {
            const from = at; at += segLen(sg);
            return (
              <Sequence key={i} from={from} durationInFrames={segLen(sg)} layout="none">
                <OffthreadVideo src={staticFile("demo-clips/voice.mp4")} muted playbackRate={sg[2]} startFrom={Math.round(sg[0] * MOTHER_FPS)}
                  style={{ position: "absolute", inset: 0, width: W, height: H }} />
              </Sequence>
            );
          })}
        </div>
      </div>
      {(() => {
        let a = 0;
        // a caption that repeats the previous one keeps showing without popping again
        let capFrom = 0;
        return segs.map((sg, i) => {
          const from = a; a += segLen(sg);
          if (i === 0 || sg[3] !== segs[i - 1][3]) capFrom = from;
          if (t < from || t >= a) return null;
          const p = spring({ frame: t - capFrom, fps: MOTHER_FPS, config: { damping: 12, stiffness: 240 } });
          return (
            <div key={i} style={{ position: "absolute", top: 330 + H + 28 + 30, width: 1030, display: "flex", justifyContent: "center" }}>
              {native
                ? <NativeText text={sg[3]} size={50} width={900} style={{ transform: `scale(${interpolate(p, [0, 1], [0.7, 1])})`, opacity: p }} />
                : <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 64, color: "#fff", WebkitTextStroke: "7px #000", paintOrder: "stroke fill", transform: `scale(${interpolate(p, [0, 1], [0.6, 1])})`, opacity: p }}>{sg[3]}</div>}
            </div>
          );
        });
      })()}
    </AbsoluteFill>
  );
};

// card: badges tapped one after the other (App Store at +30, Google Play at +68), each fills a download ring to a check
export const TAP1 = 30, TAP2 = 68;
export const MOTHER_TOTAL = roleTiming(ROLES.length).TOTAL;

// safe zone: 14%-75% of 1920, out of the right 12%
const ZX0 = 36, ZX1 = 950, ZY0 = 270, ZY1 = 1440;
// title block (kept clear of roles)
const TITLE = { x: 175, y: 290, w: 630, h: 285 };
type Box = { x: number; y: number; w: number; h: number };

type Style = "stroke" | "white" | "dark" | "purple" | "plain";
const STYLES: Style[] = ["white", "stroke", "dark", "white", "purple", "stroke", "dark", "white"];
const STYLES_NATIVE: Style[] = ["white", "white", "dark", "white", "plain", "white", "dark", "white", "white", "plain"];
type Placed = { native?: boolean; text: string; x: number; y: number; w: number; h: number; size: number; rot: number; style: Style; at: number };

function rng(seed: number) { return () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; }; }

function layout(ROLES: string[], starts: number[], title: Box, native = false): Placed[] {
  const c = document.createElement("canvas").getContext("2d")!;
  const r = rng(7);
  const boxes = [{ ...title }];
  const hit = (a: { x: number; y: number; w: number; h: number }) =>
    boxes.some((b) => a.x < b.x + b.w + 6 && a.x + a.w + 6 > b.x && a.y < b.y + b.h + 5 && a.y + a.h + 5 > b.y);
  const out: Placed[] = [];
  ROLES.forEach((text, i) => {
    // early roles big, later ones smaller (the screen is filling up)
    let size = Math.round(interpolate(i, [0, 4, 20, ROLES.length], [66, 54, 37, 29], { extrapolateRight: "clamp" }));
    const set = native ? STYLES_NATIVE : STYLES;
    const style = set[i % set.length];
    for (; size >= 21; size -= 2) {
      c.font = native ? `700 ${size}px ${NATIVE}` : `800 ${size}px ${FONT}`;
      const pad = style === "stroke" || style === "plain" ? 6 : size * 0.38;
      const w = c.measureText(text).width + pad * 2, h = size * 1.32;
      // try many random spots, keep the one closest to the middle-ish band for the first few (they must read clearly)
      let best: { x: number; y: number } | null = null;
      for (let k = 0; k < 4000 && !best; k++) {
        const x = ZX0 + r() * (ZX1 - ZX0 - w), y = ZY0 + r() * (ZY1 - ZY0 - h);
        if (x < ZX0 || y < ZY0) continue;
        if (!hit({ x, y, w, h })) best = { x, y };
      }
      if (best) {
        boxes.push({ x: best.x, y: best.y, w, h });
        out.push({ native, text, x: best.x, y: best.y, w, h, size, rot: (r() - 0.5) * (native ? 6 : 10), style, at: starts[i] });
        return;
      }
    }
  });
  if (out.length < ROLES.length) console.warn("MOTHER unplaced", ROLES.filter((r) => !out.some((o) => o.text === r)));
  return out;
}

function useLayout(roles: string[], starts: number[], title: Box, native = false) {
  const [items, setItems] = useState<Placed[] | null>(null);
  const [handle] = useState(() => delayRender("mother layout"));
  useEffect(() => { fontReady.then(() => { setItems(layout(roles, starts, title, native)); continueRender(handle); }); }, [handle]);
  return items;
}

const Role: React.FC<{ p: Placed }> = ({ p }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f - p.at;
  if (t < 0) return null;
  const s = spring({ frame: t, fps, config: { damping: 11, stiffness: 260, mass: 0.6 } });
  const base: React.CSSProperties = {
    position: "absolute", left: p.x, top: p.y, width: p.w, height: p.h, display: "flex", alignItems: "center", justifyContent: "center",
    fontFamily: p.native ? `${NATIVE}, ${EMOJI_FAMILY}` : FONT, fontWeight: p.native ? 700 : 800, fontSize: p.size, lineHeight: 1, whiteSpace: "nowrap",
    transform: `rotate(${p.rot}deg) scale(${interpolate(s, [0, 1], [0.2, 1])})`, opacity: interpolate(t, [0, 2], [0, 1], { extrapolateRight: "clamp" }),
  };
  const looks: Record<Style, React.CSSProperties> = {
    white: { background: "#fff", color: p.native ? "#000" : "#111", borderRadius: p.size * (p.native ? 0.26 : 0.22) },
    dark: { background: p.native ? "#000" : "#111", color: "#fff", borderRadius: p.size * (p.native ? 0.26 : 0.22) },
    plain: { color: "#fff", textShadow: "0 0 8px rgba(0,0,0,0.75), 0 2px 3px rgba(0,0,0,0.6)" },
    purple: { background: "#7C3AED", color: "#fff", borderRadius: p.size * 0.22 },
    stroke: { color: "#fff", WebkitTextStroke: `${Math.max(3, p.size * 0.09)}px #000`, paintOrder: "stroke fill", textShadow: "0 3px 8px rgba(0,0,0,0.35)" },
  };
  return <div style={{ ...base, ...looks[p.style] }}>{p.text}</div>;
};

// clip = "family" (7491833 at 0.8x + jump cut) or a single long Pexels clip played at 1x from `from` seconds
export type RoleReelProps = {
  demo?: "home" | "work";
  clip?: string; from?: number; rate?: number;
  roles?: string[]; title?: string[]; titleSize?: number; titleBox?: Box; sub?: string;
  native?: boolean; question?: string;
};
export const ImAMother: React.FC<RoleReelProps> = ({ demo = "home", clip = "family", from = 0, rate = 1, roles = ROLES, title = ["I'M A", "MOTHER"], titleSize = 128, titleBox = TITLE, sub = "but I'm also a...", native = false, question }) => {
  const f = useCurrentFrame();
  const segs = demo === "work" ? DEMO_WORK : DEMO_SEGS;
  const { starts, HOLD, DEMO, CARD, TOTAL: MOTHER_TOTAL } = roleTiming(roles.length, segs);
  const TITLE = titleBox;
  const items = useLayout(roles, starts, titleBox, native);
  const CLIP1 = Math.round(10 / 0.8 * MOTHER_FPS); // clip 1 at 0.8x = 12.5 s
  // gentle push-in over the whole video
  const zoom = interpolate(f, [0, MOTHER_TOTAL], [1, 1.08]);
  const strokeT: React.CSSProperties = { color: "#fff", WebkitTextStroke: "10px #000", paintOrder: "stroke fill", textShadow: "0 6px 18px rgba(0,0,0,0.45)" };
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ transform: `scale(${zoom})` }}>
        {clip === "family" ? (<>
          <Sequence durationInFrames={CLIP1}>
            <OffthreadVideo src={staticFile("mother/7491833.mp4")} muted playbackRate={0.8} />
          </Sequence>
          <Sequence from={CLIP1}>
            <OffthreadVideo src={staticFile("mother/7491833.mp4")} muted playbackRate={0.8} startFrom={Math.round(0.6 * 25)} />
          </Sequence>
        </>) : <OffthreadVideo src={staticFile("mother/" + clip + ".mp4")} muted playbackRate={rate} startFrom={Math.round(from * MOTHER_FPS)} />}
      </AbsoluteFill>
      {/* title: on screen from frame 0 */}
      <div style={{ opacity: interpolate(f, [HOLD, HOLD + 8], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }), position: "absolute", left: TITLE.x, top: TITLE.y, width: TITLE.w, height: TITLE.h, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontFamily: FONT }}>
        {native ? (<>
          {title.map((l, i) => <NativeText key={i} text={l} size={titleSize} width={TITLE.w} />)}
          <NativeText text={sub} size={Math.round(titleSize * 0.62)} dark width={TITLE.w} style={{ marginTop: 10 }} />
        </>) : (<>
          <div style={{ ...strokeT, fontWeight: 900, fontSize: titleSize, lineHeight: 0.98, textAlign: "center", letterSpacing: -2 }}>{title.map((l, i) => <div key={i}>{l}</div>)}</div>
          <div style={{ marginTop: 14, fontWeight: 800, fontSize: 52, background: "#fff", color: "#111", padding: "6px 22px", borderRadius: 12 }}>{sub}</div>
        </>)}
      </div>
      <AbsoluteFill style={{ opacity: interpolate(f, [HOLD, HOLD + 8], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }}>
        {items?.map((p, i) => <Role key={i} p={p} />)}
      </AbsoluteFill>
      <Question f={f} HOLD={HOLD} CARD={DEMO} native={native} text={question} />
      <Sequence from={DEMO} durationInFrames={CARD + 6 - DEMO}><AppDemo segs={segs} native={native} /></Sequence>
      <Sequence from={DEMO} durationInFrames={30}><Audio src={staticFile("sfx/whoosh.wav")} volume={0.5} /></Sequence>
      {f >= CARD && <FocoEndCard t={f - CARD} />}
      <Sequence from={HOLD} durationInFrames={30}><Audio src={staticFile("sfx/whoosh.wav")} volume={0.6} /></Sequence>
      <Sequence from={CARD} durationInFrames={20}><Audio src={staticFile("explainer-sfx/pop.wav")} volume={0.6} /></Sequence>
      {[TAP1, TAP2].map((tp) => (
        <React.Fragment key={tp}>
          <Sequence from={CARD + tp} durationInFrames={15}><Audio src={staticFile("sfx/mouse-click.wav")} volume={0.8} /></Sequence>
          <Sequence from={CARD + tp + 24} durationInFrames={45}><Audio src={staticFile("sfx/ding.wav")} volume={0.55} /></Sequence>
        </React.Fragment>
      ))}
      {starts.map((s, i) => (i < 22 || i % 2 === 0) && (
        <Sequence key={i} from={s} durationInFrames={15}>
          <Audio src={staticFile(i % 2 ? "explainer-sfx/pop-soft.wav" : "explainer-sfx/pop.wav")} volume={interpolate(i, [0, roles.length], [0.7, 0.4])} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

// beat 1: the screen clears, one question over the dimmed footage
const Question: React.FC<{ f: number; HOLD: number; CARD: number; native?: boolean; text?: string }> = ({ f, HOLD, CARD, native, text }) => {
  if (f < HOLD || f >= CARD + 6) return null;
  const { fps } = { fps: MOTHER_FPS };
  const s = spring({ frame: f - HOLD - 4, fps, config: { damping: 13, stiffness: 200 } });
  const out = interpolate(f, [CARD - 2, CARD + 6], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ background: `rgba(0,0,0,${0.62 * interpolate(f, [HOLD, HOLD + 8], [0, 1], { extrapolateRight: "clamp" })})`, alignItems: "center", justifyContent: "center", opacity: out }}>
      {native ? <NativeText text={text ?? "and who's supposed to keep track of ALL of it? 🫠"} size={64} width={860} style={{ marginTop: -180, transform: `scale(${interpolate(s, [0, 1], [0.7, 1])})`, opacity: s }} /> :
      <div style={{ marginTop: -180, width: 860, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 92, lineHeight: 1.08, color: "#fff",
        WebkitTextStroke: "8px #000", paintOrder: "stroke fill", transform: `scale(${interpolate(s, [0, 1], [0.6, 1])})`, opacity: s }}>
        So who keeps track of <span style={{ color: "#C4B5FD" }}>all of it?</span>
      </div>}
    </AbsoluteFill>
  );
};

// beat 2: the answer. Official FOCO (alignment), TRY FOCO, the one verified promise, both store badges, link in bio.

// shared TRY FOCO card for the mom-trend videos; t = frames since the card started. Taps at TAP1 / TAP2.
export const FocoEndCard: React.FC<{ t: number }> = ({ t }) => {
  const fps = MOTHER_FPS;
  const pop = (d: number) => spring({ frame: t - d, fps, config: { damping: 12, stiffness: 190 } });
  const up = (d: number): React.CSSProperties => ({ opacity: pop(d), transform: `translateY(${interpolate(pop(d), [0, 1], [40, 0])}px)` });
  const bob = Math.sin(t / 9) * 6;
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #0a0410 0%, #1a0a2e 60%, #2d1257 100%)", opacity: interpolate(t, [0, 6], [0, 1], { extrapolateRight: "clamp" }) }}>
      <div style={{ position: "absolute", top: 290, left: 0, width: 1030, display: "flex", flexDirection: "column", alignItems: "center", fontFamily: FONT }}>
        <Img src={staticFile("apps/foconew-icon.png")} style={{ height: 300, width: 300, borderRadius: 68, marginTop: 40, boxShadow: "0 20px 60px rgba(124,58,237,0.45)", transform: `translateY(${bob}px) scale(${interpolate(pop(0), [0, 1], [0.5, 1])})` }} />
        <div style={{ ...up(5), marginTop: 26, fontWeight: 900, fontSize: 150, lineHeight: 1, color: "#fff", letterSpacing: -3 }}>TRY <span style={{ color: "#A78BFA" }}>FOCO</span></div>
        <div style={{ ...up(10), marginTop: 22, fontWeight: 700, fontSize: 50, color: "#E9E3F5", textAlign: "center", lineHeight: 1.2 }}>Say it once.<br />It lands in your day.</div>
        <div style={{ ...up(15), marginTop: 44, display: "flex", gap: 26 }}>
          <Badge t={t} tap={TAP1} file="badges/app-store.png" />
          <Badge t={t} tap={TAP2} file="badges/google-play-cropped.png" />
        </div>
        <div style={{ ...up(20), marginTop: 30, fontWeight: 800, fontSize: 44, color: "#FB923C" }}>Link in bio</div>
      </div>
    </AbsoluteFill>
  );
};

// a store badge that gets tapped: finger slides in, presses (ripple + squash), then a download ring fills to a check
const Badge: React.FC<{ t: number; tap: number; file: string }> = ({ t, tap, file }) => {
  const d = t - tap;
  const press = d >= 0 && d < 8 ? interpolate(d, [0, 3, 8], [1, 0.9, 1]) : 1;
  const idle = d < -14 ? 1 + Math.sin(t / 5) * 0.02 : 1; // gentle pulse while waiting to be tapped
  const glow = interpolate(d, [0, 4, 30, 50], [0, 1, 1, 0.35], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const fingerIn = interpolate(d, [-14, -2], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const fingerOut = interpolate(d, [6, 14], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const prog = interpolate(d, [3, 24], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const done = d >= 24;
  const doneS = spring({ frame: d - 24, fps: MOTHER_FPS, config: { damping: 10, stiffness: 240 } });
  const R = 26, C = 2 * Math.PI * R;
  return (
    <div style={{ position: "relative", transform: `scale(${press * idle})` }}>
      <Img src={staticFile(file)} style={{ height: 104, display: "block", borderRadius: 16, boxShadow: `0 0 ${50 * glow}px ${14 * glow}px rgba(167,139,250,${0.75 * glow})` }} />
      {/* ripple */}
      {d >= 0 && d < 18 && (
        <div style={{ position: "absolute", left: "50%", top: "50%", width: 40, height: 40, marginLeft: -20, marginTop: -20, borderRadius: "50%",
          border: "6px solid rgba(255,255,255,0.9)", transform: `scale(${interpolate(d, [0, 18], [0.4, 5])})`, opacity: interpolate(d, [0, 18], [1, 0]) }} />
      )}
      {/* download ring -> check, on the badge's top-right corner */}
      {d >= 3 && (
        <div style={{ position: "absolute", right: -26, top: -30, width: 64, height: 64, borderRadius: "50%", background: done ? "#22C55E" : "#fff",
          display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 6px 18px rgba(0,0,0,0.45)",
          transform: `scale(${done ? interpolate(doneS, [0, 1], [0.6, 1]) : interpolate(d, [3, 9], [0, 1], { extrapolateRight: "clamp" })})` }}>
          {done ? (
            <svg width="38" height="38" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="#fff" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
          ) : (
            <svg width="64" height="64" viewBox="0 0 64 64" style={{ position: "absolute" }}>
              <circle cx="32" cy="32" r={R} fill="none" stroke="#E5E0EF" strokeWidth="6" />
              <circle cx="32" cy="32" r={R} fill="none" stroke="#7C3AED" strokeWidth="6" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - prog)} transform="rotate(-90 32 32)" />
              <path d="M32 21v18M25 33l7 7 7-7" fill="none" stroke="#7C3AED" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          )}
        </div>
      )}
      {/* finger */}
      {fingerIn > 0 && fingerOut > 0 && (
        <div style={{ position: "absolute", left: "55%", top: "45%", fontFamily: "Noto Color Emoji", fontSize: 96, lineHeight: 1,
          opacity: fingerIn * fingerOut, transform: `translate(${interpolate(fingerIn, [0, 1], [70, 0])}px, ${interpolate(fingerIn, [0, 1], [120, 0]) + (d >= 0 && d < 8 ? 8 : 0)}px)`,
          filter: "drop-shadow(0 6px 10px rgba(0,0,0,0.5))" }}>👆</div>
      )}
    </div>
  );
};
