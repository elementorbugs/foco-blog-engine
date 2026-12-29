// App review videos (Studio order format "review"): horizontal 16:9 + vertical 9:16 cut, Saner.AI style like BestApps.
// Spec-driven: each review = a narration take (tts/edge-flow.py <dir>) + a ReviewSpec saying what each scene shows.
// The reviewed app's store screenshots are shown flat (never inside a phone). FOCO = its own store creatives + rig.
import React from "react";
import { AbsoluteFill, Img, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import { CAP, HAND } from "../Composition";
import { FocoRig } from "../foco/FocoRig";
import { CTA, GROUND, INK, Note, Shot, TypeCard, clamp, ease } from "../bestapps/SanerPreview";

export const RV_FPS = 30;
const FPS = RV_FPS;
const OR = "#e8590c";
type Word = { w: string; t: number; e: number };
export type Timing = { duration: number; words: Word[]; scenes: { img: string; t: number }[] };
export type Scene =
  | { kind: "type"; lines: string[] }
  | { kind: "shots"; shots: string[]; notes?: { word: string; text: string }[] }
  | { kind: "list"; title: string; items: { word: string; text: string; mark: "plus" | "minus" }[] }
  | { kind: "foco" }
  | { kind: "download"; line: string };
export type ReviewSpec = { audio: string; app: { name: string; icon: string; best: string }; scenes: Record<string, Scene>; hideCaptions?: string[] };

const s2f = (s: number) => Math.round(s * FPS);
export const reviewTotal = (T: Timing) => s2f(T.duration + 1.5);
const norm = (w: string) => w.toLowerCase().replace(/[^a-z0-9'-]/g, "");
const wordFrame = (T: Timing, id: string, word: string) => {
  const t0 = T.scenes.find((s) => s.img === id)!.t;
  const hit = T.words.find((x) => x.t >= t0 - 0.01 && norm(x.w) === word);
  return hit ? s2f(hit.t - t0) : 8;
};

const Captions: React.FC<{ T: Timing; hide: string[]; vertical: boolean }> = ({ T, hide, vertical }) => {
  const f = useCurrentFrame(), now = f / FPS;
  let a = -1;
  for (let i = 0; i < T.words.length && T.words[i].t <= now; i++) a = i;
  const scene = [...T.scenes].reverse().find((s) => s.t <= now + 0.001)?.img;
  if (a < 0 || now > T.words[T.words.length - 1].e + 0.5 || (scene && hide.includes(scene))) return null;
  const c0 = Math.floor(a / 3) * 3;
  return (
    <div style={{ position: "absolute", left: vertical ? 60 : 0, right: vertical ? 140 : 0, ...(vertical ? { top: 1250 } : { bottom: 122 }), display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 14 }}>
      {T.words.slice(c0, c0 + 3).map((x, i) => (
        <span key={i} style={{ fontFamily: CAP, fontWeight: 800, fontSize: vertical ? 60 : 50, color: "#fff", WebkitTextStroke: "6px #111", paintOrder: "stroke fill", opacity: c0 + i <= a ? 1 : 0.55 }}>{x.w}</span>
      ))}
    </div>
  );
};

const Head: React.FC<{ app: ReviewSpec["app"]; vertical: boolean }> = ({ app, vertical }) => {
  const f = useCurrentFrame(), k = interpolate(f, [2, 14], [0, 1], { ...clamp, easing: ease });
  return (
    <div style={{ position: "absolute", left: vertical ? 70 : 320, top: vertical ? 270 : 70, display: "flex", alignItems: "center", gap: 22, opacity: k }}>
      <Img src={staticFile(app.icon)} style={{ width: 96, height: 96, borderRadius: 22, boxShadow: "0 8px 20px rgba(0,0,0,0.15)" }} />
      <div>
        <div style={{ fontFamily: CAP, fontWeight: 800, fontSize: 74, color: INK, letterSpacing: -3, lineHeight: 1 }}>{app.name}</div>
        <div style={{ fontFamily: HAND, fontWeight: 700, fontSize: 44, color: OR }}>best for: {app.best}</div>
      </div>
    </div>
  );
};

const Shots: React.FC<{ T: Timing; id: string; sc: Extract<Scene, { kind: "shots" }>; app: ReviewSpec["app"]; vertical: boolean }> = ({ T, id, sc, app, vertical }) => {
  const n = sc.shots.length;
  const h = vertical ? (n > 1 ? 760 : 900) : n > 2 ? 600 : 700;
  const gapX = vertical ? 470 : n > 2 ? 340 : 420;
  const x0 = vertical ? (n > 1 ? 80 : 270) : 330;
  return (
    <AbsoluteFill style={{ background: GROUND }}>
      {sc.shots.map((s, i) => (
        <Shot key={s} src={`apps/${s}.png`} h={h} x={x0 + i * gapX} y={vertical ? 420 : 230} at={4 + i * 10} rot={[-2, 2, 1][i % 3]} />
      ))}
      {!vertical && (sc.notes || []).map((nt, i) => (
        <Note key={nt.text} at={wordFrame(T, id, nt.word)} text={nt.text} tx={n > 2 ? 1380 : 1250} ty={260 + i * 300} to={[n > 2 ? 1260 : 1150, 380 + i * 260]} bend={i % 2 ? 30 : -30} size={56} />
      ))}
      <Head app={app} vertical={vertical} />
    </AbsoluteFill>
  );
};

const ListCard: React.FC<{ T: Timing; id: string; sc: Extract<Scene, { kind: "list" }>; vertical: boolean }> = ({ T, id, sc, vertical }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: GROUND }}>
      <div style={{ position: "absolute", left: vertical ? 70 : 300, top: vertical ? 300 : 120, fontFamily: CAP, fontWeight: 800, fontSize: vertical ? 70 : 84, color: INK, letterSpacing: -3 }}>{sc.title}</div>
      {sc.items.map((it, i) => {
        const at = wordFrame(T, id, it.word);
        const k = interpolate(f, [at, at + 10], [0, 1], { ...clamp, easing: ease });
        return (
          <div key={it.text} style={{ position: "absolute", left: vertical ? 80 : 320, right: vertical ? 140 : 200, top: (vertical ? 460 : 300) + i * (vertical ? 190 : 150), display: "flex", gap: 24, alignItems: "baseline", opacity: k, clipPath: `inset(0 ${(1 - k) * 100}% 0 0)` }}>
            <span style={{ fontFamily: HAND, fontWeight: 700, fontSize: vertical ? 74 : 70, color: it.mark === "plus" ? "#1f8a4c" : "#b42318" }}>{it.mark === "plus" ? "✓" : "✗"}</span>
            <span style={{ fontFamily: HAND, fontWeight: 700, fontSize: vertical ? 60 : 64, color: INK, lineHeight: 1.05 }}>{it.text}</span>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

const Foco: React.FC<{ vertical: boolean }> = ({ vertical }) => (
  <AbsoluteFill style={{ background: GROUND }}>
    {vertical ? (
      <Shot src="apps/foconew-6.png" h={900} x={190} y={360} at={2} rot={-1} />
    ) : (
      <>
        <Shot src="apps/foconew-1.png" h={720} x={260} y={120} at={2} rot={-2} />
        <Shot src="apps/foconew-6.png" h={720} x={700} y={120} at={40} rot={1} />
        <Shot src="apps/foconew-7.png" h={720} x={1140} y={120} at={90} rot={2} />
      </>
    )}
    <FocoRig state="focus" size={vertical ? 280 : 320} x={vertical ? 860 : 1700} y={vertical ? 1300 : 930} delay={10} motion={{ breathe: true }} />
    <div style={{ position: "absolute", left: vertical ? 70 : 90, top: vertical ? 250 : 40, fontFamily: HAND, fontWeight: 700, fontSize: 60, color: OR }}>can't start at all? → FOCO</div>
  </AbsoluteFill>
);

const Download: React.FC<{ line: string; vertical: boolean }> = ({ line, vertical }) => {
  const f = useCurrentFrame(), k = interpolate(f, [2, 16], [0, 1], { ...clamp, easing: ease });
  return (
    <AbsoluteFill style={{ background: GROUND }}>
      <div style={{ position: "absolute", left: 0, right: vertical ? 80 : 0, top: vertical ? 380 : 120, display: "flex", flexDirection: "column", alignItems: "center", gap: 26, opacity: k }}>
        <Img src={staticFile("apps/foconew-icon.png")} style={{ width: 200, height: 200, borderRadius: 46, boxShadow: "0 16px 40px rgba(0,0,0,0.18)" }} />
        <div style={{ fontFamily: CAP, fontWeight: 800, fontSize: 84, color: INK, letterSpacing: -3 }}>{line}</div>
        <div style={{ fontFamily: CAP, fontWeight: 600, fontSize: 40, color: "#555" }}>The ADHD planner that gets you started</div>
        <div style={{ display: "flex", gap: 26 }}>
          <Img src={staticFile("badges/app-store.png")} style={{ height: 92 }} />
          <Img src={staticFile("badges/google-play.png")} style={{ height: 92 }} />
        </div>
        <div style={{ marginTop: 10, padding: "16px 34px", borderRadius: 999, background: OR, color: "#fff", fontFamily: CAP, fontWeight: 800, fontSize: 40 }}>
          Link in the description <span style={{ display: "inline-block", transform: `translateY(${Math.abs(Math.sin(f / 8)) * 8}px)` }}>↓</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// vertical: a fixed download bar inside the safe zone
const VCta: React.FC = () => (
  <div style={{ position: "absolute", left: 60, right: 140, top: 1410, display: "flex", justifyContent: "center" }}>
    <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "14px 26px", borderRadius: 999, background: OR, fontFamily: CAP, fontWeight: 800, fontSize: 32, color: "#fff", whiteSpace: "nowrap" }}>
      <Img src={staticFile("apps/foconew-icon.png")} style={{ width: 48, height: 48, borderRadius: 11 }} /> Download FOCO: link in the description ↓
    </div>
  </div>
);

export const ReviewVideo: React.FC<{ T: Timing; spec: ReviewSpec; vertical?: boolean }> = ({ T, spec, vertical = false }) => (
  <AbsoluteFill style={{ background: "#000" }}>
    {T.scenes.map((s, i) => {
      const from = s2f(s.t), to = i < T.scenes.length - 1 ? s2f(T.scenes[i + 1].t) : reviewTotal(T);
      const sc = spec.scenes[s.img];
      if (!sc) return null;
      return (
        <Sequence key={s.img} from={from} durationInFrames={to - from}>
          {sc.kind === "type" ? <TypeCard lines={sc.lines} />
            : sc.kind === "shots" ? <Shots T={T} id={s.img} sc={sc} app={spec.app} vertical={vertical} />
            : sc.kind === "list" ? <ListCard T={T} id={s.img} sc={sc} vertical={vertical} />
            : sc.kind === "foco" ? <Foco vertical={vertical} />
            : <Download line={sc.line} vertical={vertical} />}
        </Sequence>
      );
    })}
    <Captions T={T} hide={spec.hideCaptions || []} vertical={vertical} />
    {vertical ? <VCta /> : <CTA />}
    <Audio src={staticFile(spec.audio)} />
    <Audio src={staticFile("factory/musiclib/lobby_time.mp3")} volume={0.06} loop />
  </AbsoluteFill>
);
