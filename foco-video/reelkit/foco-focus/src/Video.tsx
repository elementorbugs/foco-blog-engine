import React from "react";
import { AbsoluteFill, Img, OffthreadVideo, Sequence, interpolate, spring, useCurrentFrame, useVideoConfig } from "reelkit/frame";
import { Grain, Music, SceneFrame, SoundCues, Voiceover, cuesOnChanges, font, onWord, sceneById } from "reelkit/kit";
import type { VideoProps } from "reelkit/kit";
import { Burst } from "./Burst";
import { HandNote } from "./HandNote";
import { LockScreen, notificationFrames } from "./LockScreen";
import type { Notice } from "./LockScreen";
import { MessageThread } from "./MessageThread";
import { Handheld, snapTo } from "./Handheld";
import { NativeCaptions } from "./NativeCaptions";
import { RealPhone } from "./RealPhone";
import { StoreBadges, storeBadgeLandings } from "./StoreBadges";

// UGC look: everything sits on a real notebook page (a plate cut from Adi's own footage) and is "filmed" hand-held.
// Ink and marker are FOCO's colours; captions look like the ones a phone app adds.
const palette = { bg: "#cfcac2", ink: "#1b1630", hero: "#7C3AED", accent: "#B79CFF", dim: "#514a63", win: "#F97316", white: "#FFFFFF", body: "#0f0b17", shade: "rgba(40,25,70,.4)" };
const marker = font("permanentMarker");
const heavy = font("montserrat");
// phone UI uses the system face, as a real phone does
const ui = '-apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
const PHONE = 1080 / 2338;
// the voice is given "Foco" so it says the name as a word; the captions still show the brand as FOCO
const brand = <T extends { word: string }>(words: T[]): T[] => words.map((w) => ({ ...w, word: w.word.replace(/Foco/g, "FOCO") }));

// A full-frame still or clip, filmed hand-held, with an optional greyscale drain and a dim for the type.
const Shot: React.FC<{ src: string; video?: boolean; grey?: number; dim?: number; at?: string; base?: number; seed?: number; amount?: number; snaps?: { frame: number; to: number; x?: number; y?: number }[] }> = ({ src, video, grey = 0, dim = 0.06, at = "50% 40%", base = 1.08, seed = 1, amount = 1.4, snaps }) => {
  const style = { width: "100%", height: "100%", objectFit: "cover" as const, objectPosition: at, filter: `grayscale(${grey}) contrast(${1 + grey * 0.12}) brightness(${1 - grey * 0.12})` };
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Handheld base={base} seed={seed} amount={amount} snaps={snaps}>
        {video ? <OffthreadVideo src={src} muted style={style} /> : <Img src={src} style={style} />}
      </Handheld>
      <AbsoluteFill style={{ background: `rgba(10,6,16,${dim})` }} />
    </AbsoluteFill>
  );
};

// The clock that runs up to three hours.
const Clock: React.FC<{ at: number }> = ({ at }) => {
  const f = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  if (f < at) return null;
  const run = interpolate(f, [at, at + 16], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const secs = Math.round((1 - Math.pow(1 - run, 3)) * 3 * 3600), two = (n: number) => String(n).padStart(2, "0");
  const k = spring({ frame: f - at, fps, config: { damping: 14, stiffness: 170 } });
  return <div style={{ position: "absolute", left: 0, right: 0, top: height * 0.17, textAlign: "center", fontFamily: heavy, fontWeight: 900, fontSize: width * 0.17, color: palette.white, fontVariantNumeric: "tabular-nums", transform: `scale(${interpolate(k, [0, 1], [1.25, 1])}) rotate(-2deg)`, opacity: Math.min(1, k * 2), textShadow: `0 ${width * 0.01}px ${width * 0.05}px rgba(0,0,0,.8)` }}>{two(Math.floor(secs / 3600))}:{two(Math.floor((secs % 3600) / 60))}:{two(secs % 60)}</div>;
};

// A paper scrap taped onto the picture, with marker writing.
const TapedNote: React.FC<{ at: number; text: string; em: string }> = ({ at, text, em }) => {
  const f = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  if (f < at) return null;
  const n = spring({ frame: f - at, fps, config: { damping: 11, stiffness: 150 } });
  return (
    <div style={{ position: "absolute", left: width * 0.5, top: height * 0.24, transform: `translate(-50%, -50%) rotate(${interpolate(n, [0, 1], [-14, -4])}deg) scale(${interpolate(n, [0, 1], [0.5, 1])})`, opacity: Math.min(1, n * 2), background: "#f4efe6", padding: `${width * 0.03}px ${width * 0.055}px`, boxShadow: `0 ${width * 0.015}px ${width * 0.04}px rgba(0,0,0,.55)`, fontFamily: marker, fontSize: width * 0.075, color: palette.ink, whiteSpace: "nowrap" }}>
      <div style={{ position: "absolute", left: "38%", top: -width * 0.022, width: "24%", height: width * 0.04, background: "rgba(183,156,255,.8)", transform: "rotate(-3deg)" }} />
      {text} <span style={{ color: palette.hero }}>{em}</span>
    </div>
  );
};

// The real notebook page with whatever lies on it, filmed hand-held.
const Page: React.FC<{ plate: string; seed: number; snaps?: { frame: number; to: number; x?: number; y?: number }[]; children?: React.ReactNode }> = ({ plate, seed, snaps, children }) => (
  <AbsoluteFill style={{ background: plate ? palette.bg : "transparent" }}>
    <Handheld base={plate ? 1.04 : 1} seed={seed} amount={plate ? 1.9 : 0.6} flicker={plate ? 0.035 : 0} snaps={snaps}>
      {plate ? <Img src={plate} style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : null}
      {children}
    </Handheld>
  </AbsoluteFill>
);

const EndCard: React.FC<{ icon: string; lineAt: number; badges: [string, string]; badgesAt: [number, number] }> = ({ icon, lineAt, badges, badgesAt }) => {
  const f = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const k = spring({ frame: f - 2, fps, config: { damping: 11, stiffness: 140 } }), size = width * 0.3;
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: width / 2, top: height * 0.27, width: size, height: size, transform: `translate(-50%, -50%) scale(${interpolate(k, [0, 1], [0.3, 1])}) rotate(${interpolate(k, [0, 1], [-18, -5])}deg)`, opacity: Math.min(1, k * 2), borderRadius: size * 0.24, overflow: "hidden", boxShadow: `${width * 0.01}px ${width * 0.025}px ${width * 0.06}px rgba(20,14,10,.5)` }}>
        <Img src={icon} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </div>
      <HandNote text="Can't start?" at={6} x={0.5} y={0.42} size={0.075} ink={palette.dim} marker={palette.hero} font={marker} rotate={-2} />
      <HandNote text="Start with FOCO." at={lineAt} x={0.5} y={0.51} size={0.105} ink={palette.ink} marker={palette.hero} font={marker} underline rotate={-2} />
      <StoreBadges badges={[{ src: badges[0], aspect: 119.664 / 40 }, { src: badges[1], aspect: 564 / 168 }]} at={badgesAt} y={0.645} height={0.07} spark={palette.hero} />
    </AbsoluteFill>
  );
};

export const Video: React.FC<VideoProps> = ({ manifest, urls }) => {
  const hook = sceneById(manifest, "hook"), problem = sceneById(manifest, "problem"), tell = sceneById(manifest, "tell"), split = sceneById(manifest, "split"), focus = sceneById(manifest, "focus"), done = sceneById(manifest, "done"), end = sceneById(manifest, "end");
  const order = [hook, problem, tell, split, focus, done, end];
  const plate = urls["assets/user/a-6f8cbf55-plate-desk.png"];
  const stills = { stuck: urls["assets/user/a-4bb637bc-girl-stuck.png"], scroll: urls["assets/user/a-fa6c517d-girl-scroll.png"], slump: urls["assets/user/a-088ec567-girl-slump.png"], smile: urls["assets/user/a-cf636792-girl-smile.png"] };
  // hard cuts, like a phone edit; one array for the SceneFrames and the sounds of the changes
  const moves = [
    { exit: "cut" as const },
    { enter: "cut" as const, exit: "cut" as const },
    { enter: "cut" as const, exit: "cut" as const },
    { enter: "cut" as const, exit: "cut" as const },
    { enter: "cut" as const, exit: "flash" as const },
    { enter: "flash" as const, exit: "cut" as const },
    { enter: "cut" as const },
  ];
  const sounds = {
    thud: urls["assets/lib/sfx-ui-soft-impact/clip.mp3"],
    pop: urls["assets/lib/sfx-ui-bubble-pop/clip.mp3"],
    tap: urls["assets/lib/sfx-ui-glass-tap/clip.mp3"],
    chime: urls["assets/lib/sfx-ui-success-chime/clip.mp3"],
    whoosh: urls["assets/lib/sfx-ui-soft-whoosh/clip.mp3"],
    shutter: urls["assets/lib/sfx-ui-camera-shutter/clip.mp3"],
    room: urls["assets/lib/invention-ambience-ambience-tone/clip.mp3"],
  };
  // every visual event is timed to the word that names it
  const t = {
    n2: onWord(hook, "you've"), n3: onWord(hook, "and"),
    focusP: onWord(problem, "laziness"), startP: onWord(problem, "starting"), list: onWord(problem, "longer"),
    say: onWord(tell, "say"), out1: onWord(tell, "foco"), lands: onWord(tell, "puts"),
    tap: onWord(split, "tap"), tiny: onWord(split, "tiny"), pick: onWord(split, "pick"), out2: onWord(split, "load"),
    in3: onWord(focus, "pick"), stays: onWord(focus, "stays"), timer: onWord(focus, "timer"), out3: onWord(focus, "one", { nth: 2 }),
    started: onWord(done, "started"), hard: onWord(done, "and"),
    line: onWord(end, "start", { nth: 2 }), ios: onWord(end, "iphone", { lead: 8 }), play: onWord(end, "android", { lead: 8 }),
  };
  const NOTICES: Notice[] = [
    { app: "Messages", tile: "#34a853", glyph: "message", title: "Maya", body: "are we still cleaning before Saturday? my parents land at 5", ago: "now", at: 8 },
    { app: "Mail", tile: "#2f7cf6", glyph: "mail", title: "Building office", body: "Reminder: apartment inspection, Saturday 10:00", ago: "2h ago", at: t.n2 },
    { app: "Reminders", tile: "#f97316", glyph: "check", title: "Clean the entire apartment", body: "Overdue, 3 days", ago: "Thu", at: t.n3 },
  ];
  const cues = [
    // a quiet room under the whole thing, then only the sounds of things that happen
    { at: 0, sound: "room", volume: 0.16 },
    { at: 930, sound: "room", volume: 0.16 },
    ...notificationFrames(NOTICES).map((b) => ({ at: hook.startFrame + b, sound: "chime", volume: 0.2 })),
    { at: tell.startFrame + 2, sound: "thud", volume: 0.2 },
    { at: split.startFrame + t.tap, sound: "tap", volume: 0.28 },
    { at: focus.startFrame + t.timer, sound: "tap", volume: 0.24 },
    { at: done.startFrame + t.started, sound: "chime", volume: 0.3 },
    { at: done.startFrame + t.hard + 18, sound: "pop", volume: 0.3 },
    { at: end.startFrame + 4, sound: "thud", volume: 0.22 },
    ...storeBadgeLandings([t.ios, t.play]).map((b) => ({ at: end.startFrame + b, sound: "pop", volume: 0.3 })),
    { at: end.startFrame + t.ios - 2, sound: "whoosh", volume: 0.2 },
    { at: end.startFrame + t.play - 2, sound: "whoosh", volume: 0.2 },
    ...cuesOnChanges(order.map((s, i) => ({ ...s, ...moves[i] })), { impact: { sound: "thud", volume: 0.12 } }),
  ];
  const HookScene: React.FC = () => {
        return (
      <>
        <Page plate={plate} seed={1} snaps={[{ frame: t.n2 + 4, to: 1.1, x: 0.5, y: 0.5 }, { frame: t.n3 + 4, to: 1.2, x: 0.5, y: 0.52 }]}>
          <RealPhone aspect={PHONE} width={0.56} x={0.5} y={0.6} rotate={-5} body={palette.body} glow="rgba(150,160,255,.2)">
            <LockScreen time="21:47" date="Thursday, November 5" items={NOTICES} wallpaper={["#232a44", "#0f1220"]} font={ui} />
          </RealPhone>
        </Page>
      </>
    );
  };
  const cap = { font: heavy, color: palette.white, active: palette.accent };
  const DoneCaptions: React.FC = () => { const f = useCurrentFrame(); return <NativeCaptions words={brand(done.words)} {...cap} y={f < t.hard ? 0.12 : 0.17} />; };
  const phone = { aspect: PHONE, width: 0.4, x: 0.25, y: 0.705, body: palette.body };
  // the steps are written as a list on the notebook page, under the real "My ADHD notes" title
  const note = { ink: palette.ink, marker: palette.hero, font: marker, x: 0.74, size: 0.044, rotate: -1.5 };
  const LINES = [{ text: "1) say it", y: 0.53 }, { text: "2) make it tiny", y: 0.6 }, { text: "3) stay with it", y: 0.67 }];
  const written = (k: number) => LINES.slice(0, k).map((l) => <HandNote key={l.text} {...note} text={l.text} y={l.y} at={-200} />);
  const close = snapTo({ x: 0.25, y: 0.705 }, 1.6, { x: 0.5, y: 0.57 });
  const push = (inAt: number, outAt?: number) => [{ frame: inAt, to: 1.6, ...close }, ...(outAt === undefined ? [] : [{ frame: outAt, to: 1, ...close }])];
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {manifest.music ? <Music src={urls[manifest.music.key]} volume={0.3} duckTo={0.1} /> : null}

      <SceneFrame from={hook.startFrame} durationInFrames={hook.durationFrames} {...moves[0]}>
        <HookScene />
        <NativeCaptions words={brand(hook.words)} {...cap} y={0.17} />
        {hook.voiceoverKey ? <Voiceover src={urls[hook.voiceoverKey]} /> : null}
      </SceneFrame>

      <SceneFrame from={problem.startFrame} durationInFrames={problem.durationFrames} {...moves[1]}>
        <Sequence durationInFrames={t.list}><Shot video src={urls[problem.userAssetKeys[0]]} dim={0.3} at="50% 50%" base={1.02} amount={0.5} seed={5} /></Sequence>
        <Sequence from={t.list}><Shot video src={urls[problem.userAssetKeys[1]]} dim={0.18} at="50% 50%" base={1.02} amount={0.5} seed={6} snaps={[{ frame: 8, to: 1.14, x: 0.4, y: 0.4 }]} /></Sequence>
        <Sequence durationInFrames={t.list} layout="none">
          <HandNote text="lazy" at={t.focusP} x={0.5} y={0.14} size={0.15} ink={palette.white} marker={palette.hero} font={marker} strikeAt={t.startP - 6} strikeColor={palette.win} shadow rotate={-2} />
          <HandNote text="stuck at the start" at={t.startP} x={0.5} y={0.25} size={0.095} ink={palette.white} marker={palette.accent} font={marker} underline shadow rotate={-3} />
        </Sequence>
        <NativeCaptions words={brand(problem.words)} {...cap} y={0.76} />
        {problem.voiceoverKey ? <Voiceover src={urls[problem.voiceoverKey]} /> : null}
      </SceneFrame>

      <SceneFrame from={tell.startFrame} durationInFrames={tell.durationFrames} {...moves[2]}>
        <Page plate={plate} seed={7} snaps={push(t.say - 6, t.out1)}>
          <RealPhone src={urls[tell.userAssetKeys[0]]} {...phone} rate={1.2} rotate={-7} drop />
          <HandNote {...note} text={LINES[0].text} y={LINES[0].y} at={t.out1 + 6} />
        </Page>
        <NativeCaptions words={brand(tell.words)} {...cap} y={0.12} />
        {tell.voiceoverKey ? <Voiceover src={urls[tell.voiceoverKey]} /> : null}
      </SceneFrame>

      <SceneFrame from={split.startFrame} durationInFrames={split.durationFrames} {...moves[3]}>
        <Page plate={plate} seed={8} snaps={push(t.tap - 4, t.out2 + 4)}>
          <RealPhone src={urls[split.userAssetKeys[0]]} {...phone} rate={2.1} rotate={-5} />
          {written(1)}
          <HandNote {...note} text={LINES[1].text} y={LINES[1].y} at={t.out2 + 10} />
        </Page>
        <NativeCaptions words={brand(split.words)} {...cap} y={0.12} />
        {split.voiceoverKey ? <Voiceover src={urls[split.voiceoverKey]} /> : null}
      </SceneFrame>

      <SceneFrame from={focus.startFrame} durationInFrames={focus.durationFrames} {...moves[4]}>
        <Page plate={plate} seed={9} snaps={push(t.in3, t.out3)}>
          <RealPhone src={urls[focus.userAssetKeys[0]]} {...phone} startFrom={108} rate={1.7} rotate={-8} />
          {written(2)}
          <HandNote {...note} text={LINES[2].text} y={LINES[2].y} at={t.out3 + 6} />
        </Page>
        <NativeCaptions words={brand(focus.words)} {...cap} y={0.12} />
        {focus.voiceoverKey ? <Voiceover src={urls[focus.voiceoverKey]} /> : null}
      </SceneFrame>

      <SceneFrame from={done.startFrame} durationInFrames={done.durationFrames} {...moves[5]}>
        <Sequence durationInFrames={t.hard}>
          <Page plate={plate} seed={10} snaps={push(4)}>
            <Burst origin={{ x: 0.25, y: 0.705 }} colors={[palette.win, palette.hero, palette.accent]} delay={t.started} frames={40} reach={0.95} count={70} ring={palette.win} />
            <RealPhone src={urls[done.userAssetKeys[0]]} {...phone} rotate={-6} />
            {written(3)}
            <HandNote text="started!" at={t.started} x={0.72} y={0.765} size={0.075} ink={palette.win} marker={palette.win} font={marker} underline rotate={-4} />
          </Page>
        </Sequence>
        <Sequence from={t.hard}>
          <Page plate={plate} seed={11} snaps={[{ frame: 20, to: 1.12, x: 0.5, y: 0.5 }]}>
            <RealPhone aspect={PHONE} width={0.56} x={0.5} y={0.6} rotate={4} body={palette.body} glow="rgba(150,160,255,.2)">
              <MessageThread name="Maya" font={ui} mine="#2f7cf6" messages={[{ from: "them", text: "are we still cleaning before Saturday? my parents land at 5", at: -100 }, { from: "me", text: "already started", at: 18 }]} />
            </RealPhone>
          </Page>
        </Sequence>
        <DoneCaptions />
        {done.voiceoverKey ? <Voiceover src={urls[done.voiceoverKey]} /> : null}
      </SceneFrame>

      <SceneFrame from={end.startFrame} durationInFrames={end.durationFrames} {...moves[6]}>
        <Page plate={plate} seed={12} snaps={[{ frame: 0, to: 1.75, ...snapTo({ x: 0.62, y: 0.72 }, 1.75) }]}>
        </Page>
        <Page plate="" seed={13}>
          <EndCard icon={urls[end.userAssetKeys[0]]} lineAt={t.line} badges={[urls[end.userAssetKeys[1]], urls[end.userAssetKeys[2]]]} badgesAt={[t.ios, t.play]} />
        </Page>
        {end.voiceoverKey ? <Voiceover src={urls[end.voiceoverKey]} /> : null}
      </SceneFrame>

      <SoundCues cues={cues} sounds={sounds} />
      {/* phone-camera grade: lifted blacks, a little warm, less clean */}
      <AbsoluteFill style={{ background: "rgba(255,236,200,.07)", mixBlendMode: "screen" }} />
      <AbsoluteFill style={{ backdropFilter: "contrast(.93) saturate(.9) blur(0.4px)" }} />
      <Grain blend="overlay" opacity={0.2} />
    </AbsoluteFill>
  );
};
