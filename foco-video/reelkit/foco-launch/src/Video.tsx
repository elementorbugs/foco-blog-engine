import React from "react";
import { AbsoluteFill, Img, interpolate, spring, useCurrentFrame, useVideoConfig } from "reelkit/frame";
import { BgAurora, Camera, Entrance, Grade, Grain, Headline, Music, Scene3D, SceneFrame, Screen3D, SoundCues, Vignette, clearBefore, cueBefore, cuesOnChanges, font, headlineFrames } from "reelkit/kit";
import type { VideoProps } from "reelkit/kit";
import { TaskStorm } from "./TaskStorm";
import { FlyChips, flyChipFrames } from "./FlyChips";
import { Burst } from "./Burst";

// FOCO's own tokens: one ground, one accent (purple), lilac for small text, orange only on the win.
const palette = { bg: "#040208", ink: "#FFFFFF", hero: "#7C3AED", accent: "#A78BFA", dim: "#B8B0CC", win: "#FB923C", surface: "#150a26" };
const heavy = font("outfit");
const PHONE = 768 / 1496;

const PILE = ["Reply to emails", "Clean the kitchen", "Pay the bill", "Book the doctor", "Buy groceries", "Call the bank", "Finish the deck", "Do laundry"];
const STEPS = [
  { text: "Open your inbox", x: 0.3, y: 0.42 },
  { text: "Flag 3 urgent emails", x: 0.6, y: 0.6 },
  { text: "Draft the first reply", x: 0.34, y: 0.79 },
];

// The phone: FOCO's real screen on a 3D device, re-posed inside the scene so it never sits still.
const Phone: React.FC<{ src: string; poses: { frame: number; rotation?: [number, number, number]; position?: [number, number, number]; scale?: number }[] }> = ({ src, poses }) => (
  <Scene3D mood="studio">
    <Screen3D src={src} aspect={PHONE} fit={0.74} hero={palette.hero} spin={0} hover={0} floor="none" poses={poses} />
  </Scene3D>
);

// A soft ring that breathes behind the phone during the focus shot.
const Ring: React.FC = () => {
  const f = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const s = 1 + Math.sin(f / 9) * 0.04;
  return <div style={{ position: "absolute", left: width / 2, top: height * 0.62, width: width * 1.06 * s, height: width * 1.06 * s, transform: "translate(-50%, -50%)", borderRadius: "50%", border: `${width * 0.005}px solid ${palette.accent}`, opacity: 0.35, boxShadow: `0 0 ${width * 0.12}px ${palette.hero}` }} />;
};

const EndCard: React.FC<{ icon: string }> = ({ icon }) => {
  const f = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const k = spring({ frame: f - 4, fps, config: { damping: 11, stiffness: 140 } });
  const size = width * 0.3;
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: width / 2, top: height * 0.3, width: size, height: size, transform: `translate(-50%, -50%) scale(${interpolate(k, [0, 1], [0.3, 1])}) rotate(${(1 - k) * -18}deg)`, opacity: Math.min(1, k * 2), borderRadius: size * 0.24, overflow: "hidden", boxShadow: `0 0 ${width * 0.16}px ${palette.hero}` }}>
        <Img src={icon} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </div>
      <Entrance delay={12} style={{ position: "absolute", left: 0, right: 0, top: height * 0.435, textAlign: "center", color: palette.dim, fontFamily: heavy, fontWeight: 500, fontSize: width * 0.058 }}>Can't start?</Entrance>
      <Headline text="Start with FOCO." keyword="FOCO" emphasis="highlight" hero={palette.hero} ink={palette.ink} font={heavy} delay={18} per={4} y={0.56} maxSize={0.15} />
      <Entrance delay={40} style={{ position: "absolute", left: 0, right: 0, top: height * 0.67, textAlign: "center", color: palette.accent, fontFamily: heavy, fontWeight: 500, fontSize: width * 0.042, letterSpacing: width * 0.002 }}>App Store ײ²ֲ· Google Play</Entrance>
    </AbsoluteFill>
  );
};

export const Video: React.FC<VideoProps> = ({ manifest, urls }) => {
  const [hook, pile, one, tell, split, focus, hit, done, end] = manifest.scenes;
  // one array for the SceneFrames and for the sounds of the changes, so they can't disagree
  const moves = [
    { exit: "zoom-through" as const },
    { enter: "zoom-through" as const, exit: "flash" as const },
    { enter: "flash" as const, exit: "whip-left" as const, transitionFrames: 6 },
    { enter: "whip-left" as const, exit: "cut" as const, transitionFrames: 6 },
    { enter: "cut" as const, exit: "cut" as const },
    { enter: "cut" as const, exit: "flash" as const },
    { enter: "flash" as const, exit: "flash" as const },
    { enter: "flash" as const, exit: "color-push" as const },
    { enter: "color-push" as const },
  ];
  const sounds = {
    whoosh: urls["assets/lib/quantum-motion-whooshes-flow-whoosh-reverse/clip.mp3"],
    rise: urls["assets/lib/cinematic-whooshes-whoosh-rise/clip.mp3"],
    thud: urls["assets/lib/sfx-ui-soft-impact/clip.mp3"],
    pop: urls["assets/lib/sfx-ui-bubble-pop/clip.mp3"],
    tap: urls["assets/lib/sfx-ui-glass-tap/clip.mp3"],
    shimmer: urls["assets/lib/sfx-ui-sparkle-shimmer/clip.mp3"],
    chime: urls["assets/lib/sfx-ui-success-chime/clip.mp3"],
  };
  const withMoves = manifest.scenes.map((s, i) => ({ ...s, ...moves[i] }));
  const hookWords = headlineFrames("Can't start?", { delay: 2, per: 6 }).words;
  const chipAt = flyChipFrames(STEPS.length, { delay: 22, per: 16 });
  const body = [
    { at: 0, sound: "thud", volume: 0.5 },
    ...hookWords.map((w) => ({ at: hook.startFrame + w, sound: "tap", volume: 0.45 })),
    ...PILE.map((_, i) => ({ at: pile.startFrame + i * 3 + 5, sound: "pop", volume: 0.28 + i * 0.02 })),
    // an impact on the visual peak of every change; a long reverse whoosh only into the phone shots
    ...cuesOnChanges(withMoves, { impact: { sound: "thud", volume: 0.55 } }),
    { at: cueBefore(tell.startFrame, 62), sound: "whoosh", volume: 0.3 },
    { at: tell.startFrame + 16, sound: "thud", volume: 0.5 },
    { at: split.startFrame + 14, sound: "tap", volume: 0.4 },
    ...chipAt.map((c) => ({ at: split.startFrame + c, sound: "pop", volume: 0.45 })),
    { at: focus.startFrame + 14, sound: "tap", volume: 0.35 },
    { at: cueBefore(hit.startFrame, 60), sound: "rise", volume: 0.28 },
    { at: done.startFrame + 6, sound: "chime", volume: 0.5 },
    { at: done.startFrame + 10, sound: "pop", volume: 0.4 },
  ];
  const cues = [
    ...clearBefore(body, end.startFrame + 10),
    { at: end.startFrame + 10, sound: "thud", volume: 0.55 },
    { at: end.startFrame + 12, sound: "shimmer", volume: 0.5 },
    { at: end.startFrame + 30, sound: "tap", volume: 0.35 },
  ];
  const H = (p: { text: string; keyword: string; delay?: number; hero?: string; emphasis?: "color" | "highlight" | "underline"; y?: number; maxSize?: number }) => (
    <Headline text={p.text} keyword={p.keyword} emphasis={p.emphasis ?? "highlight"} hero={p.hero ?? palette.hero} ink={palette.ink} font={heavy} delay={p.delay ?? 4} per={4} y={p.y ?? 0.17} maxSize={p.maxSize ?? 0.125} />
  );
  return (
    <AbsoluteFill style={{ background: palette.bg }}>
      <BgAurora bg={palette.bg} hero={palette.hero} intensity={0.42} />
      {manifest.music ? <Music src={urls[manifest.music.key]} volume={0.42} dips={[{ from: hit.startFrame - 20, to: hit.startFrame, volume: 0.08 }, { from: end.startFrame - 16, to: end.startFrame + 8, volume: 0.06 }]} /> : null}

      <SceneFrame from={hook.startFrame} durationInFrames={hook.durationFrames} {...moves[0]}>
        <Camera keys={[{ frame: 0, zoom: 0.94 }, { frame: hook.durationFrames - 8, zoom: 1 }]} punches={[{ frame: hookWords[hookWords.length - 1] + 2, x: 0.5, y: 0.45, amount: 0.07 }]}>
          <Headline text="Can't start?" keyword="start" emphasis="highlight" hero={palette.hero} ink={palette.ink} font={heavy} delay={2} per={6} y={0.45} maxSize={0.2} />
        </Camera>
      </SceneFrame>

      <SceneFrame from={pile.startFrame} durationInFrames={pile.durationFrames} {...moves[1]}>
        <TaskStorm items={PILE} hero={palette.hero} ink={palette.ink} surface={palette.surface} font={heavy} per={3} shakeFrom={26} />
      </SceneFrame>

      <SceneFrame from={one.startFrame} durationInFrames={one.durationFrames} {...moves[2]}>
        <Headline text="Just one." keyword="one" emphasis="color" hero={palette.accent} ink={palette.ink} font={heavy} delay={0} per={2} y={0.45} maxSize={0.22} />
      </SceneFrame>

      <SceneFrame from={tell.startFrame} durationInFrames={tell.durationFrames} {...moves[3]}>
        <Phone src={urls[tell.userAssetKeys[0]]} poses={[{ frame: 0, rotation: [16, -42, 0], position: [0, -3.4, 0], scale: 0.8 }, { frame: 16, rotation: [6, -18, 0], position: [0, -0.75, 0], scale: 1 }, { frame: tell.durationFrames, rotation: [5, -12, 0], position: [0, -0.75, 0], scale: 1.02 }]} />
        <H text="Tell FOCO the task" keyword="FOCO" delay={8} />
      </SceneFrame>

      <SceneFrame from={split.startFrame} durationInFrames={split.durationFrames} {...moves[4]}>
        <Phone src={urls[split.userAssetKeys[0]]} poses={[{ frame: 0, rotation: [5, -12, 0], position: [0, -0.75, 0], scale: 1.02 }, { frame: 14, rotation: [4, 16, 0], position: [0, -0.75, 0], scale: 1 }, { frame: split.durationFrames, rotation: [3, 10, 0], position: [0, -0.75, 0], scale: 1.03 }]} />
        <H text="It makes it tiny" keyword="tiny" />
        <FlyChips items={STEPS} origin={{ x: 0.5, y: 0.62 }} hero={palette.hero} ink={palette.ink} surface={palette.surface} font={heavy} delay={22} per={16} />
      </SceneFrame>

      <SceneFrame from={focus.startFrame} durationInFrames={focus.durationFrames} {...moves[5]}>
        <Ring />
        <Phone src={urls[focus.userAssetKeys[0]]} poses={[{ frame: 0, rotation: [3, 10, 0], position: [0, -0.75, 0], scale: 1.03 }, { frame: 14, rotation: [2, -8, 0], position: [0, -0.75, 0], scale: 1 }, { frame: focus.durationFrames, rotation: [0, -3, 0], position: [0, -0.75, 0], scale: 1.05 }]} />
        <H text="And stays with you" keyword="stays" />
      </SceneFrame>

      <SceneFrame from={hit.startFrame} durationInFrames={hit.durationFrames} {...moves[6]}>
        <Headline text="Done." keyword="Done" emphasis="color" hero={palette.win} ink={palette.ink} font={heavy} delay={0} per={2} y={0.45} maxSize={0.3} />
      </SceneFrame>

      <SceneFrame from={done.startFrame} durationInFrames={done.durationFrames} {...moves[7]} color={palette.hero} shape="circle" origin={{ x: 0.5, y: 0.3 }}>
        <Burst origin={{ x: 0.5, y: 0.6 }} colors={[palette.win, palette.accent, palette.ink]} delay={6} frames={44} reach={0.95} count={70} ring={palette.win} />
        <Phone src={urls[done.userAssetKeys[0]]} poses={[{ frame: 0, rotation: [0, -3, 0], position: [0, -0.75, 0], scale: 0.9 }, { frame: 12, rotation: [0, 0, 0], position: [0, -0.75, 0], scale: 1.08 }]} />
        <H text="You did it." keyword="did" hero={palette.win} emphasis="color" delay={6} />
      </SceneFrame>

      <SceneFrame from={end.startFrame} durationInFrames={end.durationFrames} {...moves[8]} color={palette.hero} shape="circle" origin={{ x: 0.5, y: 0.3 }}>
        <EndCard icon={urls[end.userAssetKeys[0]]} />
      </SceneFrame>

      <SoundCues cues={cues} sounds={sounds} />
      <Grade color={palette.hero} strength={0.12} />
      <Grain blend="overlay" />
      <Vignette />
    </AbsoluteFill>
  );
};
