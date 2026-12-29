// one-off (2026-11-18, Adi rejected every library voice: "they talk like AI"): the Jess video becomes text-led.
// No narration: fixed timings sized for reading, music up, and FOCO's steps as the real-UI card
// (copy of "N TINY STEPS BY FOCO" from src/carousel/Diary.tsx) instead of the old drawn first-step card.
const fs = require("fs");

// ---- plan: no voice, a length per scene
const p = JSON.parse(fs.readFileSync("plan.json", "utf8"));
const secs = { hook: 4.5, nap: 5.5, waiting: 6, client: 5.5, tried: 5, turn: 11, result: 5, cta: 5 };
p.voice = "none"; p.captions = "none"; delete p.voiceId; delete p.pace; delete p.gap;
for (const s of p.scenes) { s.narration = ""; s.seconds = secs[s.id]; }
p.scenes[0].notes = p.scenes[0].notes.replace("About 60 s, 9:16, first-person VSL", "About 48 s, 9:16, TEXT-LED first-person story (no narrator: Adi rejected the library voices)");
fs.writeFileSync("plan.json", JSON.stringify(p, null, 2));

// ---- composition
let v = fs.readFileSync("src/Video.tsx", "utf8").replace(/\r\n/g, "\n");
let n = 0;
const cut = (from, to, repl) => { const a = v.indexOf(from), b = v.indexOf(to, a); if (a < 0 || b < 0) { console.log("MISSING block:", from.slice(0, 50)); return; } v = v.slice(0, a) + repl + v.slice(b); n++; };
const rep = (a, b) => { if (v.includes(a)) { v = v.split(a).join(b); n++; } else console.log("MISSING:", a.slice(0, 70)); };

// fixed frames (30 fps), sized so every line can be read
cut("  // every thing that lands on the page lands on the word that names it", "  const at = (s: typeof hook", `  // no narrator: every thing lands at a fixed frame, paced for reading
  const t = {
    h: { cut: 14, sticky: 40, note: 60, any: 26 },
    n: { note: 22, paper: 50, sat: 84, waited: 100 },
    w: { wake: 26, school: 50, next: 78, name: 112 },
    c: { notif: 6, nap: 36, still: 52, mad: 92 },
    tr: { planners: 14, lists: 34, plan: 62, problem: 82, starting: 96 },
    tu: { opened: 12, said: 40, one: 105, tiny: 113, two: 170, open: 196, then: 235, stayed: 239, timer: 268 },
    r: { first: 16, page: 30, she: 70, started: 90 },
    e: { list: 14, help: 40, tryIt: 72, nap: 72 },
  };
  const STEPS = [{ text: "Open the proposal doc", min: 2 }, { text: "Paste the client's notes", min: 3 }, { text: "Write the first paragraph", min: 8 }];
`);
rep("import { Grain, Music, SceneFrame, SoundCues, Voiceover, font, onWord, sceneById } from \"reelkit/kit\";", "import { Grain, Music, SceneFrame, SoundCues, Voiceover, font, sceneById } from \"reelkit/kit\";");
rep("<Music src={urls[manifest.music.key]} volume={0.3} duckTo={0.12} />", "<Music src={urls[manifest.music.key]} volume={0.5} />");

// FOCO's steps: the real-UI card
cut("// FOCO's first-step card (the card Adi approved in the diary carousel)", "// a real FOCO screen on a small phone, taped to the page", `// FOCO's steps as the app shows them (faithful copy of the real breakdown screen, "N TINY STEPS BY FOCO", step 1
// lit: same card as src/carousel/Diary.tsx StepsCard). Rows come in one by one, then step 1 glows.
const StepsCard: React.FC<Pos & { steps: { text: string; min: number }[]; w?: number }> = ({ steps, x, y, rot = -1.5, at = 0, w = 0.84 }) => {
  const { width: W, height: H } = useVideoConfig(), { f, k, on } = usePut(at);
  if (!on) return null;
  const cw = W * w, u = cw / 760, rv = f - at, total = steps.reduce((a, s) => a + s.min, 0);
  const rowIn = (i: number) => Math.min(1, Math.max(0, (rv - 6 - i * 4) / 6));
  const glow = Math.max(0, Math.sin((rv - 30) / 6)) * Math.min(1, Math.max(0, (rv - 30) / 6));
  return (
    <div style={{ position: "absolute", left: W * x, top: H * y, width: cw, transform: \`translate(-50%, -50%) translateY(\${(1 - k) * H * 0.07}px) rotate(\${rot}deg) scale(\${interpolate(k, [0, 1], [0.86, 1])})\`, opacity: Math.min(1, k * 3), padding: \`\${26 * u}px \${24 * u}px \${22 * u}px\`, borderRadius: 28 * u, background: "#0E0B1C", border: \`\${2 * u}px solid rgba(167,139,250,0.35)\`, boxShadow: \`0 \${18 * u}px \${40 * u}px rgba(20,10,30,0.35)\`, fontFamily: head, boxSizing: "border-box" }}>
      <Tape color={C.tapeBlue} w={cw * 0.2} rot={-3} />
      <div style={{ display: "flex", alignItems: "center", fontSize: 22 * u, fontWeight: 800, letterSpacing: 2 * u, color: "#C4B5FD", padding: \`0 \${6 * u}px \${16 * u}px\` }}>
        <span style={{ flex: 1 }}>{steps.length} TINY STEPS BY FOCO</span>
        <span style={{ letterSpacing: 0, color: "#8E88A3", fontWeight: 500 }}>{total} min total</span>
      </div>
      {steps.map((s, i) => (
        <div key={s.text} style={{ opacity: rowIn(i), transform: \`translateX(\${(1 - rowIn(i)) * 40 * u}px)\`, boxShadow: i === 0 && glow ? \`0 0 \${24 * glow * u}px rgba(139,92,246,\${0.9 * glow})\` : undefined, display: "flex", alignItems: "center", gap: 18 * u, padding: \`\${15 * u}px \${18 * u}px\`, marginTop: 10 * u, borderRadius: 16 * u, background: i === 0 ? "rgba(124,58,237,0.22)" : "rgba(255,255,255,0.03)", border: i === 0 ? \`\${2 * u}px solid #8B5CF6\` : \`\${2 * u}px solid rgba(255,255,255,0.06)\` }}>
          <div style={{ width: 40 * u, height: 40 * u, borderRadius: 20 * u, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22 * u, fontWeight: 800, color: "#fff", background: i === 0 ? "#7C3AED" : "transparent", border: i === 0 ? "none" : \`\${2 * u}px solid rgba(255,255,255,0.25)\` }}>{i + 1}</div>
          <div style={{ flex: 1, fontSize: 31 * u, fontWeight: 500, color: i === 0 ? "#fff" : "rgba(255,255,255,0.78)" }}>{s.text}</div>
          <div style={{ fontSize: 26 * u, fontWeight: 500, color: "rgba(255,255,255,0.6)" }}>{s.min} min</div>
        </div>
      ))}
    </div>
  );
};
`);
v = v.replace(/<StepCard step="Open the proposal doc" min=\{2\} x=\{0\.5\} y=\{0\.46\} at=\{t\.tu\.tiny - t\.tu\.one\} pulseAt=\{t\.tu\.two - t\.tu\.one\} icon=\{A\.icon\} \/>/, () => { n++; return '<StepsCard steps={STEPS} x={0.5} y={0.47} at={t.tu.tiny - t.tu.one} />'; });
v = v.replace(/<StepCard step="Open the proposal doc" min=\{2\} x=\{0\.46\} y=\{0\.43\} w=\{0\.74\} rot=\{-2\.5\} at=\{14\} icon=\{A\.icon\} \/>/, () => { n++; return '<StepsCard steps={STEPS} x={0.46} y={0.445} w={0.74} rot={-2.5} at={14} />'; });
// the lines under the card move down a little (the card is taller now)
rep('hiAt={t.tu.two - t.tu.one + 6} y={0.655} size={0.07} />', 'hiAt={t.tu.two - t.tu.one + 6} y={0.675} size={0.07} />');
rep('<Script text="not the whole proposal. just that." x={0.5} y={0.72} size={0.045}', '<Script text="not the whole proposal. just that." x={0.5} y={0.735} size={0.045}');
rep('<Note lines={["one tap and it", "broke it into", "tiny steps"]} x={0.68} y={0.23}', '<Note lines={["one tap and it", "broke it into", "tiny steps"]} x={0.68} y={0.2}');
rep('<Arrow x={0.56} y={0.33} flip rot={35} at={14} />', '<Arrow x={0.56} y={0.29} flip rot={35} at={14} />');
rep('<Note lines={["try it at the", "next nap"]} x={0.7} y={0.585}', '<Note lines={["try it at the", "next nap"]} x={0.7} y={0.625}');
rep('at={[t.e.tryIt, t.e.tryIt + 7]} y={0.7} height={0.06}', 'at={[t.e.tryIt, t.e.tryIt + 7]} y={0.715} height={0.06}');
fs.writeFileSync("src/Video.tsx", v);
console.log("changes:", n, "| StepCard left:", /<StepCard /.test(v), "| onWord left:", /onWord\(/.test(v), "| seconds:", Object.values(secs).reduce((a, b) => a + b, 0));
