// "Best To-Do List Apps for ADHD (2026)", v3 in the "paper to-do list" look (PaperFrames.tsx, approved 2026-10-25).
// The whole video happens on one notebook sheet: the hook writes the viewer's list, each chapter highlights one line
// of it, each app gets its screenshot taped on with notes beside it, and the recap ticks the list off.
// Same narration (todo-vo), timing (vo.json) and Fiona clips (todo-avatar) as TodoReview, so no new TTS or avatar spend.
import React from "react";
import { AbsoluteFill, Easing, Img, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import { CAP } from "../Composition";
import { DISPLAY, P, RULE, TEXT } from "./PaperFrames";
import VO_LINES from "./vo-lines.json";
import VO from "./vo.json";

const FPS = 30;
const LINES = (VO_LINES as { lines: Record<string, string> }).lines;
const DUR = VO as Record<string, number>;
const GAP = 0.4;

type AppId = "ticktick" | "todoist" | "things" | "mstodo" | "goblin" | "foconew";
const APPS: Record<AppId, { name: string; ratio: number; best: string; watch?: string }> = {
  ticktick: { name: "TickTick", ratio: 1000 / 1778, best: "One app instead of four", watch: "That much choice can turn organizing into a hobby" },
  todoist: { name: "Todoist", ratio: 1000 / 2173, best: "Fast capture and big projects", watch: "A clean list doesn't tell you how long things take" },
  things: { name: "Things 3", ratio: 1000 / 2167, best: "A quiet, beautiful list", watch: "Apple only: no Android, no Windows" },
  mstodo: { name: "Microsoft To Do", ratio: 1000 / 1778, best: "Low setup, especially if you live in Outlook", watch: "No timer, nothing that helps you start" },
  goblin: { name: "Goblin Tools", ratio: 1000 / 1778, best: "Instant steps with zero setup", watch: "You get a list, then you're on your own" },
  foconew: { name: "FOCO", ratio: 1000 / 2173, best: "Starting the thing you keep avoiding" },
};
const ORDER: AppId[] = ["ticktick", "todoist", "things", "mstodo", "goblin", "foconew"];

// the viewer's list: [line on the recap, chapter headline split in two lines]
const STUCK: { line: string; title: [string, string] }[] = [
  { line: "It lives in five apps.", title: ["It lives in", "five apps."] },
  { line: "I forget it instantly.", title: ["I forget it", "instantly."] },
  { line: "Busy lists stress me out.", title: ["Busy lists", "stress me out."] },
  { line: "I just want it simple.", title: ["I just want", "it simple."] },
  { line: "It's too big to look at.", title: ["It's too big", "to look at."] },
  { line: "I have the list. I still can't start.", title: ["I still", "can't start."] },
];

type Shot = [number, number, number, number]; // [screenshot number, focus x, focus y, zoom]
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
  ...app("ticktick", [
    ["tt1", [2, 0.5, 0.6, 1.0], "Tasks, calendar, habits, timer"],
    ["tt2", [6, 0.5, 0.45, 1.6], "Pomodoro with white noise"],
    ["tt3", [4, 0.5, 0.5, 1.0], "A priority matrix"],
    ["tt4", [3, 0.5, 0.58, 1.7], "AI: one sentence → tasks"],
  ], ["tt5", "tt6"]),
  { scene: "chapter", vo: "c2", n: 1 },
  ...app("todoist", [
    ["td1", [2, 0.5, 0.5, 1.0], "Out of your head, fast"],
    ["td2", [2, 0.5, 0.42, 1.6], "Understands dates + repeats"],
    ["td3", [1, 0.5, 0.82, 1.6], "Ramble: just talk"],
    ["td4", [3, 0.5, 0.6, 1.5], "Two-way calendar sync"],
  ], ["td5", "td6"]),
  { scene: "chapter", vo: "c3", n: 2 },
  ...app("things", [
    ["th1", [1, 0.5, 0.4, 1.6], "Today · This Evening · Upcoming"],
    ["th2", [2, 0.5, 0.42, 1.6], "Calendar events next to to-dos"],
    ["th3", [4, 0.5, 0.38, 1.6], "A checklist inside any task"],
  ], ["th4", "th5"]),
  { scene: "chapter", vo: "c4", n: 3 },
  ...app("mstodo", [
    ["ms1", [1, 0.5, 0.5, 1.0], "My Day"],
    ["ms2", [6, 0.5, 0.55, 1.6], "Pick today's tasks, get suggestions"],
    ["ms3", [5, 0.5, 0.5, 1.0], "Shared lists + Outlook"],
  ], ["ms4", "ms5"]),
  { scene: "chapter", vo: "c5", n: 4 },
  ...app("goblin", [
    ["gb1", [1, 0.5, 0.06, 1.4], "Magic ToDo: one tap, steps"],
    ["gb2", [1, 0.5, 0.62, 1.0], "Our test: six steps in seconds"],
    ["gb3", [1, 0.5, 0.06, 1.4], "Chili = step size"],
  ], ["gb4", "gb5"]),
  { scene: "chapter", vo: "c6", n: 5 },
  ...app("foconew", [
    ["fo1", [1, 0.5, 0.5, 1.0], "Full disclosure: our app"],
    ["fo2", [2, 0.5, 0.5, 1.0], "Say it, type it, snap it"],
    ["fo3", [5, 0.5, 0.5, 1.0], "It all lands in your calendar"],
    ["fo4", [6, 0.5, 0.5, 1.0], "Tiny steps, minutes each"],
    ["fo5", [7, 0.5, 0.5, 1.0], "Start Focus"],
    ["fo6", [7, 0.5, 0.75, 1.5], "FOCO + music, right with you"],
    ["fo7", [8, 0.5, 0.5, 1.0], "Every step counts"],
  ], ["fo8"]),
  { scene: "table", vo: "t1" },
  ...["r1", "r2", "r3", "r4", "r5", "r6", "r7"].map((vo, row) => ({ scene: "recap" as const, vo, row })),
];

const lenOf = (b: Beat) => Math.round((DUR[b.vo] + GAP + (b.scene === "chapter" ? 0.5 : 0)) * FPS);
const STARTS: number[] = [];
BEATS.reduce((acc, b) => (STARTS.push(acc), acc + lenOf(b)), 0);
const END_CARD = 5 * FPS;
export const PAPER_TOTAL = STARTS[STARTS.length - 1] + lenOf(BEATS[BEATS.length - 1]) + END_CARD;

type Block = { from: number; beats: { beat: Beat; at: number; len: number }[] };
const BLOCKS: Block[] = [];
BEATS.forEach((b, i) => {
  const key = (x: Beat) => x.scene + (x.scene === "app" ? x.app : x.scene === "chapter" ? x.n : "");
  const last = BLOCKS[BLOCKS.length - 1];
  if (!last || key(last.beats[0].beat) !== key(b)) BLOCKS.push({ from: STARTS[i], beats: [] });
  const blk = BLOCKS[BLOCKS.length - 1];
  blk.beats.push({ beat: b, at: STARTS[i] - blk.from, len: lenOf(b) });
});

export const pop = (f: number, at: number, damping = 14) => spring({ frame: f - at, fps: FPS, config: { damping } });
export const ramp = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
const icon = (id: AppId) => staticFile(`apps/${id}-icon.png`);
const currentIdx = (beats: Block["beats"], f: number) => {
  let i = 0;
  while (i + 1 < beats.length && f >= beats[i + 1].at) i++;
  return i;
};

// ---------- paper primitives ----------
export const SHEET = { x: 96, y: 54, w: 1728, h: 990 };

// marker pass that draws itself left to right (p 0..1)
export const Mark: React.FC<{ p: number; children: React.ReactNode }> = ({ p, children }) => (
  <span style={{ position: "relative", display: "inline-block" }}>
    <span style={{ position: "absolute", left: -10, right: -4, top: "18%", bottom: "8%", background: P.hi, transform: `skew(-6deg) rotate(-0.8deg) scaleX(${p})`, transformOrigin: "left center", borderRadius: 6 }} />
    <span style={{ position: "relative" }}>{children}</span>
  </span>
);

// text that writes on from the left (p 0..1)
export const Write: React.FC<{ p: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ p, children, style }) => (
  <div style={{ clipPath: `inset(-30% ${(1 - p) * 100}% -30% -4%)`, ...style }}>{children}</div>
);

// checkbox whose orange tick draws itself (p 0..1)
export const Tick: React.FC<{ p: number; size?: number; ring?: boolean }> = ({ p, size = 40, ring }) => (
  <div style={{ width: size, height: size, background: P.surface, border: `2px solid ${ring ? P.hiSolid : "rgba(167,139,250,0.45)"}`, boxShadow: ring ? "0 0 0 4px rgba(124,58,237,0.45)" : "none", borderRadius: 8, flex: "none", position: "relative" }}>
    {p > 0 && (
      <svg width={size * 1.4} height={size * 1.4} viewBox="0 0 56 56" style={{ position: "absolute", left: -size * 0.05, top: -size * 0.35 }}>
        <path d="M8 30 L22 44 L50 8" fill="none" stroke={P.tick} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
      </svg>
    )}
  </div>
);

export const Tape: React.FC<{ x: number; y: number; r: number; w?: number }> = ({ x, y, r, w = 180 }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: 46, background: P.tape, transform: `rotate(${r}deg)`, zIndex: 3 }} />
);

export const H: React.FC<{ size: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ size, children, style }) => (
  <div style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: size, lineHeight: 0.98, letterSpacing: "-0.02em", textTransform: "uppercase", color: P.ink, whiteSpace: "nowrap", ...style }}>{children}</div>
);

// Fiona as a Polaroid taped to the sheet; plays her lip-synced clip (muted, the VO track carries the sound)
const Polaroid: React.FC<{ x: number; y: number; w: number; r: number; clip: string; caption: string; q?: number }> = ({ x, y, w, r, clip, caption, q = 1 }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, padding: "18px 18px 0", background: "#0a0410", border: "2px solid rgba(167,139,250,0.4)", transform: `rotate(${r + (1 - q) * 8}deg) translateY(${(1 - q) * -60}px)`, opacity: Math.min(1, q * 1.4), boxShadow: "0 22px 50px rgba(0,0,0,0.55)" }}>
    <Tape x={w / 2 - 90} y={-26} r={-3} />
    <OffthreadVideo src={staticFile(`todo-avatar/${clip}.mp4`)} muted style={{ width: w - 36, height: (w - 36) * 1.12, objectFit: "cover", objectPosition: "50% 24%", display: "block" }} />
    <div style={{ fontFamily: TEXT, fontWeight: 700, fontSize: 28, color: P.muted, padding: "14px 4px 22px" }}>{caption}</div>
  </div>
);

// Word-by-word caption, spoken word lit in a purple pill (timing spread by word length, as in TodoReview)
const WordCaption: React.FC<{ vo: string; size?: number; left: number; width: number; top: number }> = ({ vo, size = 48, left, width, top }) => {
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

const Captions: React.FC<{ beats: Block["beats"]; left?: number; width?: number; top: number; size?: number; skip?: (k: number) => boolean }> = ({ beats, left = 110, width = 900, top, size, skip }) => (
  <>
    {beats.map(({ beat, at, len }, k) =>
      skip?.(k) ? null : (
        <Sequence key={beat.vo} from={at} durationInFrames={len} layout="none">
          <WordCaption vo={beat.vo} size={size} left={left} width={width} top={top} />
        </Sequence>
      ),
    )}
  </>
);

const VoTrack: React.FC<{ beats: Block["beats"] }> = ({ beats }) => (
  <>
    {beats.map(({ beat, at, len }) => (
      <Sequence key={beat.vo} from={at} durationInFrames={len} layout="none">
        <Audio src={staticFile(`todo-vo/${beat.vo}.wav`)} />
      </Sequence>
    ))}
  </>
);

// every block lands on the sheet with a short settle
export const Page: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const f = useCurrentFrame();
  const q = ramp(f, 0, 9);
  return <AbsoluteFill style={{ opacity: q, transform: `translateY(${(1 - q) * 22}px)` }}>{children}</AbsoluteFill>;
};

// ---------- HOOK ----------
// h1-h2: the list every ADHD app-hopper has (Fiona in the Polaroid); h3-h5: "Where does your list break?" + the six lines
const JOKE = ["Download a to-do app", "Delete it", "Download a better one", "Delete it too", "Do the actual tasks"];
const HookBlock: React.FC<{ block: Block }> = ({ block }) => {
  const f = useCurrentFrame();
  const at = (n: number) => block.beats[n].at;
  const part2 = f >= at(2);
  const h1len = block.beats[0].len;
  if (!part2) {
    return (
      <AbsoluteFill>
        <H size={104} style={{ position: "absolute", left: 110, top: 96 }}>
          <Write p={ramp(f, 0, 14)}>My to-do list</Write>
        </H>
        <div style={{ position: "absolute", left: 110, top: 270, display: "flex", flexDirection: "column" }}>
          {JOKE.map((t, k) => {
            const w = 6 + k * (h1len * 0.8 / JOKE.length);
            const last = k === JOKE.length - 1;
            return (
              <div key={k} style={{ height: RULE, display: "flex", alignItems: "center", gap: 30 }}>
                <Tick p={last ? 0 : ramp(f, w + 10, w + 18)} />
                <Write p={ramp(f, w, w + 10)} style={{ fontFamily: TEXT, fontWeight: 700, fontSize: 44, color: last ? P.ink : P.muted }}>
                  {last ? <Mark p={ramp(f, at(1) + 6, at(1) + 20)}>{t}</Mark> : t}
                </Write>
              </div>
            );
          })}
        </div>
        <Polaroid x={1110} y={110} w={500} r={3} clip="00-h" caption="Me, every January." q={pop(f, 2)} />
        <Captions beats={block.beats.slice(0, 2)} top={760} width={900} size={52} />
        <VoTrack beats={block.beats} />
      </AbsoluteFill>
    );
  }
  // h3..h5
  const h5 = at(4);
  const h5len = block.beats[4].len;
  return (
    <AbsoluteFill>
      <H size={120} style={{ position: "absolute", left: 110, top: 80 }}>
        <Write p={ramp(f, at(2), at(2) + 14)}>Where does your</Write>
        <Write p={ramp(f, at(2) + 10, at(2) + 24)}>list break?</Write>
      </H>
      <div style={{ position: "absolute", left: 110, top: 360, display: "flex", flexDirection: "column" }}>
        {STUCK.map((s, k) => {
          const w = h5 + 4 + k * (h5len * 0.75 / STUCK.length);
          return (
            <div key={k} style={{ height: RULE, display: "flex", alignItems: "center", gap: 30, opacity: f >= w ? 1 : 0 }}>
              <Tick p={0} />
              <Write p={ramp(f, w, w + 10)} style={{ fontFamily: TEXT, fontWeight: 700, fontSize: 40, color: P.ink }}>
                {k === 5 ? <Mark p={ramp(f, h5 + h5len * 0.8, h5 + h5len * 0.8 + 14)}>{s.line}</Mark> : s.line}
              </Write>
            </div>
          );
        })}
      </div>
      {/* h4: six apps, stuck on like stickers */}
      <div style={{ position: "absolute", left: 1090, top: 380, display: "grid", gridTemplateColumns: "repeat(3, 170px)", gap: "50px 40px" }}>
        {ORDER.map((id, k) => {
          const q = pop(f, at(3) + 4 + k * 5, 12);
          return (
            <div key={id} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12, transform: `scale(${q}) rotate(${(k % 2 ? 4 : -4) * (1 - q * 0.6)}deg)`, opacity: Math.min(1, q * 2) }}>
              <Img src={icon(id)} style={{ width: 130, height: 130, borderRadius: 30, boxShadow: "0 14px 36px rgba(0,0,0,0.55)" }} />
              <div style={{ fontFamily: TEXT, fontWeight: 700, fontSize: 24, color: P.muted, whiteSpace: "nowrap" }}>{APPS[id].name}</div>
            </div>
          );
        })}
      </div>
      <Captions beats={block.beats} top={850} width={960} size={46} skip={(k) => k < 2} />
      <VoTrack beats={block.beats} />
    </AbsoluteFill>
  );
};

// ---------- CHAPTER ----------
// the line being fixed, marker-highlighted, Fiona saying it in the Polaroid, the fix written under it,
// and the six boxes of the list as progress (done ones ticked)
const CHAPTER_CLIPS = ["01-c1", "02-c2", "03-c3", "04-c4", "05-c5", "06-c6"];
const ChapterBlock: React.FC<{ block: Block }> = ({ block }) => {
  const f = useCurrentFrame();
  const beat = block.beats[0].beat as Extract<Beat, { scene: "chapter" }>;
  const s = STUCK[beat.n];
  const id = ORDER[beat.n];
  const maxChars = Math.max(...s.title.map((t) => t.length));
  const size = Math.min(160, Math.floor(880 / (maxChars * 0.6)));
  const fixAt = Math.min(34, Math.round(block.beats[0].len * 0.45));
  return (
    <AbsoluteFill>
      <Audio src={staticFile("sfx/page-turn.wav")} volume={0.5} />
      <H size={size} style={{ position: "absolute", left: 104, top: 150 }}>
        {s.title.map((t, k) => (
          <div key={k}>
            <Mark p={ramp(f, 6 + k * 8, 20 + k * 8)}>{t}</Mark>
          </div>
        ))}
      </H>
      <div style={{ position: "absolute", left: 110, top: 150 + size * 2 + 90, display: "flex", alignItems: "center", gap: 34, opacity: pop(f, fixAt), transform: `translateX(${(1 - pop(f, fixAt)) * -40}px)` }}>
        <Img src={icon(id)} style={{ width: 124, height: 124, borderRadius: 28, boxShadow: "0 14px 36px rgba(0,0,0,0.5)" }} />
        <div>
          <div style={{ fontFamily: TEXT, fontWeight: 700, fontSize: 34, color: P.muted }}>The fix</div>
          <H size={100}>{APPS[id].name}</H>
        </div>
      </div>
      <div style={{ position: "absolute", left: 110, bottom: 70, display: "flex", gap: 22 }}>
        {STUCK.map((_, k) => (
          <Tick key={k} size={34} p={k < beat.n ? 1 : 0} ring={k === beat.n} />
        ))}
      </div>
      <Polaroid x={1140} y={110} w={480} r={-3} clip={CHAPTER_CLIPS[beat.n]} caption={`“${s.line}”`} q={pop(f, 0, 15)} />
      <VoTrack beats={block.beats} />
    </AbsoluteFill>
  );
};

// ---------- APP SEGMENT ----------
const PHONE_H = 830;
const shotSrc = (id: AppId, n: number) => staticFile(`apps/${id}-${n}.png`);
// the real App Store screenshot, taped to the sheet; gentle push + marker ring spotlight (logic from TodoReview)
const Screens: React.FC<{ id: AppId; beats: Block["beats"] }> = ({ id, beats }) => {
  const f = useCurrentFrame();
  // Goblin Tools: our own "Clean the kitchen" test instead of the mostly empty store shot
  const own = id === "goblin";
  const PH = own ? 560 : PHONE_H;
  const W = Math.round(PH * (own ? 900 / 804 : APPS[id].ratio));
  const src = (n: number) => (own ? staticFile("versus/goblin-kitchen-test.jpg") : shotSrc(id, n));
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
  const drift = 1 + 0.02 * Math.min(1, local / beats[i].len);
  const gentle = (s: Shot) => 1 + (s[3] - 1) * 0.22;
  const z = (gentle(from) + (gentle(cur) - gentle(from)) * t) * drift;
  const fx = from[1] + (cur[1] - from[1]) * t;
  const fy = from[2] + (cur[2] - from[2]) * t;
  const tx = (W - z * W) / 2;
  const ty = Math.min(0, Math.max(PH - z * PH, PH / 2 - fy * z * PH));
  const swap = sameImg ? 1 : interpolate(local, [0, 12], [0, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const enter = pop(f, 4, 15);
  const spotTo = cur[3] > 1 ? 1 : 0;
  const spotFrom = sameImg && prev[3] > 1 ? 1 : 0;
  const spot = spotFrom + (spotTo - spotFrom) * interpolate(local, [14, 30], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const spotW = W * 0.9 * z;
  const spotH = PH * 0.15 * z;
  const sx = Math.min(W - spotW / 2 - 8, Math.max(spotW / 2 + 8, tx + fx * z * W));
  const sy = Math.min(PH - spotH / 2 - 8, Math.max(spotH / 2 + 8, ty + fy * z * PH));
  return (
    <div style={{ position: "absolute", top: (SHEET.h - PH) / 2 + 6, left: 1390 - W / 2, width: W, height: PH, transform: `translateY(${(1 - enter) * -80}px) rotate(${2 + (1 - enter) * 6}deg)`, opacity: Math.min(1, enter * 1.5), boxShadow: "0 26px 60px rgba(0,0,0,0.55)" }}>
      <Tape x={W / 2 - 90} y={-24} r={2} />
      <div style={{ position: "absolute", inset: 0, overflow: "hidden", background: "#000" }}>
        {!sameImg && <Img src={src(prev[0])} style={{ position: "absolute", width: W, height: PH, objectFit: "cover", opacity: 1 - swap }} />}
        <Img src={src(cur[0])} style={{ position: "absolute", width: W, height: PH, objectFit: "cover", transformOrigin: "0 0", transform: `translate(${tx}px, ${ty + (1 - swap) * 40}px) scale(${z})`, opacity: swap }} />
        {spot > 0 && (
          <div style={{ position: "absolute", left: sx - spotW / 2, top: sy - spotH / 2, width: spotW, height: spotH, borderRadius: 18, border: `6px solid ${P.hiSolid}`, boxShadow: `0 0 0 3000px rgba(4,2,8,${0.55 * spot}), 0 0 36px rgba(124,58,237,0.9)`, opacity: spot, transform: `scale(${1.08 - 0.08 * spot}) rotate(-1deg)` }} />
        )}
      </div>
    </div>
  );
};

const NOTES_TOP = 290;
const AppBlock: React.FC<{ block: Block }> = ({ block }) => {
  const f = useCurrentFrame();
  const id = (block.beats[0].beat as Extract<Beat, { scene: "app" }>).app;
  const a = APPS[id];
  const i = currentIdx(block.beats, f);
  const b = block.beats[i].beat as Extract<Beat, { scene: "app" }>;
  const nameSize = Math.min(120, Math.floor(740 / (a.name.length * 0.6)));
  const head = pop(f, 0, 15);
  // the notes: one written line per feature, last four kept, the newest one highlighted
  const labels = block.beats.map((x, k) => ({ ...x, k })).filter((x) => (x.beat as Extract<Beat, { scene: "app" }>).label && x.k <= i);
  const shown = labels.slice(-4);
  const cardAt = (kind: "best" | "watch") => block.beats.find((x) => (x.beat as Extract<Beat, { scene: "app" }>).card === kind)?.at ?? 0;
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 110, top: 96, display: "flex", alignItems: "center", gap: 30, opacity: head, transform: `translateX(${(1 - head) * -30}px)` }}>
        <Img src={icon(id)} style={{ width: 110, height: 110, borderRadius: 26, boxShadow: "0 14px 36px rgba(0,0,0,0.5)" }} />
        <H size={nameSize}>{a.name}</H>
      </div>
      {!b.card && (
        <div style={{ position: "absolute", left: 114, top: NOTES_TOP, width: 900, display: "flex", flexDirection: "column" }}>
          {shown.map((x, k) => {
            const newest = k === shown.length - 1;
            return (
              <div key={x.k} style={{ height: RULE, display: "flex", alignItems: "center", gap: 22, fontFamily: TEXT, fontWeight: 700, fontSize: 42, color: newest ? P.ink : P.muted, whiteSpace: "nowrap" }}>
                <span style={{ color: P.tick }}>—</span>
                <Write p={ramp(f, x.at + 2, x.at + 16)}>{newest ? <Mark p={ramp(f, x.at + 14, x.at + 26)}>{(x.beat as Extract<Beat, { scene: "app" }>).label}</Mark> : (x.beat as Extract<Beat, { scene: "app" }>).label}</Write>
              </div>
            );
          })}
        </div>
      )}
      {b.card && (
        <div style={{ position: "absolute", left: 114, top: NOTES_TOP, width: 960, display: "flex", flexDirection: "column", gap: 40 }}>
          {(["best", "watch"] as const).filter((k) => k === "best" || (b.card === "watch" && a.watch)).map((kind) => {
            const at = cardAt(kind);
            return (
              <div key={kind}>
                <Write p={ramp(f, at + 2, at + 12)} style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 44, textTransform: "uppercase", color: kind === "best" ? "#A78BFA" : P.tick }}>
                  {kind === "best" ? "Best for" : "Watch out"}
                </Write>
                <Write p={ramp(f, at + 8, at + 26)} style={{ fontFamily: TEXT, fontWeight: 700, fontSize: 46, lineHeight: 1.3, color: P.ink, marginTop: 6 }}>
                  {kind === "best" ? a.best : a.watch}
                </Write>
              </div>
            );
          })}
        </div>
      )}
      <Screens id={id} beats={block.beats} />
      <Captions beats={block.beats} top={800} width={960} size={46} />
      <VoTrack beats={block.beats} />
    </AbsoluteFill>
  );
};

// ---------- FEATURE TABLE ----------
// Official App Store listings, checked 2026-10-25 (same data as TodoReview). Columns follow ORDER.
const TABLE: [string, string][] = [
  ["AI breaks a task into steps", "yynnyy"],
  ["Voice capture", "yynnyy"],
  ["Calendar view", "yyynny"],
  ["Focus timer", "ynnnny"],
  ["Focus sounds", "ynnnny"],
  ["A companion while you work", "nnnnny"],
  ["Recurring tasks", "yyyyny"],
  ["Reminders", "yyyyny"],
  ["Scan a paper list", "nynnny"],
  ["On Android", "yynyyy"],
];

const TableBlock: React.FC<{ block: Block }> = ({ block }) => {
  const f = useCurrentFrame();
  const LABEL_W = 480, COL_W = 168, ROW_H = 60;
  const left = (SHEET.w - LABEL_W - COL_W * 6) / 2;
  const fx = ORDER.indexOf("foconew");
  return (
    <AbsoluteFill>
      <H size={76} style={{ position: "absolute", left, top: 84 }}>
        <Write p={ramp(f, 0, 16)}>Every feature, side by side</Write>
      </H>
      <div style={{ position: "absolute", top: 186, left: left + LABEL_W + COL_W * fx + 8, width: COL_W - 16, height: 92 + ROW_H * TABLE.length, borderRadius: 14, background: "rgba(124,58,237,0.22)", border: `2px solid ${P.hiSolid}`, opacity: ramp(f, 10, 24) }} />
      <div style={{ position: "absolute", top: 194, left, display: "flex" }}>
        <div style={{ width: LABEL_W }} />
        {ORDER.map((id, k) => (
          <div key={id} style={{ width: COL_W, display: "flex", flexDirection: "column", alignItems: "center", gap: 6, transform: `scale(${pop(f, 2 + k * 2)})` }}>
            <Img src={icon(id)} style={{ width: 50, height: 50, borderRadius: 12 }} />
            <div style={{ fontFamily: TEXT, fontWeight: 700, fontSize: 18, color: P.muted, whiteSpace: "nowrap" }}>{APPS[id].name}</div>
          </div>
        ))}
      </div>
      {TABLE.map(([label, vals], r) => {
        const at = 10 + r * 4;
        return (
          <div key={label} style={{ position: "absolute", top: 280 + r * ROW_H, left, height: ROW_H, display: "flex", alignItems: "center", borderTop: "2px solid rgba(167,139,250,0.14)" }}>
            <Write p={ramp(f, at, at + 10)} style={{ width: LABEL_W, fontFamily: TEXT, fontWeight: 700, fontSize: 26, color: P.ink, paddingLeft: 8 }}>{label}</Write>
            {vals.split("").map((v, k) => (
              <div key={k} style={{ width: COL_W, display: "flex", justifyContent: "center" }}>
                {v === "y" && (
                  <svg width={40} height={40} viewBox="0 0 56 56">
                    <path d="M8 30 L22 44 L50 8" fill="none" stroke={P.tick} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ramp(f, at + 6 + k * 2, at + 14 + k * 2)} />
                  </svg>
                )}
                {v === "n" && <div style={{ width: 24, height: 4, borderRadius: 2, background: "rgba(167,139,250,0.35)", opacity: ramp(f, at + 6, at + 12) }} />}
              </div>
            ))}
          </div>
        );
      })}
      <div style={{ position: "absolute", top: 280 + TABLE.length * ROW_H + 18, left, fontFamily: TEXT, fontWeight: 700, fontSize: 22, color: P.muted, opacity: ramp(f, 40, 55) }}>
        ✓ = in the app's official App Store listing · — = not mentioned there
      </div>
      <VoTrack beats={block.beats} />
    </AbsoluteFill>
  );
};

// ---------- RECAP ----------
// the list from the hook, ticked off line by line as each answer is read; r7 = Fiona asks for comments
const RecapBlock: React.FC<{ block: Block }> = ({ block }) => {
  const f = useCurrentFrame();
  const i = currentIdx(block.beats, f);
  const at = (n: number) => block.beats[n].at;
  // r2..r5 answer rows 0..3; r6 answers rows 4 and 5 ("Can't start? FOCO" lands ~55% in)
  const tickAt = [at(1), at(2), at(3), at(4), at(5), at(5) + Math.round(block.beats[5].len * 0.55)].map((x) => x + 8);
  const ask = i === 6;
  const dim = ask ? 1 - 0.75 * ramp(f, at(6), at(6) + 10) : 1;
  return (
    <AbsoluteFill>
      {tickAt.map((t, k) => (
        <Sequence key={k} from={t} durationInFrames={20} layout="none">
          <Audio src={staticFile("sfx/ding.wav")} volume={0.18} />
        </Sequence>
      ))}
      <div style={{ opacity: dim }}>
        <H size={118} style={{ position: "absolute", left: 110, top: 96 }}>
          <Write p={ramp(f, 0, 16)}>Which one is yours?</Write>
        </H>
        <div style={{ position: "absolute", left: 110, right: 90, top: 270, display: "flex", flexDirection: "column" }}>
          {STUCK.map((s, k) => {
            const t = tickAt[k];
            const lit = f >= t && (k === 5 || f < tickAt[k + 1]) && !ask;
            return (
              <div key={k} style={{ height: RULE + 8, display: "grid", gridTemplateColumns: "70px 1fr 90px 520px", alignItems: "center" }}>
                <Tick p={ramp(f, t, t + 10)} />
                <div style={{ fontFamily: TEXT, fontWeight: 700, fontSize: 40, color: f >= t ? P.ink : P.muted }}>{lit ? <Mark p={ramp(f, t, t + 12)}>{s.line}</Mark> : s.line}</div>
                <Img src={icon(ORDER[k])} style={{ width: 62, height: 62, borderRadius: 15, opacity: ramp(f, t + 4, t + 12), transform: `scale(${0.6 + 0.4 * pop(f, t + 4)})` }} />
                <H size={50}>
                  <Write p={ramp(f, t + 6, t + 18)}>{APPS[ORDER[k]].name}</Write>
                </H>
              </div>
            );
          })}
        </div>
      </div>
      {ask && (
        <>
          <div style={{ position: "absolute", left: 160, top: 330, padding: "46px 60px", background: "#A78BFA", color: "#0a0410", transform: `rotate(-2.5deg) scale(${pop(f, at(6) + 4)})`, boxShadow: "0 26px 60px rgba(0,0,0,0.5)", fontFamily: DISPLAY, fontWeight: 800, fontSize: 76, lineHeight: 1.05 }}>
            <Tape x={260} y={-26} r={-4} />
            My list breaks
            <br />
            at #...
          </div>
          <Polaroid x={1150} y={110} w={460} r={3} clip="07-r7" caption="Tell me below." q={pop(f, at(6))} />
        </>
      )}
      <Captions beats={block.beats} top={830} width={960} size={48} />
      <VoTrack beats={block.beats} />
    </AbsoluteFill>
  );
};

const EndCard: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 40 }}>
      <Img src={staticFile("foco-logo.png")} style={{ height: 90, opacity: pop(f, 0) }} />
      <H size={66} style={{ opacity: pop(f, 8), textTransform: "none" }}>Full written guide: tryfoco.com/best-adhd-app</H>
      <div style={{ display: "flex", alignItems: "center", gap: 24, fontFamily: TEXT, fontWeight: 700, fontSize: 42, color: P.ink }}>
        <Tick p={ramp(f, 30, 42)} size={44} />
        <Mark p={ramp(f, 20, 34)}>Subscribe for more ADHD tools that actually help</Mark>
      </div>
    </AbsoluteFill>
  );
};

export const PaperReview: React.FC = () => {
  const f = useCurrentFrame();
  const musicVol = interpolate(f, [0, 30, PAPER_TOTAL - 60, PAPER_TOTAL], [0, 0.07, 0.07, 0], { extrapolateRight: "clamp" });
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
              <Page>
                {kind === "hook" && <HookBlock block={blk} />}
                {kind === "chapter" && <ChapterBlock block={blk} />}
                {kind === "app" && <AppBlock block={blk} />}
                {kind === "table" && <TableBlock block={blk} />}
                {kind === "recap" && <RecapBlock block={blk} />}
              </Page>
            </Sequence>
          );
        })}
        <Sequence from={PAPER_TOTAL - END_CARD}>
          <Page>
            <EndCard />
          </Page>
        </Sequence>
      </div>
    </AbsoluteFill>
  );
};
