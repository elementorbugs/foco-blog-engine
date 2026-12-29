// "5 ADHD timers, one task: which one gets you started?" (16:9 YouTube), the second hands-on test (series: src/handson).
// Real recordings only: web timers via scripts/record-web-apps.js (visualtimer, pomodor, mynoise, flocus, 2026-10-25, with
// cursor traces for the camera), FOCO via our phone recording. Narrator = the FOCO character in a circle (kit Avatar),
// voice Kokoro am_michael (tts/timers-vo.mjs). No prices or paid-tier badges on screen; FOCO is never called free.
import React from "react";
import { AbsoluteFill, Img, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import { CAP, EMOJI } from "../Composition";
import { DISPLAY, P, RULE, TEXT } from "../todolists/PaperFrames";
import { H, Mark, Page, SHEET, Tape, Tick, Write, pop, ramp } from "../todolists/PaperReview";
import { Avatar, CamClip, Clip, Confetti, FPS, ProgressRail, Trace, ampAt, shake, typedUrl } from "../handson/kit";
import VO_LINES from "./vo-lines.json";
import VO from "./vo.json";
import ENV from "./env.json";
import T_VT from "../../public/handson/visualtimer.trace.json";
import T_PD from "../../public/handson/pomodor.trace.json";
import T_MN from "../../public/handson/mynoise.trace.json";
import T_FL from "../../public/handson/flocus.trace.json";

const LINES = (VO_LINES as { lines: Record<string, string> }).lines;
const DUR = VO as Record<string, number>;
const GAP = 0.45;
const TASK = "Reply to the emails I've been avoiding";
const TESTS = ["Start fast", "See time passing", "Sound to stay in it", "Knows my task"];

type AppId = "visualtimer" | "pomodor" | "mynoise" | "flocus" | "foco";
const APPS: Record<AppId, { name: string; icon: string; tile?: string; url?: string; trace?: Trace; best: string; breaks: string; still: string }> = {
  visualtimer: { name: "Visual Timer", icon: "apps/visualtimer-icon.png", url: "visualtimer.net", trace: T_VT as unknown as Trace, best: "Seeing time pass", breaks: "It doesn't know what you're working on", still: "visualtimer" },
  pomodor: { name: "Pomodor", icon: "apps/pomodor-icon.png", tile: "#fff", url: "pomodor.app", trace: T_PD as unknown as Trace, best: "You just need the clock running", breaks: "Nothing pulls you back when you drift", still: "pomodor" },
  mynoise: { name: "myNoise", icon: "apps/mynoise-icon.png", url: "mynoise.net", trace: T_MN as unknown as Trace, best: "Drowning out noise to settle in", breaks: "You can't see the time", still: "mynoise" },
  flocus: { name: "Flocus", icon: "apps/flocus-icon.jpg", url: "app.flocus.com", trace: T_FL as unknown as Trace, best: "A calm, beautiful place to work", breaks: "Setting up the room can become the task", still: "flocus" },
  foco: { name: "FOCO", icon: "apps/foconew-icon.png", best: "When starting is the hard part", breaks: "Built for starting, not long study blocks", still: "foco-timer" },
};
const ORDER: AppId[] = ["visualtimer", "pomodor", "mynoise", "flocus", "foco"];

type V = "y" | "n" | undefined;
type Beat =
  | { scene: "hook"; vo: string; step: number }
  | { scene: "app"; vo: string; app: AppId; clip?: Clip; tests: V[]; verdict?: boolean; note?: string }
  | { scene: "recap"; vo: string; row: number };

const WEB = (app: string, from: number, to: number, extra: Partial<Clip> = {}): Clip => ({ src: `handson/${app}.webm`, from, to, crop: [0, 0, 1440, 900], maxRate: 1.4, ...extra });
const PHONE = (from: number, to: number, maxRate = 1.3): Clip => ({ src: "demo-clips/voice.mp4", from, to, crop: [0, 0, 384, 832], maxRate });

// times are seconds in each recording (marks in public/handson/<app>.json)
const BEATS: Beat[] = [
  ...["h1", "h2", "h3", "h4"].map((vo, step) => ({ scene: "hook" as const, vo, step })),
  { scene: "app", vo: "vt1", app: "visualtimer", clip: WEB("visualtimer", 0.8, 8, { countFrom: 3, countUntil: 6.4 }), tests: ["y"] },
  { scene: "app", vo: "vt2", app: "visualtimer", clip: WEB("visualtimer", 8, 16.4, { crop: [0, 60, 1300, 812] }), tests: ["y", "y"] },
  { scene: "app", vo: "vt3", app: "visualtimer", clip: WEB("visualtimer", 10, 16.4, { maxRate: 1 }), tests: ["y", "y", "n", "n"] },
  { scene: "app", vo: "vt4", app: "visualtimer", verdict: true, tests: ["y", "y", "n", "n"] },
  { scene: "app", vo: "pd1", app: "pomodor", clip: WEB("pomodor", 0.8, 9, { countFrom: 3, countUntil: 4.9 }), tests: ["y"] },
  { scene: "app", vo: "pd2", app: "pomodor", clip: WEB("pomodor", 9, 16.4), tests: ["y", "y", "n", "n"] },
  { scene: "app", vo: "pd3", app: "pomodor", verdict: true, tests: ["y", "y", "n", "n"] },
  { scene: "app", vo: "mn1", app: "mynoise", clip: WEB("mynoise", 0.8, 6.6), tests: [] },
  { scene: "app", vo: "mn2", app: "mynoise", clip: WEB("mynoise", 6.6, 11.5, { countFrom: 3, countUntil: 8.4 }), tests: ["y", undefined, "y"] },
  { scene: "app", vo: "mn3", app: "mynoise", clip: WEB("mynoise", 11.5, 17.5, { zoom: 2 }), tests: ["y", "n", "y", "n"], note: "Timer: +1 minute per tap" },
  { scene: "app", vo: "mn4", app: "mynoise", verdict: true, tests: ["y", "n", "y", "n"] },
  { scene: "app", vo: "fl1", app: "flocus", clip: WEB("flocus", 0.8, 17.2, { maxRate: 2.6, countFrom: 6, countUntil: 33.3 }), tests: [], note: "No account needed" },
  { scene: "app", vo: "fl2", app: "flocus", clip: WEB("flocus", 17.2, 24.6, { countFrom: 6, countUntil: 33.3 }), tests: [undefined, undefined, undefined, "y"] },
  { scene: "app", vo: "fl3", app: "flocus", clip: WEB("flocus", 31.2, 40.4, { countFrom: 6, countUntil: 33.3 }), tests: ["n", "y", "y", "y"], note: "Rain sound: on" },
  { scene: "app", vo: "fl4", app: "flocus", verdict: true, tests: ["n", "y", "y", "y"] },
  { scene: "app", vo: "fo1", app: "foco", clip: PHONE(36, 41.5), tests: [], note: "Full disclosure: we make this one" },
  { scene: "app", vo: "fo2", app: "foco", clip: PHONE(41, 58, 2.2), tests: [undefined, undefined, undefined, "y"] },
  { scene: "app", vo: "fo3", app: "foco", clip: PHONE(103, 112), tests: ["y", undefined, "y", "y"] },
  { scene: "app", vo: "fo4", app: "foco", clip: PHONE(112, 125, 1.6), tests: ["y", "y", "y", "y"] },
  { scene: "app", vo: "fo5", app: "foco", verdict: true, tests: ["y", "y", "y", "y"] },
  ...["r1", "r2", "r3", "r4"].map((vo, row) => ({ scene: "recap" as const, vo, row })),
];

const lenOf = (b: Beat) => {
  const vo = DUR[b.vo] + GAP;
  const clip = b.scene === "app" && b.clip ? (b.clip.to - b.clip.from) / (b.clip.maxRate ?? 1.4) : 0;
  return Math.round(Math.max(vo, clip, b.scene === "app" && b.verdict ? vo + 0.6 : 0) * FPS);
};
const STARTS: number[] = [];
BEATS.reduce((acc, b) => (STARTS.push(acc), acc + lenOf(b)), 0);
const END_CARD = 5 * FPS;
export const TIMERS_TOTAL = STARTS[STARTS.length - 1] + lenOf(BEATS[BEATS.length - 1]) + END_CARD;
const VO_STARTS = BEATS.map((b, i) => ({ vo: b.vo, start: STARTS[i] }));

type Block = { from: number; beats: { beat: Beat; at: number; len: number }[] };
const BLOCKS: Block[] = [];
BEATS.forEach((b, i) => {
  const key = (x: Beat) => x.scene + (x.scene === "app" ? x.app : "");
  const last = BLOCKS[BLOCKS.length - 1];
  if (!last || key(last.beats[0].beat) !== key(b)) BLOCKS.push({ from: STARTS[i], beats: [] });
  const blk = BLOCKS[BLOCKS.length - 1];
  blk.beats.push({ beat: b, at: STARTS[i] - blk.from, len: lenOf(b) });
});
const currentIdx = (beats: Block["beats"], f: number) => {
  let i = 0;
  while (i + 1 < beats.length && f >= beats[i + 1].at) i++;
  return i;
};

// ---------- shared ----------
const AppIcon: React.FC<{ id: AppId; size: number; style?: React.CSSProperties }> = ({ id, size, style }) => {
  const a = APPS[id];
  return (
    <div style={{ width: size, height: size, borderRadius: size * 0.23, background: a.tile ?? "transparent", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden", flex: "none", boxShadow: "0 10px 26px rgba(0,0,0,0.45)", ...style }}>
      <Img src={staticFile(a.icon)} style={{ width: a.tile ? size * 0.78 : size, height: a.tile ? size * 0.78 : size, objectFit: "cover" }} />
    </div>
  );
};

const WordCaption: React.FC<{ vo: string; size?: number; left: number; width: number; top: number }> = ({ vo, size = 46, left, width, top }) => {
  const f = useCurrentFrame();
  const words = LINES[vo].split(" ");
  const weight = words.map((w) => w.length + 2 + (/[.,?!:]$/.test(w) ? 5 : 0));
  const total = weight.reduce((a, b) => a + b, 0);
  const startOf: number[] = [];
  weight.reduce((acc, w) => (startOf.push((acc / total) * DUR[vo] * FPS), acc + w), 0);
  const chunks: number[][] = [[]];
  words.forEach((w, i) => {
    const cur = chunks[chunks.length - 1];
    cur.push(i);
    if ((cur.length === 4 || /[.,?!:]$/.test(w)) && i < words.length - 1) chunks.push([]);
  });
  if (f > DUR[vo] * FPS + 6) return null;
  let active = 0;
  while (active + 1 < words.length && f >= startOf[active + 1]) active++;
  const chunk = chunks.find((c) => c.includes(active))!;
  const inQ = pop(f, startOf[chunk[0]], 14);
  return (
    <div style={{ position: "absolute", left, width, top, display: "flex", flexWrap: "wrap", gap: "4px 12px", transform: `scale(${0.9 + inQ * 0.1})`, transformOrigin: "left center", opacity: Math.min(1, inQ * 1.5) }}>
      {chunk.map((i) => {
        const on = i === active;
        return (
          <span key={i} style={{ fontFamily: CAP, fontWeight: 900, fontSize: size, lineHeight: 1.15, textTransform: "uppercase", letterSpacing: -0.5, color: "#fff", padding: "2px 12px", borderRadius: 12, background: on ? P.hiSolid : "transparent", boxShadow: on ? "0 8px 24px rgba(124,58,237,0.5)" : "none", transform: `rotate(${on ? -2 : 0}deg)` }}>
            {words[i]}
          </span>
        );
      })}
    </div>
  );
};

const Captions: React.FC<{ beats: Block["beats"]; left?: number; width?: number; top: number; size?: number }> = ({ beats, left = 110, width = 900, top, size }) => (
  <>
    {beats.map(({ beat, at, len }) => (
      <Sequence key={beat.vo} from={at} durationInFrames={len} layout="none">
        <WordCaption vo={beat.vo} size={size} left={left} width={width} top={top} />
      </Sequence>
    ))}
  </>
);

const VoTrack: React.FC<{ beats: Block["beats"] }> = ({ beats }) => (
  <>
    {beats.map(({ beat, at, len }) => (
      <Sequence key={beat.vo} from={at} durationInFrames={len} layout="none">
        <Audio src={staticFile(`timers-vo/${beat.vo}.wav`)} />
      </Sequence>
    ))}
  </>
);

const BROWSER = { x: 590, y: 140, w: 1000 };
const Browser: React.FC<{ id: AppId; children: React.ReactNode; h: number; url: string }> = ({ children, h, url }) => (
  <div style={{ position: "absolute", left: BROWSER.x, top: BROWSER.y, width: BROWSER.w, transform: "rotate(1deg)", boxShadow: "0 26px 60px rgba(0,0,0,0.55), 0 0 0 2px rgba(167,139,250,0.35)", borderRadius: 14 }}>
    <Tape x={BROWSER.w / 2 - 90} y={-24} r={-2} />
    <div style={{ height: 44, background: "#e8e6ef", borderRadius: "14px 14px 0 0", display: "flex", alignItems: "center", gap: 10, padding: "0 18px" }}>
      {["#ff5f57", "#febc2e", "#28c840"].map((c) => <div key={c} style={{ width: 14, height: 14, borderRadius: 99, background: c }} />)}
      <div style={{ marginLeft: 18, flex: 1, height: 28, borderRadius: 8, background: "#fff", fontFamily: TEXT, fontWeight: 700, fontSize: 18, color: "#333", display: "flex", alignItems: "center", paddingLeft: 14 }}>
        {url}
        <span style={{ width: 2, height: 18, background: "#7C3AED", marginLeft: 2, opacity: url.length ? 1 : 0 }} />
      </div>
    </div>
    <div style={{ height: h, overflow: "hidden", borderRadius: "0 0 14px 14px", background: "#fff" }}>{children}</div>
  </div>
);

const PHONE_BOX = { x: 1010, y: 96, h: 770 };
const Phone: React.FC<{ children: React.ReactNode; w: number }> = ({ children, w }) => (
  <div style={{ position: "absolute", left: PHONE_BOX.x, top: PHONE_BOX.y, width: w + 24, padding: 12, background: "#0a0410", borderRadius: 54, border: "3px solid rgba(167,139,250,0.5)", transform: "rotate(2deg)", boxShadow: "0 26px 60px rgba(0,0,0,0.6), 0 0 80px rgba(124,58,237,0.35)" }}>
    <Tape x={(w + 24) / 2 - 90} y={-26} r={-3} />
    <div style={{ borderRadius: 42, overflow: "hidden" }}>{children}</div>
  </div>
);

// ---------- HOOK ----------
// h1: a fast montage of the five timers actually being started (real clicks), h2: the one task slapped on as a
// sticky note over a racing clock, h3: the four checks as cards, h4: the five apps + "every click is real"
const MONTAGE: { id: AppId; clip: Clip }[] = [
  { id: "visualtimer", clip: WEB("visualtimer", 5.6, 7.4, { zoom: 1.8 }) },
  { id: "pomodor", clip: WEB("pomodor", 4.1, 5.9, { zoom: 1.8 }) },
  { id: "mynoise", clip: WEB("mynoise", 7.6, 9.4, { zoom: 1.8 }) },
  { id: "flocus", clip: WEB("flocus", 32.5, 34.3, { zoom: 1.8 }) },
  { id: "foco", clip: PHONE(113, 116.5) },
];
const CHECKS: [string, string][] = [["⚡", "Start fast"], ["👀", "See time passing"], ["🎧", "Sound to stay in it"], ["🎯", "Knows my task"]];

const clockText = (s: number) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

const HookBlock: React.FC<{ block: Block }> = ({ block }) => {
  const f = useCurrentFrame();
  const i = currentIdx(block.beats, f);
  const at = (n: number) => block.beats[n].at;
  const segLen = Math.floor(block.beats[0].len / MONTAGE.length);
  const seg = Math.min(MONTAGE.length - 1, Math.floor(f / segLen));
  const local = f - seg * segLen;
  const m = MONTAGE[seg];
  const flash = i === 0 ? Math.max(0, 1 - local / 5) : 0;
  const bw = 1180, bh = Math.round(bw / 1.6);
  const checkGap = Math.round((block.beats[2].len - 40) / 4);
  return (
    <AbsoluteFill>
      {i === 0 && (
        <>
          {m.id === "foco" ? (
            <div style={{ position: "absolute", left: (SHEET.w - 360) / 2, top: 80, width: 360, padding: 12, background: "#0a0410", borderRadius: 50, border: "3px solid rgba(167,139,250,0.6)", boxShadow: "0 0 90px rgba(124,58,237,0.6)", transform: `scale(${1.04 - 0.04 * Math.min(1, local / 8)}) rotate(-2deg)` }}>
              <div style={{ borderRadius: 40, overflow: "hidden" }}>
                <Sequence from={seg * segLen} durationInFrames={segLen} layout="none">
                  <CamClip clip={m.clip} len={segLen} w={336} h={728} srcW={384} srcH={832} sfx={false} />
                </Sequence>
              </div>
            </div>
          ) : (
            <div style={{ position: "absolute", left: (SHEET.w - bw) / 2, top: 74, width: bw, borderRadius: 14, overflow: "hidden", boxShadow: "0 30px 70px rgba(0,0,0,0.6), 0 0 0 3px rgba(167,139,250,0.45)", transform: `scale(${1.05 - 0.05 * Math.min(1, local / 8)}) rotate(${seg % 2 ? 1 : -1}deg)` }}>
              <div style={{ height: 40, background: "#e8e6ef", display: "flex", alignItems: "center", gap: 10, padding: "0 16px" }}>
                {["#ff5f57", "#febc2e", "#28c840"].map((c) => <div key={c} style={{ width: 13, height: 13, borderRadius: 99, background: c }} />)}
                <div style={{ marginLeft: 16, flex: 1, height: 26, borderRadius: 8, background: "#fff", fontFamily: TEXT, fontWeight: 700, fontSize: 17, color: "#333", display: "flex", alignItems: "center", paddingLeft: 12 }}>{APPS[m.id].url}</div>
              </div>
              <Sequence from={seg * segLen} durationInFrames={segLen} layout="none">
                <CamClip clip={m.clip} len={segLen} w={bw} h={bh} trace={APPS[m.id].trace} />
              </Sequence>
            </div>
          )}
          {/* the app's name stamped on, with its number */}
          <div style={{ position: "absolute", left: 70, top: 640, display: "flex", alignItems: "center", gap: 18, padding: "14px 26px", background: P.tick, color: "#0a0410", transform: `rotate(-3deg) scale(${pop(f, seg * segLen + 2, 11)})`, boxShadow: "0 16px 40px rgba(0,0,0,0.5)" }}>
            <span style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 40 }}>{seg + 1}/5</span>
            <span style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 48, textTransform: "uppercase" }}>{APPS[m.id].name}</span>
          </div>
          <AbsoluteFill style={{ background: "#fff", opacity: flash * 0.5, pointerEvents: "none" }} />
          {MONTAGE.map((_, k) => (
            <Sequence key={k} from={k * segLen} durationInFrames={10} layout="none">
              <Audio src={staticFile("sfx/whoosh.wav")} volume={0.25} />
            </Sequence>
          ))}
        </>
      )}
      {i === 1 && (
        <>
          {/* a clock racing down behind the note: time slipping away */}
          <div style={{ position: "absolute", left: 0, right: 0, top: 120, textAlign: "center", fontFamily: DISPLAY, fontWeight: 800, fontSize: 380, color: "rgba(167,139,250,0.13)", letterSpacing: "-0.04em" }}>
            {clockText(Math.max(0, 1500 - Math.floor((f - at(1)) * 9)))}
          </div>
          <H size={96} style={{ position: "absolute", left: 110, top: 90 }}>
            <Write p={ramp(f, at(1), at(1) + 12)}>5 timers.</Write>
          </H>
          <H size={96} style={{ position: "absolute", left: 640, top: 90 }}>
            <Write p={ramp(f, at(1) + 10, at(1) + 22)}><Mark p={ramp(f, at(1) + 22, at(1) + 34)}>1 task.</Mark></Write>
          </H>
          <div style={{ position: "absolute", left: 380, top: 330, width: 960, padding: "70px 80px", background: "#A78BFA", color: "#0a0410", transform: `rotate(-3deg) scale(${pop(f, at(1) + 30, 9) * (1.18 - 0.18 * ramp(f, at(1) + 30, at(1) + 40))})`, boxShadow: "0 40px 80px rgba(0,0,0,0.55)" }}>
            <Tape x={390} y={-26} r={-4} />
            <div style={{ fontFamily: TEXT, fontWeight: 700, fontSize: 30, opacity: 0.7, marginBottom: 10 }}>TO DO (since Monday)</div>
            <div style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 70, lineHeight: 1.05 }}>{TASK}</div>
          </div>
        </>
      )}
      {i === 2 && (
        <>
          <H size={90} style={{ position: "absolute", left: 110, top: 90 }}>
            <Write p={ramp(f, at(2), at(2) + 12)}>The 4 checks</Write>
          </H>
          <div style={{ position: "absolute", left: 110, top: 240, display: "grid", gridTemplateColumns: "repeat(2, 740px)", gap: 34 }}>
            {CHECKS.map(([icon, label], k) => {
              const w = at(2) + 8 + k * checkGap;
              const q = pop(f, w, 11);
              const live = f >= w && (k === 3 || f < w + checkGap);
              return (
                <div key={label} style={{ height: 230, borderRadius: 26, padding: "34px 40px", background: live ? "rgba(124,58,237,0.45)" : "rgba(255,255,255,0.05)", border: `3px solid ${live ? "#A78BFA" : "rgba(167,139,250,0.25)"}`, transform: `scale(${q}) rotate(${k % 2 ? 1.2 : -1.2}deg)`, opacity: Math.min(1, q * 1.4), display: "flex", flexDirection: "column", justifyContent: "space-between", boxShadow: live ? "0 0 60px rgba(124,58,237,0.5)" : "none" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span style={{ fontFamily: `${DISPLAY}, "${EMOJI}"`, fontSize: 70 }}>{icon}</span>
                    <span style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 60, color: P.tick }}>{k + 1}</span>
                  </div>
                  <div style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 52, color: "#fff", textTransform: "uppercase", lineHeight: 1 }}>{label}</div>
                </div>
              );
            })}
          </div>
        </>
      )}
      {i === 3 && (
        <>
          <div style={{ position: "absolute", left: 0, right: 0, top: 170, display: "flex", justifyContent: "center", gap: 46 }}>
            {ORDER.map((id, k) => (
              <div key={id} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14, transform: `translateY(${Math.sin((f - k * 6) / 7) * 8}px) scale(${pop(f, at(3) + 2 + k * 4, 10)})` }}>
                <AppIcon id={id} size={170} />
                <div style={{ fontFamily: TEXT, fontWeight: 700, fontSize: 28, color: P.muted, whiteSpace: "nowrap" }}>{APPS[id].name}</div>
              </div>
            ))}
          </div>
          <H size={110} style={{ position: "absolute", left: 0, right: 0, top: 520, textAlign: "center" }}>
            <Write p={ramp(f, at(3) + 20, at(3) + 34)} style={{ display: "inline-block" }}><Mark p={ramp(f, at(3) + 34, at(3) + 46)}>Every click is real.</Mark></Write>
          </H>
        </>
      )}
      <Captions beats={block.beats} top={i === 0 ? 905 : 840} left={i === 0 ? 70 : 110} width={1300} size={i === 0 ? 40 : 48} />
      <VoTrack beats={block.beats} />
    </AbsoluteFill>
  );
};

// ---------- APP ----------
const TestList: React.FC<{ tests: V[]; prev: V[]; at: number }> = ({ tests, prev, at }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      {TESTS.map((t, k) => {
        const v = tests[k];
        const fresh = v && v !== prev[k];
        const p = v === "y" ? (fresh ? ramp(f, at + 12, at + 24) : 1) : 0;
        return (
          <div key={t} style={{ display: "flex", alignItems: "center", gap: 18, opacity: v === "n" ? 0.75 : 1, transform: fresh ? `scale(${1 + 0.06 * Math.max(0, 1 - Math.abs(f - at - 18) / 10)})` : undefined, transformOrigin: "left center" }}>
            <div style={{ position: "relative" }}>
              <Tick p={p} size={40} />
              {v === "n" && (
                <svg width={40} height={40} viewBox="0 0 40 40" style={{ position: "absolute", left: 0, top: 0, opacity: fresh ? ramp(f, at + 12, at + 20) : 1 }}>
                  <path d="M11 11 L29 29 M29 11 L11 29" stroke="#A78BFA" strokeWidth={5} strokeLinecap="round" />
                </svg>
              )}
            </div>
            <span style={{ fontFamily: TEXT, fontWeight: 700, fontSize: 31, color: v ? P.ink : P.muted, textDecoration: v === "n" ? "line-through" : "none", textDecorationColor: "#A78BFA" }}>{t}</span>
          </div>
        );
      })}
    </div>
  );
};

const AppBlock: React.FC<{ block: Block }> = ({ block }) => {
  const f = useCurrentFrame();
  const id = (block.beats[0].beat as Extract<Beat, { scene: "app" }>).app;
  const a = APPS[id];
  const i = currentIdx(block.beats, f);
  const cur = block.beats[i];
  const b = cur.beat as Extract<Beat, { scene: "app" }>;
  const prevTests: V[] = i > 0 ? (block.beats[i - 1].beat as Extract<Beat, { scene: "app" }>).tests : [];
  const longest = Math.max(...a.name.split(" ").map((w) => w.length));
  const nameSize = Math.min(80, Math.floor(370 / (longest * 0.8)));
  const phone = id === "foco";
  const phoneW = Math.round(PHONE_BOX.h * (384 / 832));
  const browserH = Math.round(BROWSER.w / 1.6);
  const media = b.clip ? (
    <Sequence key={b.vo} from={cur.at} durationInFrames={cur.len} layout="none">
      <CamClip clip={b.clip} len={cur.len} w={phone ? phoneW : BROWSER.w} h={phone ? PHONE_BOX.h : browserH} trace={a.trace} srcW={phone ? 384 : 1440} srcH={phone ? 832 : 900} />
    </Sequence>
  ) : (
    <Img src={staticFile(`handson/stills/${a.still}.png`)} style={{ width: phone ? phoneW : BROWSER.w, height: phone ? PHONE_BOX.h : browserH, objectFit: "cover", objectPosition: "50% 0%", display: "block" }} />
  );
  const breaksAt = b.verdict ? cur.at + 40 : -999;
  return (
    <AbsoluteFill style={{ transform: shake(f, breaksAt, 9) }}>
      {b.verdict && (
        <Sequence from={breaksAt} durationInFrames={20} layout="none">
          <Audio src={staticFile("sfx/switch.wav")} volume={0.4} />
        </Sequence>
      )}
      {b.verdict && id === "foco" && <Confetti f={f} at={cur.at + 6} x={1200} y={300} />}
      <div style={{ position: "absolute", left: 110, top: 96, display: "flex", alignItems: "center", gap: 24, opacity: pop(f, 0, 15), transform: `translateX(${(1 - pop(f, 0, 15)) * -40}px)` }}>
        <AppIcon id={id} size={92} />
        <H size={nameSize} style={{ whiteSpace: "normal", width: 360 }}>{a.name}</H>
      </div>
      {!b.verdict ? (
        <div style={{ position: "absolute", left: 114, top: 280 }}>
          <TestList tests={b.tests} prev={prevTests} at={cur.at} />
          {b.note && (
            <div style={{ marginTop: 40, display: "inline-block", padding: "12px 22px", background: P.tick, color: "#0a0410", fontFamily: DISPLAY, fontWeight: 800, fontSize: 28, transform: `rotate(-2deg) scale(${pop(f, cur.at + 30)})`, boxShadow: "0 12px 30px rgba(0,0,0,0.4)" }}>{b.note}</div>
          )}
        </div>
      ) : (
        <div style={{ position: "absolute", left: 114, top: 270, width: 440, display: "flex", flexDirection: "column", gap: 34 }}>
          {([["Best for", a.best, "#A78BFA"], ["Where it breaks", a.breaks, P.tick]] as const).map(([label, text, color], k) => (
            <div key={label}>
              <Write p={ramp(f, cur.at + 2 + k * 40, cur.at + 12 + k * 40)} style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 38, textTransform: "uppercase", color }}>{label}</Write>
              <Write p={ramp(f, cur.at + 8 + k * 40, cur.at + 26 + k * 40)} style={{ fontFamily: TEXT, fontWeight: 700, fontSize: 38, lineHeight: 1.3, color: P.ink, marginTop: 6 }}>{text}</Write>
            </div>
          ))}
        </div>
      )}
      {phone ? <Phone w={phoneW}>{media}</Phone> : <Browser id={id} h={browserH} url={i === 0 ? typedUrl(a.url ?? "", f) : a.url ?? ""}>{media}</Browser>}
      <Captions beats={block.beats} top={790} width={440} size={38} />
      <ProgressRail labels={ORDER.map((x) => APPS[x].name)} current={ORDER.indexOf(id)} p={f / block.beats.reduce((s, x) => s + x.len, 0)} />
      <VoTrack beats={block.beats} />
    </AbsoluteFill>
  );
};

// ---------- RECAP ----------
const SCORE: Record<AppId, string> = { visualtimer: "yynn", pomodor: "yynn", mynoise: "ynyn", flocus: "nyyy", foco: "yyyy" };
const PICKS: Record<AppId, string> = { visualtimer: "You want to see time", pomodor: "You just need a clock", mynoise: "You need quiet", flocus: "You want a beautiful space", foco: "You can't start" };
const RecapBlock: React.FC<{ block: Block }> = ({ block }) => {
  const f = useCurrentFrame();
  const at = (n: number) => block.beats[n].at;
  const i = currentIdx(block.beats, f);
  const pickAt = (k: number) => (k < 3 ? at(1) + Math.round((block.beats[1].len * k) / 3.2) : at(2) + Math.round((block.beats[2].len * (k - 3)) / 2.2)) + 6;
  const COL = 132;
  return (
    <AbsoluteFill>
      <H size={80} style={{ position: "absolute", left: 110, top: 86 }}>
        <Write p={ramp(f, 0, 16)}>What our test showed</Write>
      </H>
      <div style={{ position: "absolute", left: 110, top: 200, display: "flex", flexDirection: "column", opacity: i === 3 ? 0.25 : 1 }}>
        <div style={{ display: "flex", height: 70, alignItems: "flex-end", paddingLeft: 340 }}>
          {["Start fast", "See time", "Sound", "Knows task"].map((t) => <div key={t} style={{ width: COL, textAlign: "center", fontFamily: TEXT, fontWeight: 700, fontSize: 22, color: P.muted }}>{t}</div>)}
          <div style={{ width: 520, paddingLeft: 36, fontFamily: TEXT, fontWeight: 700, fontSize: 22, color: P.muted }}>Pick it if...</div>
        </div>
        {ORDER.map((id, r) => {
          const lit = f >= pickAt(r);
          return (
            <div key={id} style={{ display: "flex", alignItems: "center", height: 104, borderTop: "2px solid rgba(167,139,250,0.14)" }}>
              <div style={{ width: 340, display: "flex", alignItems: "center", gap: 18 }}>
                <AppIcon id={id} size={58} />
                <H size={36}>{APPS[id].name}</H>
              </div>
              {SCORE[id].split("").map((v, k) => (
                <div key={k} style={{ width: COL, display: "flex", justifyContent: "center" }}>
                  {v === "y" ? (
                    <svg width={44} height={44} viewBox="0 0 56 56"><path d="M8 30 L22 44 L50 8" fill="none" stroke={P.tick} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ramp(f, 8 + r * 5 + k * 3, 18 + r * 5 + k * 3)} /></svg>
                  ) : (
                    <svg width={34} height={34} viewBox="0 0 40 40" style={{ opacity: ramp(f, 8 + r * 5, 16 + r * 5) }}><path d="M11 11 L29 29 M29 11 L11 29" stroke="#A78BFA" strokeWidth={5} strokeLinecap="round" /></svg>
                  )}
                </div>
              ))}
              <div style={{ width: 560, paddingLeft: 36, fontFamily: TEXT, fontWeight: 700, fontSize: 32, color: P.ink }}>
                <Write p={ramp(f, pickAt(r), pickAt(r) + 12)}>{lit ? <Mark p={ramp(f, pickAt(r) + 8, pickAt(r) + 18)}>{PICKS[id]}</Mark> : PICKS[id]}</Write>
              </div>
            </div>
          );
        })}
      </div>
      {i === 3 && (
        <div style={{ position: "absolute", left: 380, top: 330, padding: "50px 70px", background: "#A78BFA", color: "#0a0410", transform: `rotate(-2.5deg) scale(${pop(f, at(3) + 4)})`, boxShadow: "0 26px 60px rgba(0,0,0,0.5)", fontFamily: DISPLAY, fontWeight: 800, fontSize: 80, lineHeight: 1.05 }}>
          <Tape x={300} y={-26} r={-4} />
          Which one would
          <br />
          you actually use?
        </div>
      )}
      <Captions beats={block.beats} top={860} width={1200} size={44} />
      <VoTrack beats={block.beats} />
    </AbsoluteFill>
  );
};

const EndCard: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 40 }}>
      <Img src={staticFile("foco-logo.png")} style={{ height: 90, opacity: pop(f, 0) }} />
      <H size={58} style={{ opacity: pop(f, 8), textTransform: "none" }}>More ADHD apps, tested: tryfoco.com/best-adhd-app</H>
      <div style={{ display: "flex", alignItems: "center", gap: 24, fontFamily: TEXT, fontWeight: 700, fontSize: 42, color: P.ink }}>
        <Tick p={ramp(f, 30, 42)} size={44} />
        <Mark p={ramp(f, 20, 34)}>Subscribe for more real app tests</Mark>
      </div>
    </AbsoluteFill>
  );
};

export const TimerTest: React.FC = () => {
  const f = useCurrentFrame();
  const musicVol = interpolate(f, [0, 30, TIMERS_TOTAL - 60, TIMERS_TOTAL], [0, 0.06, 0.06, 0], { extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 85% 0%, rgba(124,58,237,0.38), transparent 55%), radial-gradient(ellipse at 0% 100%, rgba(251,146,60,0.10), transparent 50%), ${P.desk}` }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 6, background: "linear-gradient(90deg, #7C3AED, #A78BFA, #FB923C, #7C3AED)", boxShadow: "0 0 24px rgba(124,58,237,0.9)" }} />
      <Audio src={staticFile("music/dreamscape.mp3")} volume={musicVol} loop />
      <div style={{ position: "absolute", left: SHEET.x, top: SHEET.y, width: SHEET.w, height: SHEET.h, background: P.paper, border: "2px solid rgba(167,139,250,0.4)", borderRadius: 20, boxShadow: "0 30px 80px rgba(0,0,0,0.6), 0 0 60px rgba(124,58,237,0.25)", transform: "rotate(-0.3deg)", overflow: "hidden" }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 150, bottom: 0, backgroundImage: `repeating-linear-gradient(to bottom, transparent 0 ${RULE - 2}px, rgba(167,139,250,0.14) ${RULE - 2}px ${RULE}px)` }} />
        <div style={{ position: "absolute", left: 60, right: 60, top: 26, height: 22, display: "flex", justifyContent: "space-between" }}>
          {Array.from({ length: 30 }, (_, i) => <div key={i} style={{ width: 22, height: 22, borderRadius: 999, background: P.desk }} />)}
        </div>
        {BLOCKS.map((blk, k) => {
          const len = blk.beats.reduce((s, x) => s + x.len, 0);
          const kind = blk.beats[0].beat.scene;
          return (
            <Sequence key={k} from={blk.from} durationInFrames={len}>
              {kind !== "hook" && <Audio src={staticFile("sfx/whoosh.wav")} volume={0.35} />}
              <Page>
                {kind === "hook" && <HookBlock block={blk} />}
                {kind === "app" && <AppBlock block={blk} />}
                {kind === "recap" && <RecapBlock block={blk} />}
              </Page>
            </Sequence>
          );
        })}
        <Sequence from={TIMERS_TOTAL - END_CARD}>
          <Page>
            <EndCard />
          </Page>
        </Sequence>
      </div>
      {f < TIMERS_TOTAL - END_CARD && <Avatar amp={ampAt(f, VO_STARTS, ENV as Record<string, number[]>)} size={180} x={1920 - 180 - 40} y={1080 - 180 - 34} />}
    </AbsoluteFill>
  );
};
