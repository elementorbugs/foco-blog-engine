// one-off (2026-11-17): FOCO's screens were too small to read on the real desk, and the end card too small.
// Each step now pushes in on the phone (like filming it up close) and pulls back to write the line; the end card
// is the notebook page filmed up close with the big icon, lines and badges.
const fs = require("fs");
let v = fs.readFileSync("src/Video.tsx", "utf8");
let n = 0;
const rep = (a, b) => { if (v.includes(a)) { v = v.split(a).join(b); n++; } else console.log("MISSING:", a.slice(0, 80)); };

rep('import { Handheld } from "./Handheld";', 'import { Handheld, snapTo } from "./Handheld";');
// word times for the pushes
rep('say: onWord(tell, "say"), lands: onWord(tell, "puts"),', 'say: onWord(tell, "say"), out1: onWord(tell, "foco"), lands: onWord(tell, "puts"),');
rep('tap: onWord(split, "tap"), tiny: onWord(split, "tiny"), pick: onWord(split, "pick"),', 'tap: onWord(split, "tap"), tiny: onWord(split, "tiny"), pick: onWord(split, "pick"), out2: onWord(split, "load"),');
rep('stays: onWord(focus, "stays"), timer: onWord(focus, "timer"),', 'in3: onWord(focus, "pick"), stays: onWord(focus, "stays"), timer: onWord(focus, "timer"), out3: onWord(focus, "one", { nth: 2 }),');
// the push: phone centre (0.25, 0.705) comes to the middle of the frame at 1.6x
rep('  const zoom = (frame: number) => [{ frame, to: 1.06, x: 0.55, y: 0.62 }];', '  const close = snapTo({ x: 0.25, y: 0.705 }, 1.6, { x: 0.5, y: 0.57 });\n  const push = (inAt: number, outAt?: number) => [{ frame: inAt, to: 1.6, ...close }, ...(outAt === undefined ? [] : [{ frame: outAt, to: 1, ...close }])];');
rep('<Page plate={plate} seed={7} snaps={zoom(t.lands)}>', '<Page plate={plate} seed={7} snaps={push(t.say - 6, t.out1)}>');
rep('<HandNote {...note} text={LINES[0].text} y={LINES[0].y} at={t.say} />', '<HandNote {...note} text={LINES[0].text} y={LINES[0].y} at={t.out1 + 6} />');
rep('<Page plate={plate} seed={8} snaps={zoom(t.pick)}>', '<Page plate={plate} seed={8} snaps={push(t.tap - 4, t.out2 + 4)}>');
rep('<HandNote {...note} text={LINES[1].text} y={LINES[1].y} at={t.tiny} />', '<HandNote {...note} text={LINES[1].text} y={LINES[1].y} at={t.out2 + 10} />');
rep('<Page plate={plate} seed={9} snaps={zoom(t.timer)}>', '<Page plate={plate} seed={9} snaps={push(t.in3, t.out3)}>');
rep('<HandNote {...note} text={LINES[2].text} y={LINES[2].y} at={t.stays} />', '<HandNote {...note} text={LINES[2].text} y={LINES[2].y} at={t.out3 + 6} />');
rep('<Page plate={plate} seed={10} snaps={zoom(t.started)}>', '<Page plate={plate} seed={10} snaps={push(4)}>');
// captions stay above the phone, also when it is pushed in
for (const s of ["tell", "split", "focus"]) rep(`<NativeCaptions words={brand(${s}.words)} {...cap} y={0.3} />`, `<NativeCaptions words={brand(${s}.words)} {...cap} y={0.12} />`);
rep('y={f < t.hard ? 0.3 : 0.17} />;', 'y={f < t.hard ? 0.12 : 0.17} />;');
// "lazy" reads at a glance
rep('<HandNote text="lazy" at={t.focusP} x={0.5} y={0.15} size={0.085}', '<HandNote text="lazy" at={t.focusP} x={0.5} y={0.14} size={0.15}');
rep('<HandNote text="stuck at the start" at={t.startP} x={0.5} y={0.235} size={0.092}', '<HandNote text="stuck at the start" at={t.startP} x={0.5} y={0.25} size={0.095}');
// end card: the page up close, big again
rep('        <Page plate={plate} seed={12}>\n          <EndCard', '        <Page plate={plate} seed={12} snaps={[{ frame: 0, to: 1.75, ...snapTo({ x: 0.62, y: 0.72 }, 1.75) }]}>\n        </Page>\n        <Page plate="" seed={13}>\n          <EndCard');
rep('left: width * 0.6, top: height * 0.565, width: size, height: size,', 'left: width / 2, top: height * 0.27, width: size, height: size,');
rep('config: { damping: 11, stiffness: 140 } }), size = width * 0.2;', 'config: { damping: 11, stiffness: 140 } }), size = width * 0.3;');
rep('<HandNote text="Can\'t start?" at={6} x={0.6} y={0.675} size={0.055}', '<HandNote text="Can\'t start?" at={6} x={0.5} y={0.42} size={0.075}');
rep('<HandNote text="Start with FOCO." at={lineAt} x={0.6} y={0.745} size={0.068}', '<HandNote text="Start with FOCO." at={lineAt} x={0.5} y={0.51} size={0.105}');
rep('<div style={{ position: "absolute", inset: 0, transform: `translateX(${width * 0.09}px)` }}><StoreBadges badges={[{ src: badges[0], aspect: 119.664 / 40 }, { src: badges[1], aspect: 564 / 168 }]} at={badgesAt} y={0.845} height={0.046} spark={palette.hero} /></div>',
  '<StoreBadges badges={[{ src: badges[0], aspect: 119.664 / 40 }, { src: badges[1], aspect: 564 / 168 }]} at={badgesAt} y={0.645} height={0.07} spark={palette.hero} />');
// a Page with no plate is just the hand-held layer (for things lying on the page shot above)
rep('      <Img src={plate} style={{ width: "100%", height: "100%", objectFit: "cover" }} />\n      {children}', '      {plate ? <Img src={plate} style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : null}\n      {children}');
rep('  <AbsoluteFill style={{ background: palette.bg }}>\n    <Handheld base={1.04} seed={seed} amount={1.9} flicker={0.035} snaps={snaps}>', '  <AbsoluteFill style={{ background: plate ? palette.bg : "transparent" }}>\n    <Handheld base={plate ? 1.04 : 1} seed={seed} amount={plate ? 1.9 : 0.6} flicker={plate ? 0.035 : 0} snaps={snaps}>');
fs.writeFileSync("src/Video.tsx", v);
console.log("replacements:", n, "| non-ascii:", (v.match(/[^\x00-\x7F]/g) || []).length);
