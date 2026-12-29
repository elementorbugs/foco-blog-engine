// one-off (2026-11-17): product shots move from the abstract page close-up to the real desk plate
// (Adi's notebook + pencil case). Phone at real scale on the left, the three steps written as a list on the right page.
const fs = require("fs");
let v = fs.readFileSync("src/Video.tsx", "utf8");
let n = 0;
const rep = (a, b) => { if (v.includes(a)) { v = v.split(a).join(b); n++; } else console.log("MISSING:", a.slice(0, 70)); };

rep('urls["assets/user/a-946f46b4-plate-page2.png"]', 'urls["assets/user/a-6f8cbf55-plate-desk.png"]');
rep('<Handheld base={1.04} seed={seed} amount={1.2} snaps={snaps}>', '<Handheld base={1.03} seed={seed} amount={1.3} snaps={snaps}>');
rep('const phone = { aspect: PHONE, width: 0.5, y: 0.47, body: palette.body };', 'const phone = { aspect: PHONE, width: 0.42, x: 0.3, y: 0.715, body: palette.body };');
rep('const note = { ink: palette.ink, marker: palette.hero, font: marker, y: 0.095, size: 0.072 };',
  '// the steps are written as a list on the notebook page, under the real "My ADHD notes" title\n  const note = { ink: palette.ink, marker: palette.hero, font: marker, x: 0.74, size: 0.044, rotate: -1.5 };\n  const LINES = [{ text: "1) say it", y: 0.53 }, { text: "2) make it tiny", y: 0.6 }, { text: "3) stay with it", y: 0.67 }];\n  const written = (k: number) => LINES.slice(0, k).map((l) => <HandNote key={l.text} {...note} text={l.text} y={l.y} at={-200} />);\n  const zoom = (frame: number) => [{ frame, to: 1.06, x: 0.55, y: 0.62 }];');

// tell
rep('<Page plate={plate} seed={7} snaps={[{ frame: t.lands, to: 1.08, x: 0.5, y: 0.12 }]}>', '<Page plate={plate} seed={7} snaps={zoom(t.lands)}>');
rep('<HandNote {...note} n={1} text="say it" at={t.say} x={0.38} arrow="down-right" />', '<HandNote {...note} text={LINES[0].text} y={LINES[0].y} at={t.say} />');
// split
rep('<Page plate={plate} seed={8} snaps={[{ frame: t.pick, to: 1.08, x: 0.5, y: 0.12 }]}>', '<Page plate={plate} seed={8} snaps={zoom(t.pick)}>');
rep('<HandNote {...note} n={2} text="it makes it tiny" at={t.tiny} x={0.5} underline rotate={2} />', '{written(1)}\n          <HandNote {...note} text={LINES[1].text} y={LINES[1].y} at={t.tiny} />');
// focus
rep('<Page plate={plate} seed={9} snaps={[{ frame: t.timer, to: 1.08, x: 0.5, y: 0.12 }]}>', '<Page plate={plate} seed={9} snaps={zoom(t.timer)}>');
rep('<HandNote {...note} n={3} text="it stays with you" at={t.stays} x={0.5} underline />', '{written(2)}\n          <HandNote {...note} text={LINES[2].text} y={LINES[2].y} at={t.stays} />');
// done
rep('<Page plate={plate} seed={10} snaps={[{ frame: t.started, to: 1.08, x: 0.5, y: 0.12 }]}>', '<Page plate={plate} seed={10} snaps={zoom(t.started)}>');
rep('<Burst origin={{ x: 0.5, y: 0.47 }}', '<Burst origin={{ x: 0.3, y: 0.715 }}');
rep('<HandNote text="started!" at={t.started} x={0.5} y={0.095} size={0.1} ink={palette.win} marker={palette.win} font={marker} underline rotate={-4} />', '{written(3)}\n            <HandNote text="started!" at={t.started} x={0.72} y={0.765} size={0.075} ink={palette.win} marker={palette.win} font={marker} underline rotate={-4} />');
// phone angles on the desk
rep('{...phone} rate={1.2} rotate={-4} drop />', '{...phone} rate={1.2} rotate={-7} drop />');
rep('{...phone} rate={2.1} rotate={3} />', '{...phone} rate={2.1} rotate={-5} />');
rep('{...phone} startFrom={108} rate={1.7} rotate={-2} />', '{...phone} startFrom={108} rate={1.7} rotate={-8} />');
rep('<RealPhone src={urls[done.userAssetKeys[0]]} {...phone} rotate={2} />', '<RealPhone src={urls[done.userAssetKeys[0]]} {...phone} rotate={-6} />');
// captions sit above the notebook, over the desk
for (const s of ["tell", "split", "focus"]) rep(`<NativeCaptions words={brand(${s}.words)} {...cap} y={0.87} />`, `<NativeCaptions words={brand(${s}.words)} {...cap} y={0.3} />`);
rep('<NativeCaptions words={brand(done.words)} {...cap} y={0.87} />', '<DoneCaptions />');
rep('  const cap = { font: heavy, color: palette.white, active: palette.accent };', '  const cap = { font: heavy, color: palette.white, active: palette.accent };\n  const DoneCaptions: React.FC = () => { const f = useCurrentFrame(); return <NativeCaptions words={brand(done.words)} {...cap} y={f < t.hard ? 0.3 : 0.8} />; };');
// end card on the right page
rep('left: width / 2, top: height * 0.25, width: size, height: size,', 'left: width * 0.6, top: height * 0.565, width: size, height: size,');
rep('config: { damping: 11, stiffness: 140 } }), size = width * 0.3;', 'config: { damping: 11, stiffness: 140 } }), size = width * 0.2;');
rep('<HandNote text="Can\'t start?" at={6} x={0.5} y={0.4} size={0.075}', '<HandNote text="Can\'t start?" at={6} x={0.6} y={0.675} size={0.055}');
rep('<HandNote text="Start with FOCO." at={lineAt} x={0.5} y={0.49} size={0.105}', '<HandNote text="Start with FOCO." at={lineAt} x={0.6} y={0.745} size={0.068}');
rep('<StoreBadges badges={[{ src: badges[0], aspect: 119.664 / 40 }, { src: badges[1], aspect: 564 / 168 }]} at={badgesAt} y={0.62} height={0.07} spark={palette.hero} />',
  '<div style={{ position: "absolute", inset: 0, transform: `translateX(${width * 0.09}px)` }}><StoreBadges badges={[{ src: badges[0], aspect: 119.664 / 40 }, { src: badges[1], aspect: 564 / 168 }]} at={badgesAt} y={0.845} height={0.046} spark={palette.hero} /></div>');

fs.writeFileSync("src/Video.tsx", v);
console.log("replacements:", n, "| non-ascii:", (v.match(/[^\x00-\x7F]/g) || []).length);
