// one-off (2026-11-17, Adi: "a real email, a real message, something authentic" + "dirtier"):
// the AI woman goes; the hook is the phone on the desk with notifications piling up, the ending is her reply.
// Handwriting gets per-letter wobble, the picture a rougher phone-camera grade.
const fs = require("fs");
let n = 0;
const patch = (file, pairs) => {
  let v = fs.readFileSync(file, "utf8");
  for (const [a, b] of pairs) { if (v.includes(a)) { v = v.split(a).join(b); n++; } else console.log("MISSING in", file + ":", a.slice(0, 70)); }
  fs.writeFileSync(file, v);
  const odd = (v.match(/[^\x00-\x7F]/g) || []).length; if (odd) console.log("non-ascii in", file, odd);
};

// --- handwriting: every letter a little different
patch("src/HandNote.tsx", [
  ['<span style={{ display: "inline-block", clipPath: `inset(-20% ${100 - write}% -20% -5%)` }}>{text}</span>',
   '<span style={{ display: "inline-block", clipPath: `inset(-20% ${100 - write}% -20% -5%)` }}>{[...text].map((ch, i) => { const r = (k: number) => { const x = Math.sin((i + 1) * 12.9898 * k + text.length * 78.233) * 43758.5453; return x - Math.floor(x); }; return <span key={i} style={{ display: "inline-block", whiteSpace: "pre", transform: `translateY(${(r(1) - 0.5) * fs * 0.1}px) rotate(${(r(2) - 0.5) * 9}deg) scale(${0.93 + r(3) * 0.14})`, opacity: 0.82 + r(4) * 0.18 }}>{ch}</span>; })}</span>'],
]);

// --- the film
patch("src/Video.tsx", [
  ['import { HandNote } from "./HandNote";', 'import { HandNote } from "./HandNote";\nimport { LockScreen, notificationFrames } from "./LockScreen";\nimport type { Notice } from "./LockScreen";\nimport { MessageThread } from "./MessageThread";'],
  ['const heavy = font("montserrat");', 'const heavy = font("montserrat");\n// phone UI uses the system face, as a real phone does\nconst ui = \'-apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif\';'],
  // hook: the phone on the desk, notifications piling up
  ['cut2: onWord(hook, "you\'ve"), clock: onWord(hook, "hours"), cut4: onWord(hook, "and"),', 'n2: onWord(hook, "you\'ve"), n3: onWord(hook, "and"),'],
  ['    { at: hook.startFrame + t.cut2, sound: "tap", volume: 0.14 },\n', '    ...notificationFrames(NOTICES).map((b) => ({ at: hook.startFrame + b, sound: "chime", volume: 0.2 })),\n'],
  ['  const cues = [', '  const NOTICES: Notice[] = [\n    { app: "Messages", tile: "#34a853", glyph: "message", title: "Maya", body: "are we still cleaning before Saturday? my parents land at 5", ago: "now", at: 8 },\n    { app: "Mail", tile: "#2f7cf6", glyph: "mail", title: "Building office", body: "Reminder: apartment inspection, Saturday 10:00", ago: "2h ago", at: t.n2 },\n    { app: "Reminders", tile: "#f97316", glyph: "check", title: "Clean the entire apartment", body: "Overdue, 3 days", ago: "Thu", at: t.n3 },\n  ];\n  const cues = ['],
  ['        <Sequence durationInFrames={t.cut2}><Shot src={stills.stuck} at="42% 42%" seed={1} snaps={[{ frame: 10, to: 1.22, x: 0.42, y: 0.42 }]} /></Sequence>\n', ''],
  ['        <Sequence from={t.cut2} durationInFrames={t.clock - t.cut2}><Shot src={stills.scroll} at="50% 45%" seed={2} base={1.14} /></Sequence>\n', ''],
  ['        <Sequence from={t.clock} durationInFrames={t.cut4 - t.clock}><Shot src={stills.slump} at="60% 40%" seed={3} grey={g} dim={0.18} /></Sequence>\n', ''],
  ['        <Sequence from={t.cut4}><Shot src={stills.stuck} at="38% 40%" seed={4} base={1.45} dim={0.1} /></Sequence>\n',
   '        <Page plate={plate} seed={1} snaps={[{ frame: t.n2 + 4, to: 1.1, x: 0.5, y: 0.5 }, { frame: t.n3 + 4, to: 1.2, x: 0.5, y: 0.52 }]}>\n          <RealPhone aspect={PHONE} width={0.56} x={0.5} y={0.6} rotate={-5} body={palette.body} glow="rgba(150,160,255,.2)">\n            <LockScreen time="21:47" date="Thursday, November 5" items={NOTICES} wallpaper={["#232a44", "#0f1220"]} font={ui} />\n          </RealPhone>\n        </Page>\n'],
  ['const f = useCurrentFrame(), g = interpolate(f, [t.clock - 2, t.clock + 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });\n', ''],
  ['<NativeCaptions words={brand(hook.words)} {...cap} y={0.76} />', '<NativeCaptions words={brand(hook.words)} {...cap} y={0.17} />'],
  // ending: she answers the message from the hook
  ['<Sequence from={t.hard}><Shot src={stills.smile} at="50% 42%" seed={11} base={1.1} snaps={[{ frame: 12, to: 1.24, x: 0.5, y: 0.4 }]} /></Sequence>',
   '<Sequence from={t.hard}>\n          <Page plate={plate} seed={11} snaps={[{ frame: 20, to: 1.12, x: 0.5, y: 0.5 }]}>\n            <RealPhone aspect={PHONE} width={0.56} x={0.5} y={0.6} rotate={4} body={palette.body} glow="rgba(150,160,255,.2)">\n              <MessageThread name="Maya" font={ui} mine="#2f7cf6" messages={[{ from: "them", text: "are we still cleaning before Saturday? my parents land at 5", at: -100 }, { from: "me", text: "already started", at: 18 }]} />\n            </RealPhone>\n          </Page>\n        </Sequence>'],
  ['return <NativeCaptions words={brand(done.words)} {...cap} y={f < t.hard ? 0.3 : 0.8} />;', 'return <NativeCaptions words={brand(done.words)} {...cap} y={f < t.hard ? 0.3 : 0.17} />;'],
  ['    { at: done.startFrame + t.started, sound: "chime", volume: 0.3 },', '    { at: done.startFrame + t.started, sound: "chime", volume: 0.3 },\n    { at: done.startFrame + t.hard + 18, sound: "pop", volume: 0.3 },'],
  // a rougher hand and a rougher picture
  ['<Handheld base={1.03} seed={seed} amount={1.3} snaps={snaps}>', '<Handheld base={1.04} seed={seed} amount={1.9} flicker={0.035} snaps={snaps}>'],
  ['      <SoundCues cues={cues} sounds={sounds} />\n      <Grain blend="overlay" opacity={0.1} />', '      <SoundCues cues={cues} sounds={sounds} />\n      {/* phone-camera grade: lifted blacks, a little warm, less clean */}\n      <AbsoluteFill style={{ background: "rgba(255,236,200,.07)", mixBlendMode: "screen" }} />\n      <AbsoluteFill style={{ backdropFilter: "contrast(.93) saturate(.9) blur(0.4px)" }} />\n      <Grain blend="overlay" opacity={0.2} />'],
]);
console.log("replacements:", n);
