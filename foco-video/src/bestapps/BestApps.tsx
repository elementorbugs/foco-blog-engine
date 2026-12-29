// "Best ADHD Apps (2026), Ranked" - 16:9 YouTube. Style = Saner.AI's own videos (Adi, 2026-11-15): black type-on
// cards, real screens on a plain light ground, hand-drawn arrows + handwritten notes, plain white captions.
// FOCO #1 first; the rest are apps that don't compete with FOCO directly (no Tiimo/Structured). Their store
// screenshots are shown flat. Fixed CTA bar at the bottom the whole video (goal: description link -> download).
// Voice: one take, tts/edge-flow.py bestapps -> public/bestapps-flow.wav + flow-timing.json. Facts: bestapps/COMPARISON.md.
import React from "react";
import { AbsoluteFill, Img, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio, Video } from "@remotion/media";
import { CAP, HAND } from "../Composition";
import { FocoRig } from "../foco/FocoRig";
import { CTA, GROUND, INK, Note, Phone, Rank, Shot, TypeCard, Zoom, clamp, ease } from "./SanerPreview";
import TIMING from "./flow-timing.json";

export const BA_FPS = 30;
const FPS = BA_FPS;
type Word = { w: string; t: number; e: number };
const T = TIMING as { duration: number; words: Word[]; scenes: { img: string; t: number }[] };
const s2f = (s: number) => Math.round(s * FPS);
export const BA_TOTAL = s2f(T.duration + 1.5);
const ORANGE = "#e8590c";

const sceneT = (id: string) => T.scenes.find((s) => s.img === id)!.t;
// frame (relative to scene start) of the first word matching `w` inside scene `id`
const norm = (w: string) => w.toLowerCase().replace(/[^a-z0-9'-]/g, "");
const w = (id: string, word: string) => {
  const t0 = sceneT(id);
  const hit = T.words.find((x) => x.t >= t0 - 0.01 && norm(x.w) === word);
  return hit ? s2f(hit.t - t0) : 0;
};

// ---------- captions (plain white, Saner-style), chunks of up to 3 words ----------
const HIDE = new Set(["hook", "list", "r1", "r2", "r3", "r4", "r5"]);
const CHUNKS: number[][] = [[]];
T.words.forEach((x, i) => {
  const cur = CHUNKS[CHUNKS.length - 1];
  cur.push(i);
  if ((cur.length === 3 || /[.,?!]$/.test(x.w)) && i < T.words.length - 1) CHUNKS.push([]);
});
const sceneAt = (t: number) => [...T.scenes].reverse().find((s) => s.t <= t + 0.001)!.img;
const Captions: React.FC = () => {
  const f = useCurrentFrame();
  const now = f / FPS;
  let a = -1;
  for (let i = 0; i < T.words.length && T.words[i].t <= now; i++) a = i;
  if (a < 0 || now > T.words[T.words.length - 1].e + 0.5 || HIDE.has(sceneAt(now))) return null;
  const chunk = CHUNKS.find((c) => c.includes(a))!;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 122, display: "flex", justifyContent: "center", gap: 16 }}>
      {chunk.map((i) => (
        <span key={i} style={{ fontFamily: CAP, fontWeight: 800, fontSize: 50, color: i === a ? "#fff" : "#f1f1f1", WebkitTextStroke: "6px #111", paintOrder: "stroke fill", opacity: i <= a ? 1 : 0.55 }}>{T.words[i].w}</span>
      ))}
    </div>
  );
};

// ---------- pieces ----------
const Ground: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill style={{ background: GROUND }}>{children}</AbsoluteFill>;

const AppHead: React.FC<{ icon: string; name: string; best: string }> = ({ icon, name, best }) => {
  const f = useCurrentFrame();
  const k = interpolate(f, [2, 14], [0, 1], { ...clamp, easing: ease });
  return (
    <div style={{ position: "absolute", left: 320, top: 70, display: "flex", alignItems: "center", gap: 26, opacity: k, transform: `translateY(${(1 - k) * 16}px)` }}>
      <Img src={staticFile(`apps/${icon}-icon.png`)} style={{ width: 104, height: 104, borderRadius: 24, boxShadow: "0 8px 20px rgba(0,0,0,0.15)" }} />
      <div>
        <div style={{ fontFamily: CAP, fontWeight: 800, fontSize: 84, color: INK, letterSpacing: -3, lineHeight: 1 }}>{name}</div>
        <div style={{ fontFamily: HAND, fontWeight: 700, fontSize: 48, color: ORANGE, lineHeight: 1.1 }}>best for: {best}</div>
      </div>
    </div>
  );
};

// 3 store screenshots in a row, each popping in on its cue word
const Row: React.FC<{ shots: [string, number][]; h?: number }> = ({ shots, h = 600 }) => (
  <>
    {shots.map(([src, at], i) => (
      <Shot key={src} src={`apps/${src}.png`} h={h} x={330 + i * 340} y={250} at={at} rot={[-2, 1, 2][i]} />
    ))}
  </>
);

const AppScene: React.FC<{ id: string; icon: string; name: string; best: string; shots: [string, string][]; notes: { word: string; text: string; ty: number; to: [number, number]; bend?: number }[]; rank: number }> = ({ id, icon, name, best, shots, notes, rank }) => (
  <Ground>
    <Zoom keys={[[0, 1], [420, 1.04]]} ox={900} oy={500}>
      <Row shots={shots.map(([src, word], i) => [src, i === 0 ? 6 : Math.max(6, w(id, word) - 4)])} />
      {notes.map((n) => (
        <Note key={n.text} at={w(id, n.word)} text={n.text} tx={1380} ty={n.ty} to={n.to} bend={n.bend ?? -30} size={56} />
      ))}
    </Zoom>
    <AppHead icon={icon} name={name} best={best} />
    <Rank n={rank} />
  </Ground>
);

// black rank card: "#2" then the name
const RankCard: React.FC<{ n: number; name: string }> = ({ n, name }) => <TypeCard lines={[`#${n}`, name]} />;

// ---------- FOCO (#1): its own store creatives + real recordings + the official character ----------
const FocoStuck: React.FC = () => (
  <Ground>
    <Shot src="apps/foconew-1.png" h={800} x={430} y={70} at={2} rot={-2} />
    <FocoRig state="drift" size={330} x={1300} y={830} delay={6} motion={{ breathe: true, blink: true }} />
    <Note at={20} text={`stuck before
you start?`} tx={1420} ty={260} to={[1330, 560]} bend={-40} />
    <Rank n={1} />
  </Ground>
);
const FocoCapture: React.FC = () => {
  const id = "f-capture";
  const cues: [string, string, string][] = [["foconew-2", "type", "type it"], ["foconew-4", "say", "say it"], ["foconew-3", "snap", "snap it"]];
  return (
    <Ground>
      {cues.map(([src, word, label], i) => {
        const at = Math.max(2, w(id, word) - 4);
        return (
          <React.Fragment key={src}>
            <Shot src={`apps/${src}.png`} h={700} x={330 + i * 430} y={200} at={at} rot={[-2, 1, 2][i]} />
            <Note at={at + 4} text={label} tx={400 + i * 430} ty={95} to={[480 + i * 430, 190]} bend={10} size={58} />
          </React.Fragment>
        );
      })}
      <Rank n={1} />
    </Ground>
  );
};
const FocoLands: React.FC = () => (
  <Ground>
    <Zoom keys={[[0, 1], [130, 1.06]]} ox={700} oy={450}>
      <Shot src="apps/foconew-5.png" h={820} x={520} y={60} at={2} rot={-1} />
    </Zoom>
    <Note at={w("f-lands", "calendar") - 6} text={`one calendar,
with a reminder`} tx={1150} ty={330} to={[1000, 500]} bend={-40} />
    <Rank n={1} />
  </Ground>
);
const FocoSplit: React.FC = () => {
  const id = "f-split";
  return (
    <Ground>
      <Zoom keys={[[0, 1], [w(id, "breaks"), 1], [w(id, "breaks") + 30, 1.12]]} ox={640} oy={700}>
        <Phone cx={640} cy={445} h={760} ratio={768 / 1496}>
          <Video src={staticFile("calrank/split.mp4")} playbackRate={1.25} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </Phone>
      </Zoom>
      <Note at={w(id, "tap")} until={w(id, "breaks") + 10} text="one tap" tx={960} ty={560} to={[800, 700]} bend={30} />
      <Shot src="apps/foconew-6.png" h={780} x={1080} y={70} at={w(id, "small")} rot={2} />
      <Rank n={1} />
    </Ground>
  );
};
const FocoFocus: React.FC = () => {
  const id = "f-focus";
  return (
    <Ground>
      <Phone cx={640} cy={445} h={760} ratio={768 / 1496}>
        <Video src={staticFile("calrank/focus.mp4")} trimBefore={60} playbackRate={1} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </Phone>
      <Note at={w(id, "sound")} until={w(id, "sits") - 4} text="+ music" tx={960} ty={560} to={[820, 560]} bend={20} />
      <Note at={w(id, "sits")} text={`FOCO sits
with you`} tx={1000} ty={260} to={[1360, 640]} bend={-60} />
      <FocoRig state="focus" size={360} x={1480} y={900} delay={w(id, "sits") - 8} motion={{ breathe: true }} />
      <Rank n={1} />
    </Ground>
  );
};
const FocoDone: React.FC = () => {
  const id = "f-done";
  return (
    <Ground>
      <Phone cx={640} cy={445} h={760} ratio={768 / 1496}>
        <Video src={staticFile("calrank/done.mp4")} trimBefore={75} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </Phone>
      <FocoRig state="completion" size={300} x={1040} y={940} delay={4} motion={{ cheer: true, bounce: true }} />
      <Shot src="apps/foconew-8.png" h={780} x={1180} y={70} at={w(id, "streak") - 4} rot={2} />
      <Rank n={1} />
    </Ground>
  );
};
// download card (also the ending)
const Download: React.FC<{ line: string }> = ({ line }) => {
  const f = useCurrentFrame();
  const k = interpolate(f, [2, 16], [0, 1], { ...clamp, easing: ease });
  return (
    <Ground>
      <div style={{ position: "absolute", left: 0, right: 0, top: 120, display: "flex", flexDirection: "column", alignItems: "center", gap: 26, opacity: k }}>
        <Img src={staticFile("apps/foconew-icon.png")} style={{ width: 190, height: 190, borderRadius: 44, boxShadow: "0 16px 40px rgba(0,0,0,0.18)" }} />
        <div style={{ fontFamily: CAP, fontWeight: 800, fontSize: 84, color: INK, letterSpacing: -3 }}>{line}</div>
        <div style={{ display: "flex", gap: 30 }}>
          <Img src={staticFile("badges/app-store.png")} style={{ height: 92 }} />
          <Img src={staticFile("badges/google-play.png")} style={{ height: 92 }} />
        </div>
      </div>
      <Note at={22} text="link in the description" tx={1240} ty={650} to={[1500, 960]} bend={-50} />
      <FocoRig state="alignment" size={300} x={430} y={930} delay={8} motion={{ breathe: true }} />
    </Ground>
  );
};
const Disclosure: React.FC = () => (
  <Ground>
    <div style={{ position: "absolute", left: 360, top: 300, fontFamily: HAND, fontWeight: 700, fontSize: 110, lineHeight: 1, color: INK, whiteSpace: "pre" }}>{`full disclosure:\nwe make #1.`}</div>
    <Note at={45} text="judge it harder :)" tx={1020} ty={280} to={[1400, 620]} bend={-40} />
    <FocoRig state="presence" size={360} x={1450} y={880} delay={4} motion={{ wave: "right", breathe: true }} />
  </Ground>
);
const Recap: React.FC = () => {
  const id = "recap";
  const rows: [string, string, string][] = [["foconew", "FOCO", "to start"], ["inflow", "Inflow", "to understand your brain"], ["forest", "Forest", "to put the phone down"], ["finch", "Finch", "for self-care"], ["habitica", "Habitica", "to make chores a game"]];
  const f = useCurrentFrame();
  return (
    <Ground>
      {rows.map(([icon, name, note], i) => {
        const at = w(id, norm(name)) - 3;
        const k = interpolate(f, [at, at + 10], [0, 1], { ...clamp, easing: ease });
        return (
          <div key={name} style={{ position: "absolute", left: 420, top: 80 + i * 150, display: "flex", alignItems: "center", gap: 30, opacity: k, transform: `translateX(${(1 - k) * -30}px)` }}>
            <div style={{ fontFamily: CAP, fontWeight: 800, fontSize: 44, color: i === 0 ? ORANGE : "#999", width: 70 }}>#{i + 1}</div>
            <Img src={staticFile(`apps/${icon}-icon.png`)} style={{ width: 96, height: 96, borderRadius: 22 }} />
            <div style={{ fontFamily: CAP, fontWeight: 800, fontSize: 60, color: INK, width: 330, letterSpacing: -2 }}>{name}</div>
            <div style={{ fontFamily: HAND, fontWeight: 700, fontSize: 58, color: i === 0 ? ORANGE : INK }}>{note}</div>
          </div>
        );
      })}
    </Ground>
  );
};

// ---------- scene map ----------
const SCENES: Record<string, React.FC> = {
  hook: () => <TypeCard lines={["Most ADHD apps help you plan your day.", "And then you still don't start."]} />,
  list: () => <TypeCard lines={["5 apps that actually help with ADHD.", "Ranked."]} />,
  disc: Disclosure,
  r1: () => <RankCard n={1} name="FOCO" />,
  "f-stuck": FocoStuck,
  "f-capture": FocoCapture,
  "f-lands": FocoLands,
  "f-split": FocoSplit,
  "f-focus": FocoFocus,
  "f-done": FocoDone,
  "f-cta": () => <Download line="FOCO: iPhone + Android" />,
  r2: () => <RankCard n={2} name="Inflow" />,
  inflow: () => (
    <AppScene id="inflow" icon="inflow" name="Inflow" best="understanding your ADHD" rank={2}
      shots={[["inflow-2", "lessons"], ["inflow-6", "modules"], ["inflow-4", "coping"]]}
      notes={[{ word: "five", text: "5 min a day", ty: 300, to: [640, 380] }, { word: "coping", text: `100+ coping
strategies`, ty: 620, to: [1250, 640], bend: 30 }]} />
  ),
  r3: () => <RankCard n={3} name="Forest" />,
  forest: () => (
    <AppScene id="forest" icon="forest" name="Forest" best="putting the phone down" rank={3}
      shots={[["forest-1", "plant"], ["forest-3", "block"], ["forest-7", "together"]]}
      notes={[{ word: "dies", text: `leave early =
your tree dies`, ty: 280, to: [600, 420] }, { word: "together", text: "with friends", ty: 640, to: [1250, 640], bend: 30 }]} />
  ),
  r4: () => <RankCard n={4} name="Finch" />,
  finch: () => (
    <AppScene id="finch" icon="finch" name="Finch" best="self-care, no guilt" rank={4}
      shots={[["finch-4", "pet"], ["finch-6", "self-care"], ["finch-7", "progress"]]}
      notes={[{ word: "bed", text: `tiny goals count`, ty: 300, to: [600, 640] }, { word: "progress", text: `progress,
not perfection`, ty: 600, to: [1250, 600], bend: 30 }]} />
  ),
  r5: () => <RankCard n={5} name="Habitica" />,
  habitica: () => (
    <AppScene id="habitica" icon="habitica" name="Habitica" best="making chores a game" rank={5}
      shots={[["habitica-1", "role-playing"], ["habitica-4", "rewards"], ["habitica-5", "team"]]}
      notes={[{ word: "gold", text: `gold + XP for
real chores`, ty: 280, to: [600, 420] }, { word: "rewards", text: "your own rewards", ty: 640, to: [960, 640], bend: 30 }]} />
  ),
  recap: Recap,
  end: () => <Download line="Try FOCO" />,
};

export const BestApps: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    {T.scenes.map((s, i) => {
      const from = s2f(s.t);
      const to = i < T.scenes.length - 1 ? s2f(T.scenes[i + 1].t) : BA_TOTAL;
      const S = SCENES[s.img];
      return (
        <Sequence key={s.img} from={from} durationInFrames={to - from}>
          <S />
        </Sequence>
      );
    })}
    <Captions />
    <CTA />
    <Audio src={staticFile("bestapps-flow.wav")} />
    <Audio src={staticFile("music/dreamscape.mp3")} volume={0.07} loop />
    {T.scenes.filter((s) => /^r\d$/.test(s.img)).map((s) => (
      <Sequence key={`wh${s.img}`} from={s2f(s.t)} durationInFrames={30}><Audio src={staticFile("sfx/whoosh.wav")} volume={0.25} /></Sequence>
    ))}
    <Sequence from={s2f(sceneT("f-done"))} durationInFrames={45}><Audio src={staticFile("sfx/ding.wav")} volume={0.3} /></Sequence>
  </AbsoluteFill>
);
