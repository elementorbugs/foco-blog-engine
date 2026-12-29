// "Best Planner Apps for ADHD 2026: sorted by where you get stuck" (16:9 YouTube review).
// Script: planners/SCRIPT.md. Voice: tts/planners-vo.mjs -> public/planners-vo + vo.json (seconds per line).
// Screenshots: official App Store images in public/apps (scripts/fetch-app-images.js). No prices anywhere.
import React from "react";
import { AbsoluteFill, Easing, Img, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import { Background, BODY, C, CAP, HEAD } from "../Composition";
import VO_LINES from "./vo-lines.json";
import VO from "./vo.json";

export const PR_FPS = 30;
const LINES = (VO_LINES as { lines: Record<string, string> }).lines;
const DUR = VO as Record<string, number>;
const GAP = 0.4; // breath after each line (s)

type AppId = "structured" | "tiimo" | "foco" | "goblin" | "llamalife" | "todoist" | "sunsama" | "motion";
const APPS: Record<AppId, { name: string; color: string; ratio: number; best: string; watch?: string }> = {
  structured: { name: "Structured", color: "#FB7185", ratio: 1000 / 2171, best: "Visual thinkers who need to see the day", watch: "A planner first; AI subtasks need the newest iPhones" },
  tiimo: { name: "Tiimo", color: "#C4B5FD", ratio: 1000 / 2173, best: "Time blindness, with a calm, gentle look", watch: "Built around planning the whole day" },
  foco: { name: "FOCO", color: C.primary2, ratio: 1000 / 2173, best: "Task paralysis, plus capture, calendar and focus in one app" },
  goblin: { name: "Goblin Tools", color: "#4ADE80", ratio: 1000 / 1778, best: "A quick, no-frills breakdown", watch: "A set of helpers, not a planner: no calendar" },
  llamalife: { name: "Llama Life", color: "#FACC15", ratio: 1000 / 1778, best: "Drifting, or hyperfocusing past your limit", watch: "You still decide what goes on the list" },
  todoist: { name: "Todoist", color: "#F87171", ratio: 1000 / 2173, best: "Catching everything, so nothing lives in your head", watch: "Holds tasks, doesn't help you start them" },
  sunsama: { name: "Sunsama", color: "#60A5FA", ratio: 1000 / 1778, best: "Overplanning and busy work days", watch: "The daily ritual is easy to skip on a bad day" },
  motion: { name: "Motion", color: "#E879F9", ratio: 1000 / 1778, best: "Letting the computer make scheduling calls", watch: "A lot of system to set up" },
};
const ORDER: AppId[] = ["structured", "tiimo", "foco", "goblin", "llamalife", "todoist", "sunsama", "motion"];

const STUCK = [
  { title: "I can't see my day", apps: ["structured", "tiimo"] as AppId[] },
  { title: "I can't start", apps: ["foco", "goblin"] as AppId[] },
  { title: "I drift mid-task", apps: ["llamalife"] as AppId[] },
  { title: "I forget things, or plan too much", apps: ["todoist", "sunsama", "motion"] as AppId[] },
];

// shot = [screenshot number, focus x, focus y, zoom]
type Shot = [number, number, number, number];
type Beat =
  | { scene: "hook"; vo: string; step: number }
  | { scene: "chapter"; vo: string; n: number }
  | { scene: "app"; vo: string; app: AppId; shot?: Shot; label?: string; card?: "best" | "watch" }
  | { scene: "table"; vo: string }
  | { scene: "recap"; vo: string; row: number };

const app = (id: AppId, beats: [string, Shot, string][], vos: [string, string?]): Beat[] => [
  ...beats.map(([vo, shot, label]) => ({ scene: "app" as const, vo, app: id, shot, label })),
  { scene: "app", vo: vos[0], app: id, card: "best" },
  ...(vos[1] ? [{ scene: "app" as const, vo: vos[1], app: id, card: "watch" as const }] : []),
];

const BEATS: Beat[] = [
  ...["h1", "h2", "h3", "h4", "h5"].map((vo, step) => ({ scene: "hook" as const, vo, step })),
  { scene: "chapter", vo: "c1", n: 0 },
  ...app("structured", [
    ["st1", [2, 0.5, 0.45, 1.0], "Your day as one timeline"],
    ["st2", [2, 0.6, 0.55, 1.7], "Every task has a start and an end"],
    ["st3", [3, 0.5, 0.82, 1.8], "Repeat daily or on set weekdays"],
    ["st4", [4, 0.5, 0.74, 1.9], "Type it, AI schedules it"],
    ["st5", [5, 0.45, 0.5, 1.6], "Widgets: what's next, and when"],
  ], ["st6", "st7"]),
  ...app("tiimo", [
    ["ti1", [1, 0.5, 0.5, 1.0], "Built for neurodivergent brains"],
    ["ti2", [3, 0.55, 0.6, 1.6], "Morning · Day · Evening"],
    ["ti3", [5, 0.5, 0.42, 1.7], "AI brain dump"],
    ["ti4", [2, 0.5, 0.25, 1.7], "Brain dump → timed tasks"],
    ["ti5", [6, 0.5, 0.75, 1.6], "A countdown you can see"],
    ["ti6", [4, 0.4, 0.45, 1.6], "Right on your lock screen"],
  ], ["ti7", "ti8"]),
  { scene: "chapter", vo: "c2", n: 1 },
  ...app("foco", [
    ["fo1", [1, 0.5, 0.5, 1.0], "Full disclosure: our app"],
    ["fo2", [2, 0.5, 0.42, 1.5], "Type it, say it, or scan it"],
    ["fo3", [3, 0.5, 0.45, 1.6], "Tiny first steps, minutes each"],
    ["fo4", [10, 0.5, 0.36, 1.6], "A day calendar, week on top"],
    ["fo5", [4, 0.5, 0.55, 1.5], "One timer. One task."],
    ["fo6", [6, 0.5, 0.64, 1.7], "Soundscapes + a companion"],
    ["fo7", [12, 0.5, 0.45, 1.5], "Stuck? Talk it out"],
    ["fo8", [5, 0.5, 0.6, 1.6], "Routines + reminders"],
    ["fo9", [11, 0.5, 0.42, 1.6], "Progress, streaks, journal"],
  ], ["fo10"]),
  ...app("goblin", [
    ["gb1", [1, 0.5, 0.2, 1.4], "Magic ToDo"],
    ["gb2", [1, 0.4, 0.36, 1.9], "Type a task, get the steps"],
    ["gb3", [1, 0.85, 0.36, 2.4], "Spiciness = step size"],
  ], ["gb4", "gb5"]),
  { scene: "chapter", vo: "c3", n: 2 },
  ...app("llamalife", [
    // Llama Life's store images are one panorama cut into 8 strips: 5 = timer screen, 7 = presets, 8 = overview
    ["ll1", [5, 0.5, 0.45, 1.6], "A countdown on every task"],
    ["ll2", [5, 0.5, 0.59, 1.7], "+5 / -5 minutes in one tap"],
    ["ll3", [5, 0.5, 0.73, 1.8], "Start and end time for every task"],
    ["ll4", [7, 0.5, 0.6, 1.6], "Preset lists"],
    ["ll5", [8, 0.5, 0.5, 1.6], "Time planned vs. time spent"],
  ], ["ll6", "ll7"]),
  { scene: "chapter", vo: "c4", n: 3 },
  ...app("todoist", [
    ["td1", [1, 0.5, 0.82, 1.6], "Capture by voice"],
    ["td2", [2, 0.5, 0.45, 1.6], "Understands dates + priority"],
    ["td3", [3, 0.5, 0.6, 1.5], "Projects, calendar, board"],
  ], ["td4", "td5"]),
  ...app("sunsama", [
    ["su1", [3, 0.5, 0.5, 1.0], "A calm daily plan"],
    ["su2", [3, 0.62, 0.58, 1.7], "A time estimate on every task"],
    ["su3", [4, 0.55, 0.62, 1.6], "Drag tasks onto your calendar"],
    ["su4", [1, 0.4, 0.6, 1.5], "Desktop + phone"],
  ], ["su5", "su6"]),
  ...app("motion", [
    ["mo1", [1, 0.3, 0.6, 1.5], "Everything in one place"],
    ["mo2", [5, 0.5, 0.6, 1.6], "AI Agenda"],
    ["mo3", [3, 0.5, 0.68, 1.8], "Auto-scheduled into open slots"],
    ["mo4", [6, 0.5, 0.62, 1.5], "Calendar + search"],
  ], ["mo5", "mo6"]),
  { scene: "table", vo: "t1" },
  { scene: "table", vo: "t2" },
  ...["r1", "r2", "r3", "r4", "r5", "r6", "r7"].map((vo, row) => ({ scene: "recap" as const, vo, row })),
];

const lenOf = (b: Beat) => Math.round((DUR[b.vo] + GAP + (b.scene === "chapter" ? 0.5 : 0)) * PR_FPS);
const STARTS: number[] = [];
BEATS.reduce((acc, b) => (STARTS.push(acc), acc + lenOf(b)), 0);
const END_CARD = 5 * PR_FPS;
export const PR_TOTAL = STARTS[STARTS.length - 1] + lenOf(BEATS[BEATS.length - 1]) + END_CARD;

// Consecutive beats of the same scene (and app) play as one block, so headers animate in once
type Block = { from: number; beats: { beat: Beat; at: number; len: number }[] };
const BLOCKS: Block[] = [];
BEATS.forEach((b, i) => {
  const key = (x: Beat) => x.scene + (x.scene === "app" ? x.app : x.scene === "chapter" ? x.n : "");
  const last = BLOCKS[BLOCKS.length - 1];
  if (!last || key(last.beats[0].beat) !== key(b)) BLOCKS.push({ from: STARTS[i], beats: [] });
  const blk = BLOCKS[BLOCKS.length - 1];
  blk.beats.push({ beat: b, at: STARTS[i] - blk.from, len: lenOf(b) });
});

const pop = (f: number, at: number, damping = 13) => spring({ frame: f - at, fps: PR_FPS, config: { damping } });
const icon = (id: AppId) => staticFile(`apps/${id}-icon.png`);
const currentIdx = (beats: Block["beats"], f: number) => {
  let i = 0;
  while (i + 1 < beats.length && f >= beats[i + 1].at) i++;
  return i;
};

// Word-by-word caption, spoken word lit in a purple pill. Kokoro has no timestamps, so timing is
// spread by word length plus a pause after punctuation (same approach as the ClipDemo VSL cut).
const WordCaption: React.FC<{ vo: string; size?: number; left?: number; right?: number; top: number }> = ({ vo, size = 56, left = 120, right = 120, top }) => {
  const f = useCurrentFrame();
  const words = LINES[vo].split(" ");
  const weight = words.map((w) => w.length + 2 + (/[.,?!]$/.test(w) ? 5 : 0));
  const total = weight.reduce((a, b) => a + b, 0);
  const startOf: number[] = [];
  weight.reduce((acc, w) => (startOf.push((acc / total) * DUR[vo] * PR_FPS), acc + w), 0);
  const chunks: number[][] = [[]];
  words.forEach((w, i) => {
    const cur = chunks[chunks.length - 1];
    cur.push(i);
    if ((cur.length === 4 || /[.,?!]$/.test(w)) && i < words.length - 1) chunks.push([]);
  });
  let active = 0;
  while (active + 1 < words.length && f >= startOf[active + 1]) active++;
  const chunk = chunks.find((c) => c.includes(active))!;
  const inQ = pop(f, startOf[chunk[0]], 14);
  return (
    <div style={{ position: "absolute", left, right, top, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "4px 14px", transform: `scale(${0.88 + inQ * 0.12})`, opacity: Math.min(1, inQ * 1.5) }}>
      {chunk.map((i) => {
        const on = i === active;
        return (
          <span
            key={i}
            style={{
              fontFamily: CAP, fontWeight: 900, fontSize: size, lineHeight: 1.15, textTransform: "uppercase", letterSpacing: -0.5,
              color: "#fff", padding: "2px 14px", borderRadius: 14,
              background: on ? C.primary : "transparent",
              boxShadow: on ? "0 8px 24px rgba(124,58,237,0.5)" : "none",
              WebkitTextStroke: on ? "0px" : "8px #0a0612", paintOrder: "stroke fill",
              transform: `rotate(${on ? -2 : 0}deg)`,
            }}
          >
            {words[i]}
          </span>
        );
      })}
    </div>
  );
};

const VoTrack: React.FC<{ beats: Block["beats"] }> = ({ beats }) => (
  <>
    {beats.map(({ beat, at, len }) => (
      <Sequence key={beat.vo} from={at} durationInFrames={len}>
        <Audio src={staticFile(`planners-vo/${beat.vo}.wav`)} />
      </Sequence>
    ))}
  </>
);

const Chip: React.FC<{ children: React.ReactNode; color?: string; size?: number; style?: React.CSSProperties }> = ({ children, color = C.primary2, size = 34, style }) => (
  <div style={{ display: "inline-flex", alignItems: "center", gap: 14, padding: "14px 30px", borderRadius: 999, background: "rgba(255,255,255,0.05)", border: `2px solid ${color}66`, color: "#fff", fontFamily: BODY, fontWeight: 700, fontSize: size, ...style }}>
    {children}
  </div>
);

// ---------- PRESENTER ----------
// Arcads avatar (situation "Fiona"), lip-synced to a block's narration: public/planners-avatar/<block>.mp4,
// built from public/planners-avatar-audio/<block>.wav, so each clip starts at its block's frame 0.
// Clips are 736x1312 and muted here: VoTrack carries the sound.
type Rect = { x: number; y: number; w: number; h: number };
const AV_RATIO = 736 / 1312;
const AV_FULL: Rect = { x: (1920 - 1080 * AV_RATIO) / 2, y: 0, w: 1080 * AV_RATIO, h: 1080 };
const AV_PIP: Rect = { x: 56, y: 1080 - 56 - 470, w: 470 * AV_RATIO, h: 470 };
const AV_PANEL: Rect = { x: 150, y: 90, w: 900 * AV_RATIO, h: 900 };
const HAS_OUTRO_CLIP = false; // 14-r67.mp4 (r6 + r7) not generated yet: flip once it's in public/planners-avatar
const mix = (a: Rect, b: Rect, t: number): Rect => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, w: a.w + (b.w - a.w) * t, h: a.h + (b.h - a.h) * t });

const Presenter: React.FC<{ clip: string; rect: Rect; radius?: number; backdrop?: number; opacity?: number }> = ({ clip, rect, radius = 28, backdrop = 0, opacity = 1 }) => {
  const src = staticFile(`planners-avatar/${clip}.mp4`);
  return (
    <>
      {backdrop > 0 && (
        <AbsoluteFill style={{ opacity: backdrop, overflow: "hidden", background: C.bg }}>
          <OffthreadVideo src={src} muted style={{ width: "100%", height: "100%", objectFit: "cover", filter: "blur(40px) brightness(0.45)", transform: "scale(1.15)" }} />
        </AbsoluteFill>
      )}
      <div style={{ position: "absolute", left: rect.x, top: rect.y, width: rect.w, height: rect.h, borderRadius: radius, overflow: "hidden", opacity, border: radius ? `3px solid ${C.primary2}66` : "none", boxShadow: radius ? "0 24px 60px rgba(0,0,0,0.55)" : "none" }}>
        <OffthreadVideo src={src} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </div>
    </>
  );
};

// ---------- HOOK ----------
// h1: presenter full frame; from h2 she shrinks to a bottom-left PiP while the graphics play.
const HookBlock: React.FC<{ block: Block }> = ({ block }) => {
  const f = useCurrentFrame();
  const i = currentIdx(block.beats, f);
  const at = (n: number) => block.beats[n].at;
  const toPip = interpolate(f, [at(1) - 10, at(1) + 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });
  const strike = interpolate(f, [at(1) + 10, at(1) + 30], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const vis = (n: number) => (i === n || (n === 0 && i === 1) ? 1 : 0);
  return (
    <AbsoluteFill>
      {/* h1 + h2: the sticky note that's crossed out */}
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingBottom: 220, opacity: vis(0) }}>
        <div style={{ transform: `rotate(-3deg) scale(${pop(f, at(1) - 4)})`, background: "#FDE68A", color: "#1f1305", padding: "50px 80px", borderRadius: 12, boxShadow: "0 30px 80px rgba(0,0,0,0.5)", fontFamily: BODY, fontWeight: 800, fontSize: 70, position: "relative" }}>
          "I forgot to write it down."
          <div style={{ position: "absolute", left: 50, top: "50%", height: 10, width: `calc(${strike * 100}% - ${strike * 100}px)`, background: "#ef4444", borderRadius: 6 }} />
        </div>
      </AbsoluteFill>
      {/* h3: the real problems */}
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingBottom: 220, gap: 28, opacity: i === 2 ? 1 : 0 }}>
        {["⏳  You can't see time", "🧊  You can't start", "🤯  You plan for three people"].map((t, k) => (
          <div key={t} style={{ transform: `scale(${pop(f, at(2) + 12 + k * 38)})` }}>
            <Chip size={52} color={C.celebrate}>{t}</Chip>
          </div>
        ))}
      </AbsoluteFill>
      {/* h4: eight apps */}
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingBottom: 220, opacity: i === 3 ? 1 : 0 }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 190px)", gap: 44 }}>
          {ORDER.map((id, k) => (
            <div key={id} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12, transform: `scale(${pop(f, at(3) + 6 + k * 5)})` }}>
              <Img src={icon(id)} style={{ width: 150, height: 150, borderRadius: 34, boxShadow: "0 16px 40px rgba(0,0,0,0.5)" }} />
              <div style={{ fontFamily: BODY, fontWeight: 700, fontSize: 28, color: C.muted }}>{APPS[id].name}</div>
            </div>
          ))}
        </div>
      </AbsoluteFill>
      {/* h5: four stuck points */}
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingBottom: 220, opacity: i === 4 ? 1 : 0 }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(2, auto)", gap: 30 }}>
          {STUCK.map((s, k) => (
            <div key={s.title} style={{ transform: `scale(${pop(f, at(4) + 4 + k * 6)})` }}>
              <Chip size={44}>
                <span style={{ fontFamily: HEAD, color: C.primary2 }}>{k + 1}</span> {s.title}
              </Chip>
            </div>
          ))}
        </div>
      </AbsoluteFill>
      <Presenter clip="00-h" rect={mix(AV_FULL, AV_PIP, toPip)} radius={toPip * 28} backdrop={1 - toPip} />
      {block.beats.map(({ beat, at: a, len }, k) => (
        <Sequence key={beat.vo} from={a} durationInFrames={len}>
          <WordCaption vo={beat.vo} size={68} top={800} left={k === 0 ? 120 : 400} />
        </Sequence>
      ))}
      <VoTrack beats={block.beats} />
    </AbsoluteFill>
  );
};

// ---------- CHAPTER CARD ----------
// Presenter panel on the left says the stuck point; the card sits on the right.
const CHAPTER_CLIPS = ["01-c1", "04-c2", "07-c3", "09-c4"];
const ChapterBlock: React.FC<{ block: Block }> = ({ block }) => {
  const f = useCurrentFrame();
  const beat = block.beats[0].beat as Extract<Beat, { scene: "chapter" }>;
  const s = STUCK[beat.n];
  const q = pop(f, 0, 15);
  const textLeft = AV_PANEL.x + AV_PANEL.w + 110;
  return (
    <AbsoluteFill>
      <Audio src={staticFile("sfx/whoosh.wav")} volume={0.35} />
      <Presenter clip={CHAPTER_CLIPS[beat.n]} rect={{ ...AV_PANEL, x: AV_PANEL.x - (1 - q) * 80 }} opacity={Math.min(1, q * 1.5)} />
      <div style={{ position: "absolute", left: textLeft, right: 110, top: 0, bottom: 0, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "flex-start", gap: 36 }}>
        <div style={{ fontFamily: BODY, fontWeight: 800, fontSize: 38, letterSpacing: 8, color: C.celebrate, opacity: q }}>STUCK POINT {beat.n + 1} OF 4</div>
        <div style={{ fontFamily: HEAD, fontWeight: 800, fontSize: 104, color: "#fff", lineHeight: 1.05, transform: `translateY(${(1 - q) * 40}px)`, opacity: q }}>
          "{s.title}"
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 30, marginTop: 20 }}>
          {s.apps.map((id, k) => (
            <div key={id} style={{ display: "flex", alignItems: "center", gap: 16, transform: `scale(${pop(f, 14 + k * 6)})` }}>
              <Img src={icon(id)} style={{ width: 84, height: 84, borderRadius: 20 }} />
              <span style={{ fontFamily: BODY, fontWeight: 700, fontSize: 36, color: C.muted }}>{APPS[id].name}</span>
            </div>
          ))}
        </div>
      </div>
      <VoTrack beats={block.beats} />
    </AbsoluteFill>
  );
};

// ---------- APP SEGMENT ----------
const PHONE_H = 960;
// foco-11 ships with an in-app "FREE · AI uses" banner; the -clean copy has it painted out (no plan badges in videos)
const shotSrc = (id: AppId, n: number) => staticFile(`apps/${id}-${n}${id === "foco" && n === 11 ? "-clean" : ""}.png`);
const Screens: React.FC<{ id: AppId; beats: Block["beats"] }> = ({ id, beats }) => {
  const f = useCurrentFrame();
  const W = Math.round(PHONE_H * APPS[id].ratio);
  // card beats reuse the previous shot, zoomed back out
  const shots: Shot[] = [];
  beats.forEach(({ beat }, k) => {
    const b = beat as Extract<Beat, { scene: "app" }>;
    shots.push(b.shot ?? [shots[k - 1][0], 0.5, 0.5, 1]);
  });
  const i = currentIdx(beats, f);
  const local = f - beats[i].at;
  const cur = shots[i];
  const prev = i > 0 ? shots[i - 1] : ([cur[0], cur[1], cur[2], 1] as Shot);
  const sameImg = prev[0] === cur[0];
  const from = sameImg ? prev : ([cur[0], cur[1], cur[2], 1] as Shot);
  const t = interpolate(local, [4, 34], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });
  // Narrow phone screenshots can't take a real punch-in without cropping the feature off the sides,
  // so the zoom stays gentle and a spotlight (dimmed surround + colored ring) does the pointing.
  const drift = 1 + 0.02 * Math.min(1, local / beats[i].len);
  const gentle = (s: Shot) => 1 + (s[3] - 1) * 0.22;
  const z = (gentle(from) + (gentle(cur) - gentle(from)) * t) * drift;
  const fx = from[1] + (cur[1] - from[1]) * t;
  const fy = from[2] + (cur[2] - from[2]) * t;
  // keep the focus point centered, but never show past the screenshot's edges
  const tx = (W - z * W) / 2; // horizontally centered: side crops hide UI on narrow phone shots
  const ty = Math.min(0, Math.max(PHONE_H - z * PHONE_H, PHONE_H / 2 - fy * z * PHONE_H));
  const swap = sameImg ? 1 : interpolate(local, [0, 12], [0, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const enter = pop(f, 4, 16);
  const spotTo = cur[3] > 1 ? 1 : 0;
  const spotFrom = sameImg && prev[3] > 1 ? 1 : 0;
  const spot = spotFrom + (spotTo - spotFrom) * interpolate(local, [14, 30], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const spotW = W * 0.9 * z;
  const spotH = PHONE_H * 0.15 * z;
  const sx = Math.min(W - spotW / 2 - 8, Math.max(spotW / 2 + 8, tx + fx * z * W));
  const sy = Math.min(PHONE_H - spotH / 2 - 8, Math.max(spotH / 2 + 8, ty + fy * z * PHONE_H));
  return (
    <div
      style={{
        position: "absolute", top: (1080 - PHONE_H) / 2, left: 1440 - W / 2, width: W, height: PHONE_H, borderRadius: 34, overflow: "hidden",
        boxShadow: `0 40px 100px rgba(0,0,0,0.6), 0 0 0 3px ${APPS[id].color}55, 0 0 80px ${APPS[id].color}33`,
        transform: `translateY(${(1 - enter) * 120}px)`, opacity: enter, background: "#000",
      }}
    >
      {!sameImg && <Img src={shotSrc(id, prev[0])} style={{ position: "absolute", width: W, height: PHONE_H, objectFit: "cover", opacity: 1 - swap }} />}
      <Img
        src={shotSrc(id, cur[0])}
        style={{ position: "absolute", width: W, height: PHONE_H, objectFit: "cover", transformOrigin: "0 0", transform: `translate(${tx}px, ${ty + (1 - swap) * 40}px) scale(${z})`, opacity: swap }}
      />
      {spot > 0 && (
        <div
          style={{
            position: "absolute", left: sx - spotW / 2, top: sy - spotH / 2, width: spotW, height: spotH, borderRadius: 22,
            border: `5px solid ${APPS[id].color}`, boxShadow: `0 0 0 3000px rgba(6,3,12,${0.55 * spot}), 0 0 40px ${APPS[id].color}`,
            opacity: spot, transform: `scale(${1.08 - 0.08 * spot})`,
          }}
        />
      )}
    </div>
  );
};

const Card: React.FC<{ kind: "best" | "watch"; text: string; at: number }> = ({ kind, text, at }) => {
  const f = useCurrentFrame();
  const q = pop(f, at, 14);
  const color = kind === "best" ? C.green : C.celebrate;
  return (
    <div style={{ opacity: q, transform: `translateX(${(1 - q) * -60}px)`, padding: "26px 34px", borderRadius: 24, background: "rgba(255,255,255,0.04)", borderLeft: `8px solid ${color}`, width: 820 }}>
      <div style={{ fontFamily: BODY, fontWeight: 800, fontSize: 26, letterSpacing: 4, color }}>{kind === "best" ? "✓  BEST FOR" : "!  WATCH OUT"}</div>
      <div style={{ fontFamily: BODY, fontWeight: 700, fontSize: 44, color: "#fff", lineHeight: 1.2, marginTop: 8 }}>{text}</div>
    </div>
  );
};

const AppBlock: React.FC<{ block: Block }> = ({ block }) => {
  const f = useCurrentFrame();
  const id = (block.beats[0].beat as Extract<Beat, { scene: "app" }>).app;
  const a = APPS[id];
  const i = currentIdx(block.beats, f);
  const b = block.beats[i].beat as Extract<Beat, { scene: "app" }>;
  const stuck = STUCK.findIndex((s) => s.apps.includes(id));
  const head = pop(f, 0, 15);
  const cardAt = (kind: "best" | "watch") => block.beats.find((x) => (x.beat as Extract<Beat, { scene: "app" }>).card === kind)?.at ?? 0;
  const labelBeat = block.beats.map((x, k) => ({ ...x, k })).filter((x) => (x.beat as Extract<Beat, { scene: "app" }>).label && x.k <= i).pop();
  return (
    <AbsoluteFill>
      <Background glow={`${a.color}44`} />
      {/* header */}
      <div style={{ position: "absolute", left: 110, top: 90, display: "flex", alignItems: "center", gap: 30, opacity: head, transform: `translateY(${(1 - head) * -30}px)` }}>
        <Img src={icon(id)} style={{ width: 130, height: 130, borderRadius: 30, boxShadow: "0 16px 40px rgba(0,0,0,0.5)" }} />
        <div>
          <div style={{ fontFamily: BODY, fontWeight: 800, fontSize: 26, letterSpacing: 5, color: a.color }}>
            APP {ORDER.indexOf(id) + 1} OF 8 · STUCK POINT {stuck + 1}
          </div>
          <div style={{ fontFamily: HEAD, fontWeight: 800, fontSize: 92, color: "#fff", lineHeight: 1 }}>{a.name}</div>
        </div>
      </div>
      {/* feature label, or the verdict cards */}
      {!b.card && labelBeat && (
        <div key={labelBeat.k} style={{ position: "absolute", left: 110, top: 330, width: 880 }}>
          <div style={{ width: 70, height: 8, borderRadius: 4, background: a.color, marginBottom: 26, transform: `scaleX(${pop(f, labelBeat.at)})`, transformOrigin: "left" }} />
          <div style={{ fontFamily: HEAD, fontWeight: 800, fontSize: 72, color: "#fff", lineHeight: 1.08, opacity: pop(f, labelBeat.at + 3), transform: `translateY(${(1 - pop(f, labelBeat.at + 3)) * 30}px)` }}>
            {(labelBeat.beat as Extract<Beat, { scene: "app" }>).label}
          </div>
        </div>
      )}
      {b.card && (
        <div style={{ position: "absolute", left: 110, top: 300, display: "flex", flexDirection: "column", gap: 26 }}>
          <Card kind="best" text={a.best} at={cardAt("best")} />
          {b.card === "watch" && a.watch && <Card kind="watch" text={a.watch} at={cardAt("watch")} />}
        </div>
      )}
      <Screens id={id} beats={block.beats} />
      {block.beats.map(({ beat, at, len }) => (
        <Sequence key={beat.vo} from={at} durationInFrames={len}>
          <WordCaption vo={beat.vo} size={50} left={80} right={1020} top={820} />
        </Sequence>
      ))}
      <VoTrack beats={block.beats} />
    </AbsoluteFill>
  );
};

// ---------- FEATURE TABLE ----------
// Mirrors planners/COMPARISON.md (official App Store listings, checked 2026-10-17). Columns follow ORDER.
// y = stated in the listing, n = not stated, d = phone app needs the desktop app
const TABLE: [string, string][] = [
  ["AI breaks a task into steps", "yyyynnnn"], // Structured: Smart Subtasks (newest iPhones); Tiimo: Co-planner (corrected 2026-10-18)
  ["Time estimate per step", "nyyyynyn"],
  ["Day calendar", "yyynnyyy"],
  ["Focus timer", "yyynynnn"],
  ["Focus sounds", "nyynnnnn"],
  ["Body-doubling feel", "nnynnnnn"],
  ["Voice capture", "nnyynyny"],
  ["Scan notes / photos", "nnynnynn"], // Todoist: Scan file
  ["Brain dump → tasks", "nyyynynn"],
  ["Routines + recurring tasks", "yyynyynn"],
  ["Reminders", "yyynnyny"],
  ["Progress tracking", "nyynynnn"],
  ["AI plans / reschedules the day", "yyynnnny"], // FOCO: confirmed by Adi 2026-10-17 (not in its store listing)
  ["Syncs Google / Apple calendar", "yynnnnyy"],
  ["Works on the phone alone", "yyyyyydd"],
];

const TableBlock: React.FC<{ block: Block }> = ({ block }) => {
  const f = useCurrentFrame();
  const LABEL_W = 500;
  const COL_W = 165;
  const ROW_H = 49;
  const left = (1920 - LABEL_W - COL_W * 8) / 2;
  const fx = ORDER.indexOf("foco");
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", top: 34, left: 0, right: 0, textAlign: "center", fontFamily: HEAD, fontWeight: 800, fontSize: 52, color: "#fff", opacity: pop(f, 0) }}>
        Every feature, side by side
      </div>
      {/* FOCO column highlight */}
      <div style={{ position: "absolute", top: 118, left: left + LABEL_W + COL_W * fx + 6, width: COL_W - 12, height: 96 + ROW_H * TABLE.length, borderRadius: 18, background: "rgba(124,58,237,0.16)", border: "2px solid rgba(167,139,250,0.35)", opacity: pop(f, 10) }} />
      <div style={{ position: "absolute", top: 124, left, display: "flex" }}>
        <div style={{ width: LABEL_W }} />
        {ORDER.map((id, k) => (
          <div key={id} style={{ width: COL_W, display: "flex", flexDirection: "column", alignItems: "center", gap: 6, transform: `scale(${pop(f, 2 + k * 2)})` }}>
            <Img src={icon(id)} style={{ width: 52, height: 52, borderRadius: 13 }} />
            <div style={{ fontFamily: BODY, fontWeight: 700, fontSize: 19, color: C.muted }}>{APPS[id].name}</div>
          </div>
        ))}
      </div>
      {TABLE.map(([label, vals], r) => {
        const q = pop(f, 10 + r * 3, 16);
        return (
          <div key={label} style={{ position: "absolute", top: 214 + r * ROW_H, left, height: ROW_H, display: "flex", alignItems: "center", opacity: q, transform: `translateX(${(1 - q) * -30}px)`, borderTop: "1px solid rgba(167,139,250,0.14)" }}>
            <div style={{ width: LABEL_W, fontFamily: BODY, fontWeight: 700, fontSize: 25, color: "#fff", paddingLeft: 8 }}>{label}</div>
            {vals.split("").map((v, k) => (
              <div key={k} style={{ width: COL_W, display: "flex", justifyContent: "center" }}>
                {v === "y" && (
                  <div style={{ width: 32, height: 32, borderRadius: 999, background: C.green, display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <svg width={18} height={18} viewBox="0 0 24 24"><path d="M4 12.5 L10 18 L20 6" fill="none" stroke="#0a0410" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
                  </div>
                )}
                {v === "n" && <div style={{ width: 22, height: 4, borderRadius: 2, background: "rgba(255,255,255,0.22)" }} />}
                {v === "d" && <div style={{ fontFamily: BODY, fontWeight: 700, fontSize: 18, color: C.muted }}>needs desktop</div>}
              </div>
            ))}
          </div>
        );
      })}
      <div style={{ position: "absolute", top: 214 + TABLE.length * ROW_H + 10, left: 0, right: 0, textAlign: "center", fontFamily: BODY, fontWeight: 700, fontSize: 20, color: C.muted, opacity: pop(f, 40) }}>
        ✓ = in the app's official App Store listing · — = not mentioned there
      </div>
      {block.beats.map(({ beat, at, len }) => (
        <Sequence key={beat.vo} from={at} durationInFrames={len}>
          <WordCaption vo={beat.vo} size={40} top={1000} />
        </Sequence>
      ))}
      <VoTrack beats={block.beats} />
    </AbsoluteFill>
  );
};

// ---------- RECAP ----------
const RecapBlock: React.FC<{ block: Block }> = ({ block }) => {
  const f = useCurrentFrame();
  const i = currentIdx(block.beats, f);
  const row = (block.beats[i].beat as Extract<Beat, { scene: "recap" }>).row;
  // r2..r5 light up rows 0..3; r6 shows the "plan + start" combo; r7 the comment ask
  const lit = row >= 1 && row <= 4 ? row - 1 : -1;
  const combo = row === 5;
  const ask = row === 6;
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", top: 70, left: 0, right: 0, textAlign: "center", fontFamily: HEAD, fontWeight: 800, fontSize: 64, color: "#fff", opacity: pop(f, 0) }}>
        Which one is yours?
      </div>
      <div style={{ position: "absolute", top: 190, left: 160, right: 160, display: "flex", flexDirection: "column", gap: 22, opacity: combo || ask ? 0.25 : 1 }}>
        {STUCK.map((s, k) => {
          const on = k === lit;
          const seen = lit >= k || row >= 5;
          return (
            <div
              key={s.title}
              style={{
                display: "flex", alignItems: "center", justifyContent: "space-between", padding: "22px 36px", borderRadius: 26,
                background: on ? "rgba(124,58,237,0.28)" : "rgba(255,255,255,0.035)", border: `2px solid ${on ? C.primary2 : "rgba(167,139,250,0.18)"}`,
                transform: `scale(${on ? 1.03 : 1})`, opacity: seen ? 1 : 0.35,
              }}
            >
              <div style={{ fontFamily: BODY, fontWeight: 800, fontSize: 42, color: "#fff" }}>
                <span style={{ color: C.celebrate, marginRight: 18 }}>{k + 1}</span>"{s.title}"
              </div>
              <div style={{ display: "flex", gap: 26 }}>
                {s.apps.map((id) => (
                  <div key={id} style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <Img src={icon(id)} style={{ width: 64, height: 64, borderRadius: 16 }} />
                    <span style={{ fontFamily: BODY, fontWeight: 700, fontSize: 30, color: C.muted }}>{APPS[id].name}</span>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
      {combo && (
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingBottom: 200, flexDirection: "row", gap: 40 }}>
          <div style={{ transform: `scale(${pop(f, block.beats[5].at + 4)})` }}><Chip size={56}>📅 An app to plan the day</Chip></div>
          <div style={{ fontFamily: HEAD, fontWeight: 800, fontSize: 80, color: C.celebrate, transform: `scale(${pop(f, block.beats[5].at + 14)})` }}>+</div>
          <div style={{ transform: `scale(${pop(f, block.beats[5].at + 24)})` }}><Chip size={56} color={C.celebrate}>▶ An app to start it</Chip></div>
        </AbsoluteFill>
      )}
      {ask && (
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingBottom: 200 }}>
          <div style={{ transform: `scale(${pop(f, block.beats[6].at + 4)})`, background: "#fff", color: "#140a24", padding: "40px 64px", borderRadius: "40px 40px 40px 8px", fontFamily: BODY, fontWeight: 800, fontSize: 62 }}>
            💬 My stuck point is #...
          </div>
        </AbsoluteFill>
      )}
      {HAS_OUTRO_CLIP && (
        <Sequence from={block.beats[5].at}>
          <Presenter clip="14-r67" rect={AV_PIP} opacity={Math.min(1, pop(f, block.beats[5].at) * 1.5)} />
        </Sequence>
      )}
      {block.beats.map(({ beat, at, len }, k) => (
        <Sequence key={beat.vo} from={at} durationInFrames={len}>
          <WordCaption vo={beat.vo} size={60} top={860} left={HAS_OUTRO_CLIP && k >= 5 ? 400 : 120} />
        </Sequence>
      ))}
      <VoTrack beats={block.beats} />
    </AbsoluteFill>
  );
};

const EndCard: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", gap: 34 }}>
      <Img src={staticFile("foco-logo.png")} style={{ height: 90, opacity: pop(f, 0) }} />
      <div style={{ fontFamily: HEAD, fontWeight: 800, fontSize: 64, color: "#fff", opacity: pop(f, 8), textAlign: "center" }}>
        Full written guide: tryfoco.com/best-adhd-planner
      </div>
      <div style={{ transform: `scale(${pop(f, 18)})` }}>
        <Chip size={40} color={C.celebrate}>Subscribe for more ADHD tools that actually help</Chip>
      </div>
    </AbsoluteFill>
  );
};

export const PlannerReview: React.FC = () => {
  const f = useCurrentFrame();
  const musicVol = interpolate(f, [0, 30, PR_TOTAL - 60, PR_TOTAL], [0, 0.07, 0.07, 0], { extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <Background />
      <Audio src={staticFile("music/dreamscape.mp3")} volume={musicVol} loop />
      {BLOCKS.map((blk, k) => {
        const len = blk.beats.reduce((s, x) => s + x.len, 0);
        const kind = blk.beats[0].beat.scene;
        return (
          <Sequence key={k} from={blk.from} durationInFrames={len}>
            {kind === "hook" && <HookBlock block={blk} />}
            {kind === "chapter" && <ChapterBlock block={blk} />}
            {kind === "app" && <AppBlock block={blk} />}
            {kind === "table" && <TableBlock block={blk} />}
            {kind === "recap" && <RecapBlock block={blk} />}
          </Sequence>
        );
      })}
      <Sequence from={PR_TOTAL - END_CARD}>
        <EndCard />
      </Sequence>
    </AbsoluteFill>
  );
};
