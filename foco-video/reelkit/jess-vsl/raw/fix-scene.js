// one-off: the render died with "spawn ENAMETOOLONG" in the audio mix. Cause: the Scene wrapper was a component
// DEFINED INSIDE Video, so React saw a new component type on every frame, remounted the scene, and each Voiceover
// registered as a new audio track per frame (thousands of ffmpeg inputs). The wrapper moves to the top level.
const fs = require("fs");
let v = fs.readFileSync("src/Video.tsx", "utf8").replace(/\r\n/g, "\n");
const a = v.indexOf("  // the diary scrolls: every scene pushes the page up");
const b = v.indexOf("  return (\n    <AbsoluteFill style={{ background: C.page }}>", a);
if (a < 0 || b < 0 || b < a) throw new Error("markers not found");
v = v.slice(0, a) + "  const scene = (i: number) => ({ scene: order[i], i, count: order.length, vo: order[i].voiceoverKey ? urls[order[i].voiceoverKey!] : undefined });\n" + v.slice(b);
const before = v;
v = v.replace(/<Scene i=\{(\d)\}>/g, "<DiaryScene {...scene($1)}>").replace(/<\/Scene>/g, "</DiaryScene>");
console.log("scene tags replaced:", (before.match(/<Scene i=/g) || []).length);
const top = `
// One diary page: the paper, the hand-held layer with everything taped on it, and the scene's voice.
// Top-level on purpose: a component defined inside Video is remounted on every frame (see raw/fix-scene.js).
const DiaryScene: React.FC<{ scene: { startFrame: number; durationFrames: number }; i: number; count: number; vo?: string; children: React.ReactNode }> = ({ scene, i, count, vo, children }) => (
  <SceneFrame from={scene.startFrame} durationInFrames={scene.durationFrames} {...(i > 0 ? { enter: "push-up" as const } : {})} {...(i < count - 1 ? { exit: "push-up" as const } : {})} transitionFrames={9}>
    <Page seed={i + 1} />
    <Handheld base={1.015} amount={0.45} seed={i + 1} flicker={0.008}>{children}</Handheld>
    {vo ? <Voiceover src={vo} /> : null}
  </SceneFrame>
);

export const Video: React.FC<VideoProps>`;
v = v.replace("\nexport const Video: React.FC<VideoProps>", top);
// the music can duck under the voice again
v = v.replace("import { Grain, SceneFrame,", "import { Grain, Music, SceneFrame,").replace("import { AbsoluteFill, Audio, Img,", "import { AbsoluteFill, Img,");
v = v.replace(/\{\/\* one steady level[\s\S]*?\*\/\}\n\s*\{manifest\.music \? <Audio[^\n]*\n/, "{manifest.music ? <Music src={urls[manifest.music.key]} volume={0.3} duckTo={0.12} /> : null}\n");
fs.writeFileSync("src/Video.tsx", v);
console.log("DiaryScene top-level:", v.includes("const DiaryScene"), "| Music back:", v.includes("<Music src"), "| inner Scene left:", /const Scene:/.test(v));
