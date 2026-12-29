// "Same 5 tasks, 5 to-do apps: which one got us to start?" (16:9 YouTube). Plan: tasks/video-plan-same-5-tasks.md.
// Every app shot is a real recording of us using it: web apps via scripts/record-web-apps.js (public/handson/*.webm),
// FOCO via our phone recording (public/demo-clips/voice.mp4). Paper to-do list look from PaperReview, so the series matches.
// Voice: Kokoro am_michael (tts/handson-vo.mjs). No prices or paywall screens on screen; FOCO is never called free.
import React from "react";
import { AbsoluteFill, Img, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio, Video } from "@remotion/media";
import { CAP } from "../Composition";
import { DISPLAY, P, RULE, TEXT } from "../todolists/PaperFrames";
import { H, Mark, Page, SHEET, Tape, Tick, Write, pop, ramp } from "../todolists/PaperReview";
import VO_LINES from "./vo-lines.json";
import VO from "./vo.json";
import ENV from "./env.json";
import { Avatar, ampAt } from "./kit";

const FPS = 30;
const LINES = (VO_LINES as { lines: Record<string, string> }).lines;
const DUR = VO as Record<string, number>;
const GAP = 0.45;

const TASKS = ["Clean the kitchen", "Submit the report every Friday at 4pm", "Call the dentist tomorrow", "Reply to the emails I've been avoiding", "Plan the week"];
const TESTS = ["Add the 5 tasks", "Break the big one down", "Help me start"];

type AppId = "tweek" | "pomofocus" | "superprod" | "goblin" | "foco";
const APPS: Record<AppId, { name: string; icon: string; tile: string; url?: string; best: string; breaks: string }> = {
  tweek: { name: "Tweek", icon: "apps/tweek-icon.svg", tile: "#111", url: "tweek.so", best: "A calm view of your week", breaks: "A task that's too big to start" },
  pomofocus: { name: "Pomofocus", icon: "apps/pomofocus-icon.png", tile: "transparent", url: "pomofocus.io", best: "You already know the first step", breaks: "The big task stays one 25-minute block" },
  superprod: { name: "Super Productivity", icon: "apps/superprod-icon.svg", tile: "#fff", url: "app.super-productivity.com", best: "People who love a system", breaks: "Setting it up can become the task" },
  goblin: { name: "Goblin Tools", icon: "apps/goblin-icon.png", tile: "transparent", url: "goblin.tools", best: "A task too big to look at", breaks: "You get the steps, then you're on your own" },
  foco: { name: "FOCO", icon: "apps/foconew-icon.png", tile: "transparent", best: "You have the list and still can't start", breaks: "Built for starting, not big team projects" },
};
const ORDER: AppId[] = ["tweek", "pomofocus", "superprod", "goblin", "foco"];

// a cut of a real recording: source file, seconds in/out, crop box in source pixels, fastest allowed speed
type Clip = { src: string; from: number; to: number; crop: [number, number, number, number]; maxRate?: number };
// test results as they happen: y = passed, n = not in our test, undefined = not reached yet
type Tests = [("y" | "n")?, ("y" | "n")?, ("y" | "n")?];
type Beat =
  | { scene: "hook"; vo: string; step: number }
  | { scene: "app"; vo: string; app: AppId; clip?: Clip; tests: Tests; verdict?: boolean; note?: string }
  | { scene: "recap"; vo: string; row: number };

const WEB = (app: string, from: number, to: number, crop: Clip["crop"], maxRate = 1.4): Clip => ({ src: `handson/${app}.webm`, from, to, crop, maxRate });
const PHONE = (from: number, to: number, maxRate = 1.2): Clip => ({ src: "demo-clips/voice.mp4", from, to, crop: [0, 0, 384, 832], maxRate });

const BEATS: Beat[] = [
  ...["h1", "h2", "h3", "h4"].map((vo, step) => ({ scene: "hook" as const, vo, step })),
  // Tweek (recorded 2026-10-25, guest mode)
  { scene: "app", vo: "tw1", app: "tweek", clip: WEB("tweek", 12.8, 24, [0, 0, 1200, 750], 2.4), tests: [] },
  { scene: "app", vo: "tw2", app: "tweek", clip: WEB("tweek", 24, 36.8, [0, 0, 1200, 750], 2.4), tests: ["y"] },
  { scene: "app", vo: "tw3", app: "tweek", clip: WEB("tweek", 37, 41, [240, 0, 960, 600]), tests: ["y", "n", "n"], note: "Subtasks: upgrade needed" },
  { scene: "app", vo: "tw4", app: "tweek", verdict: true, tests: ["y", "n", "n"] },
  // Pomofocus
  { scene: "app", vo: "pf1", app: "pomofocus", clip: WEB("pomofocus", 5.5, 33.5, [300, 0, 840, 525], 3), tests: ["y"] },
  { scene: "app", vo: "pf2", app: "pomofocus", clip: WEB("pomofocus", 34, 45, [300, 0, 840, 525]), tests: ["y", "n", "y"] },
  { scene: "app", vo: "pf3", app: "pomofocus", verdict: true, tests: ["y", "n", "y"] },
  // Super Productivity
  { scene: "app", vo: "sp1", app: "superprod", clip: WEB("superprod", 9, 24.2, [280, 0, 1000, 625], 2.6), tests: ["y"] },
  { scene: "app", vo: "sp2", app: "superprod", clip: WEB("superprod", 24.2, 33, [280, 0, 1000, 625], 1.6), tests: ["y", "y"] },
  { scene: "app", vo: "sp3", app: "superprod", clip: WEB("superprod", 34, 41.3, [440, 0, 1000, 625]), tests: ["y", "y", "y"] },
  { scene: "app", vo: "sp4", app: "superprod", verdict: true, tests: ["y", "y", "y"] },
  // Goblin Tools
  { scene: "app", vo: "gb1", app: "goblin", clip: WEB("goblin", 3.5, 18.6, [60, 0, 1320, 825], 2), tests: ["y"] },
  { scene: "app", vo: "gb2", app: "goblin", clip: WEB("goblin", 19.5, 28.3, [60, 60, 1320, 825]), tests: ["y", "y"] },
  { scene: "app", vo: "gb3", app: "goblin", clip: WEB("goblin", 28.6, 36, [40, 80, 1320, 825]), tests: ["y", "y", "y"] },
  { scene: "app", vo: "gb4", app: "goblin", verdict: true, tests: ["y", "y", "y"] },
  // FOCO (our phone recording)
  { scene: "app", vo: "fo1", app: "foco", clip: PHONE(36, 41.5), tests: [], note: "Full disclosure: we make this one" },
  { scene: "app", vo: "fo2", app: "foco", clip: PHONE(15, 30, 2.2), tests: ["y"] },
  { scene: "app", vo: "fo3", app: "foco", clip: PHONE(41, 58, 2.2), tests: ["y", "y"] },
  { scene: "app", vo: "fo4", app: "foco", clip: PHONE(69, 89, 2), tests: ["y", "y", "y"] },
  { scene: "app", vo: "fo5", app: "foco", clip: PHONE(103, 121, 2), tests: ["y", "y", "y"] },
  { scene: "app", vo: "fo6", app: "foco", verdict: true, tests: ["y", "y", "y"] },
  ...["r1", "r2", "r3", "r4"].map((vo, row) => ({ scene: "recap" as const, vo, row })),
];

// a beat lasts its narration, or longer when its clip would otherwise play faster than maxRate
const lenOf = (b: Beat) => {
  const vo = DUR[b.vo] + GAP;
  const clip = b.scene === "app" && b.clip ? (b.clip.to - b.clip.from) / (b.clip.maxRate ?? 1.4) : 0;
  return Math.round(Math.max(vo, clip, b.scene === "app" && b.verdict ? vo + 0.6 : 0) * FPS);
};
const STARTS: number[] = [];
BEATS.reduce((acc, b) => (STARTS.push(acc), acc + lenOf(b)), 0);
const END_CARD = 5 * FPS;
export const HANDS_TOTAL = STARTS[STARTS.length - 1] + lenOf(BEATS[BEATS.length - 1]) + END_CARD;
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

// ---------- shared pieces ----------
const AppIcon: React.FC<{ id: AppId; size: number; style?: React.CSSProperties }> = ({ id, size, style }) => {
  const a = APPS[id];
  const tiled = a.tile !== "transparent";
  return (
    <div style={{ width: size, height: size, borderRadius: size * 0.23, background: a.tile, display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden", flex: "none", boxShadow: "0 10px 26px rgba(0,0,0,0.45)", ...style }}>
      <Img src={staticFile(a.icon)} style={{ width: tiled ? size * 0.62 : size, height: tiled ? size * 0.62 : size, objectFit: "contain" }} />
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
  if (f > DUR[vo] * FPS + 6) return null; // the clip may run on after the line ends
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
        <Audio src={staticFile(`handson-vo/${beat.vo}.wav`)} />
      </Sequence>
    ))}
  </>
);

// a cut of a recording, cropped and sped up to fill its beat
const ClipView: React.FC<{ clip: Clip; len: number; w: number; h: number }> = ({ clip, len, w, h }) => {
  const [cx, cy, cw] = clip.crop;
  const s = w / cw;
  const srcW = clip.src.endsWith(".webm") ? 1440 : 384;
  const srcH = clip.src.endsWith(".webm") ? 900 : 832;
  const rate = (clip.to - clip.from) / (len / FPS);
  return (
    <div style={{ width: w, height: h, overflow: "hidden", position: "relative", background: "#fff" }}>
      <Video src={staticFile(clip.src)} trimBefore={Math.round(clip.from * FPS)} playbackRate={rate} muted style={{ position: "absolute", left: -cx * s, top: -cy * s, width: srcW * s, height: srcH * s }} />
    </div>
  );
};

// a browser window taped to the sheet, holding a recording (or the app's final still on verdict beats)
const BROWSER = { x: 590, y: 140, w: 1000 };
const Browser: React.FC<{ id: AppId; children: React.ReactNode; h: number }> = ({ id, children, h }) => (
  <div style={{ position: "absolute", left: BROWSER.x, top: BROWSER.y, width: BROWSER.w, transform: "rotate(1.2deg)", boxShadow: "0 26px 60px rgba(0,0,0,0.55)", borderRadius: 14, overflow: "visible" }}>
    <Tape x={BROWSER.w / 2 - 90} y={-24} r={-2} />
    <div style={{ height: 44, background: "#e8e6ef", borderRadius: "14px 14px 0 0", display: "flex", alignItems: "center", gap: 10, padding: "0 18px" }}>
      {["#ff5f57", "#febc2e", "#28c840"].map((c) => <div key={c} style={{ width: 14, height: 14, borderRadius: 99, background: c }} />)}
      <div style={{ marginLeft: 18, flex: 1, height: 28, borderRadius: 8, background: "#fff", fontFamily: TEXT, fontWeight: 700, fontSize: 18, color: "#555", display: "flex", alignItems: "center", paddingLeft: 14 }}>{APPS[id].url}</div>
    </div>
    <div style={{ height: h, overflow: "hidden", borderRadius: "0 0 14px 14px" }}>{children}</div>
  </div>
);

const PHONE_BOX = { x: 1040, y: 96, h: 790 };
const Phone: React.FC<{ children: React.ReactNode; w: number }> = ({ children, w }) => (
  <div style={{ position: "absolute", left: PHONE_BOX.x, top: PHONE_BOX.y, width: w + 24, padding: 12, background: "#0a0410", borderRadius: 54, border: "3px solid rgba(167,139,250,0.5)", transform: "rotate(2deg)", boxShadow: "0 26px 60px rgba(0,0,0,0.6)" }}>
    <Tape x={(w + 24) / 2 - 90} y={-26} r={-3} />
    <div style={{ borderRadius: 42, overflow: "hidden" }}>{children}</div>
  </div>
);

// ---------- HOOK ----------
const HookBlock: React.FC<{ block: Block }> = ({ block }) => {
  const f = useCurrentFrame();
  const i = currentIdx(block.beats, f);
  const at = (n: number) => block.beats[n].at;
  return (
    <AbsoluteFill>
      {i === 0 && (
        <>
          <H size={110} style={{ position: "absolute", left: 110, top: 100 }}>
            <Write p={ramp(f, 4, 20)}>5 things to do.</Write>
          </H>
          <H size={110} style={{ position: "absolute", left: 110, top: 220 }}>
            <Write p={ramp(f, 40, 56)}><Mark p={ramp(f, 56, 70)}>1 new app.</Mark></Write>
          </H>
          <div style={{ position: "absolute", left: 1080, top: 300, width: 560, padding: "16px 16px 54px", background: "#0a0410", border: "2px solid rgba(167,139,250,0.4)", transform: `rotate(3deg) scale(${0.9 + 0.1 * pop(f, 0)})`, boxShadow: "0 22px 50px rgba(0,0,0,0.55)" }}>
            <Tape x={190} y={-26} r={-3} />
            <Video src={staticFile("pitch/broll/stuck.mp4")} muted style={{ width: 528, height: 297, objectFit: "cover", display: "block" }} />
          </div>
        </>
      )}
      {i >= 1 && (
        <>
          <H size={96} style={{ position: "absolute", left: 110, top: 90 }}>
            <Write p={ramp(f, at(1), at(1) + 14)}>Same 5 tasks.</Write>
          </H>
          <H size={96} style={{ position: "absolute", left: 110, top: 194 }}>
            <Write p={ramp(f, at(1) + 22, at(1) + 36)}><Mark p={ramp(f, at(1) + 36, at(1) + 50)}>5 apps.</Mark></Write>
          </H>
          <div style={{ position: "absolute", left: 110, top: 360, display: "flex", flexDirection: "column" }}>
            {TASKS.map((t, k) => (
              <div key={t} style={{ height: RULE, display: "flex", alignItems: "center", gap: 26 }}>
                <span style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 34, color: P.tick, width: 30 }}>{k + 1}</span>
                <Write p={ramp(f, at(1) + 40 + k * 10, at(1) + 52 + k * 10)} style={{ fontFamily: TEXT, fontWeight: 700, fontSize: 38, color: P.ink }}>{t}</Write>
              </div>
            ))}
          </div>
          {/* the test, h3 */}
          <div style={{ position: "absolute", left: 1010, top: 360, display: "flex", flexDirection: "column", gap: 26, opacity: i >= 2 ? 1 : 0 }}>
            <div style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 44, color: "#A78BFA", textTransform: "uppercase" }}>The test</div>
            {TESTS.map((t, k) => (
              <div key={t} style={{ display: "flex", alignItems: "center", gap: 24 }}>
                <Tick p={0} size={46} ring={k === 2 && f > at(2) + 70} />
                <Write p={ramp(f, at(2) + 6 + k * 22, at(2) + 20 + k * 22)} style={{ fontFamily: TEXT, fontWeight: 700, fontSize: 42, color: P.ink }}>{k === 2 ? <Mark p={ramp(f, at(2) + 70, at(2) + 84)}>{t}</Mark> : t}</Write>
              </div>
            ))}
          </div>
          {/* h4: the five apps */}
          <div style={{ position: "absolute", left: 1010, top: 130, display: "flex", gap: 22, opacity: i >= 3 ? 1 : 0 }}>
            {ORDER.map((id, k) => (
              <div key={id} style={{ transform: `scale(${pop(f, at(3) + 4 + k * 5, 12)}) rotate(${k % 2 ? 4 : -4}deg)` }}>
                <AppIcon id={id} size={100} />
              </div>
            ))}
          </div>
        </>
      )}
      <Captions beats={block.beats} top={850} width={1300} size={50} />
      <VoTrack beats={block.beats} />
    </AbsoluteFill>
  );
};

// ---------- APP ----------
const TestList: React.FC<{ tests: Tests; prev: Tests; at: number }> = ({ tests, prev, at }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      {TESTS.map((t, k) => {
        const v = tests[k];
        const fresh = v && v !== prev[k];
        const p = v === "y" ? (fresh ? ramp(f, at + 12, at + 24) : 1) : 0;
        return (
          <div key={t} style={{ display: "flex", alignItems: "center", gap: 20, opacity: v === "n" ? 0.75 : 1 }}>
            <div style={{ position: "relative" }}>
              <Tick p={p} size={40} />
              {v === "n" && (
                <svg width={40} height={40} viewBox="0 0 40 40" style={{ position: "absolute", left: 0, top: 0, opacity: fresh ? ramp(f, at + 12, at + 20) : 1 }}>
                  <path d="M11 11 L29 29 M29 11 L11 29" stroke="#A78BFA" strokeWidth={5} strokeLinecap="round" />
                </svg>
              )}
            </div>
            <span style={{ fontFamily: TEXT, fontWeight: 700, fontSize: 32, color: v ? P.ink : P.muted, textDecoration: v === "n" ? "line-through" : "none", textDecorationColor: "#A78BFA" }}>{t}</span>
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
  const prevTests: Tests = i > 0 ? (block.beats[i - 1].beat as Extract<Beat, { scene: "app" }>).tests : [];
  const longest = Math.max(...a.name.split(" ").map((w) => w.length));
  const nameSize = Math.min(80, Math.floor(370 / (longest * 0.8)));
  const phone = id === "foco";
  const phoneW = Math.round(PHONE_BOX.h * (384 / 832));
  const browserH = Math.round(BROWSER.w / 1.6);
  const still = staticFile(`handson/stills/${id}.png`);
  const media = b.clip ? (
    <Sequence key={b.vo} from={cur.at} durationInFrames={cur.len} layout="none">
      <ClipView clip={b.clip} len={cur.len} w={phone ? phoneW : BROWSER.w} h={phone ? PHONE_BOX.h : browserH} />
    </Sequence>
  ) : (
    <Img src={still} style={{ width: phone ? phoneW : BROWSER.w, height: phone ? PHONE_BOX.h : browserH, objectFit: "cover", objectPosition: "50% 0%", display: "block" }} />
  );
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 110, top: 96, display: "flex", alignItems: "center", gap: 24, opacity: pop(f, 0, 15) }}>
        <AppIcon id={id} size={92} />
        <H size={nameSize} style={{ whiteSpace: "normal", width: 360 }}>{a.name}</H>
      </div>
      {!b.verdict ? (
        <div style={{ position: "absolute", left: 114, top: 290 }}>
          <TestList tests={b.tests} prev={prevTests} at={cur.at} />
          {b.note && (
            <div style={{ marginTop: 44, display: "inline-block", padding: "12px 22px", background: P.tick, color: "#0a0410", fontFamily: DISPLAY, fontWeight: 800, fontSize: 30, transform: `rotate(-2deg) scale(${pop(f, cur.at + 30)})`, boxShadow: "0 12px 30px rgba(0,0,0,0.4)" }}>{b.note}</div>
          )}
        </div>
      ) : (
        <div style={{ position: "absolute", left: 114, top: 270, width: 500, display: "flex", flexDirection: "column", gap: 36 }}>
          {([["Best for", a.best, "#A78BFA"], ["Where it breaks", a.breaks, P.tick]] as const).map(([label, text, color], k) => (
            <div key={label}>
              <Write p={ramp(f, cur.at + 2 + k * 40, cur.at + 12 + k * 40)} style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 40, textTransform: "uppercase", color }}>{label}</Write>
              <Write p={ramp(f, cur.at + 8 + k * 40, cur.at + 26 + k * 40)} style={{ fontFamily: TEXT, fontWeight: 700, fontSize: 40, lineHeight: 1.3, color: P.ink, marginTop: 6 }}>{text}</Write>
            </div>
          ))}
        </div>
      )}
      {phone ? <Phone w={phoneW}>{media}</Phone> : <Browser id={id} h={browserH}>{media}</Browser>}
      <Captions beats={block.beats} top={830} width={440} size={40} />
      <VoTrack beats={block.beats} />
    </AbsoluteFill>
  );
};

// ---------- RECAP ----------
const SCORE: Record<AppId, string> = { tweek: "ynn", pomofocus: "yny", superprod: "yyy", goblin: "yyy", foco: "yyy" };
const PICKS: [AppId, string][] = [["tweek", "A calm week view"], ["pomofocus", "You know the first step"], ["superprod", "You love systems"], ["goblin", "Too big to look at"], ["foco", "Can't start"]];
const RecapBlock: React.FC<{ block: Block }> = ({ block }) => {
  const f = useCurrentFrame();
  const at = (n: number) => block.beats[n].at;
  const i = currentIdx(block.beats, f);
  // r2 names the first three picks, r3 the last two
  const pickAt = (k: number) => (k < 3 ? at(1) + Math.round((block.beats[1].len * k) / 3.2) : at(2) + Math.round((block.beats[2].len * (k - 3)) / 2.2)) + 6;
  const COL = 150;
  return (
    <AbsoluteFill>
      <H size={84} style={{ position: "absolute", left: 110, top: 86 }}>
        <Write p={ramp(f, 0, 16)}>What our test showed</Write>
      </H>
      <div style={{ position: "absolute", left: 110, top: 210, display: "flex", flexDirection: "column", opacity: i === 3 ? 0.25 : 1 }}>
        <div style={{ display: "flex", height: 70, alignItems: "flex-end", paddingLeft: 420 }}>
          {["Add", "Break down", "Start"].map((t) => <div key={t} style={{ width: COL, textAlign: "center", fontFamily: TEXT, fontWeight: 700, fontSize: 24, color: P.muted }}>{t}</div>)}
          <div style={{ width: 520, paddingLeft: 40, fontFamily: TEXT, fontWeight: 700, fontSize: 24, color: P.muted }}>Pick it if...</div>
        </div>
        {ORDER.map((id, r) => {
          const lit = f >= pickAt(r);
          return (
            <div key={id} style={{ display: "flex", alignItems: "center", height: 108, borderTop: "2px solid rgba(167,139,250,0.14)" }}>
              <div style={{ width: 420, display: "flex", alignItems: "center", gap: 20 }}>
                <AppIcon id={id} size={62} />
                <H size={APPS[id].name.length > 12 ? 30 : 40}>{APPS[id].name}</H>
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
              <div style={{ width: 560, paddingLeft: 40, fontFamily: TEXT, fontWeight: 700, fontSize: 34, color: P.ink }}>
                <Write p={ramp(f, pickAt(r), pickAt(r) + 12)}>{lit ? <Mark p={ramp(f, pickAt(r) + 8, pickAt(r) + 18)}>{PICKS[r][1]}</Mark> : PICKS[r][1]}</Write>
              </div>
            </div>
          );
        })}
      </div>
      {i === 3 && (
        <div style={{ position: "absolute", left: 420, top: 330, padding: "50px 70px", background: "#A78BFA", color: "#0a0410", transform: `rotate(-2.5deg) scale(${pop(f, at(3) + 4)})`, boxShadow: "0 26px 60px rgba(0,0,0,0.5)", fontFamily: DISPLAY, fontWeight: 800, fontSize: 84, lineHeight: 1.05 }}>
          <Tape x={300} y={-26} r={-4} />
          Where does your
          <br />
          list break?
        </div>
      )}
      <Captions beats={block.beats} top={860} width={1300} size={46} />
      <VoTrack beats={block.beats} />
    </AbsoluteFill>
  );
};

const EndCard: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 40 }}>
      <Img src={staticFile("foco-logo.png")} style={{ height: 90, opacity: pop(f, 0) }} />
      <H size={60} style={{ opacity: pop(f, 8), textTransform: "none" }}>More ADHD apps, tested: tryfoco.com/best-adhd-app</H>
      <div style={{ display: "flex", alignItems: "center", gap: 24, fontFamily: TEXT, fontWeight: 700, fontSize: 42, color: P.ink }}>
        <Tick p={ramp(f, 30, 42)} size={44} />
        <Mark p={ramp(f, 20, 34)}>Subscribe for more real app tests</Mark>
      </div>
    </AbsoluteFill>
  );
};

export const HandsOn: React.FC = () => {
  const f = useCurrentFrame();
  const musicVol = interpolate(f, [0, 30, HANDS_TOTAL - 60, HANDS_TOTAL], [0, 0.06, 0.06, 0], { extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 85% 0%, rgba(124,58,237,0.35), transparent 55%), radial-gradient(ellipse at 0% 100%, rgba(167,139,250,0.12), transparent 50%), ${P.desk}` }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 6, background: "linear-gradient(90deg, #7C3AED, #A78BFA, #7C3AED)", boxShadow: "0 0 24px rgba(124,58,237,0.9)" }} />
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
              {kind !== "hook" && <Audio src={staticFile("sfx/page-turn.wav")} volume={0.4} />}
              <Page>
                {kind === "hook" && <HookBlock block={blk} />}
                {kind === "app" && <AppBlock block={blk} />}
                {kind === "recap" && <RecapBlock block={blk} />}
              </Page>
            </Sequence>
          );
        })}
        <Sequence from={HANDS_TOTAL - END_CARD}>
          <Page>
            <EndCard />
          </Page>
        </Sequence>
      </div>
      {f < HANDS_TOTAL - END_CARD && <Avatar amp={ampAt(f, VO_STARTS, ENV as Record<string, number[]>)} size={180} x={1920 - 180 - 40} y={1080 - 180 - 34} />}
    </AbsoluteFill>
  );
};
