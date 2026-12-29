// UGC app review (Studio format "UGC app review"): a presenter talks to camera about several apps while elements pop
// around them. Modeled on Adi's references (viral-lab/playbook.md "ADHD app-list shorts": raising_littles_daily ranking
// slots that fill, Wendy's icons popping beside her head, screenshots sliding in, word captions).
// Presenter = any talking clip (Arcads actor, Adi on her phone); timings = word timings of what is said
// (edge-flow for a test voice, whisper on a real presenter clip). FOCO #1 shows its real screens.
import React from "react";
import { AbsoluteFill, Easing, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import { Audio, Video } from "@remotion/media";
import { CAP } from "../Composition";

export const UGC_FPS = 30;
const FPS = UGC_FPS, OR = "#e8590c";
type Word = { w: string; t: number; e: number };
export type UgcTiming = { duration: number; words: Word[]; scenes: { img: string; t: number }[] };
export type UgcApp = { key: string; name: string; job: string; icon: string; cue: string; shots?: string[]; focoClip?: string };
export type UgcSpec = { presenter: string; presenterLoop?: boolean; voice?: string; title: string; apps: UgcApp[]; music?: string };

const s2f = (s: number) => Math.round(s * FPS);
export const ugcTotal = (T: UgcTiming) => s2f(T.duration + 3.2);
const norm = (w: string) => w.toLowerCase().replace(/[^a-z0-9]/g, "");
const cueFrame = (T: UgcTiming, word: string, after = 0) => {
  const hit = T.words.find((x) => x.t >= after && norm(x.w) === norm(word));
  return hit ? s2f(hit.t) : 0;
};
const pop = (f: number, at: number, damping = 13) => spring({ frame: f - at, fps: FPS, config: { damping } });

// top title: white rounded box, black text (raising_littles_daily look)
const Title: React.FC<{ text: string }> = ({ text }) => {
  const f = useCurrentFrame(), k = pop(f, 4);
  return (
    <div style={{ position: "absolute", left: 70, right: 150, top: 270, display: "flex", justifyContent: "center", transform: `scale(${0.8 + 0.2 * k})`, opacity: Math.min(1, k * 1.5) }}>
      <div style={{ background: "#fff", color: "#111", fontFamily: CAP, fontWeight: 800, fontSize: 50, lineHeight: 1.1, padding: "14px 26px", borderRadius: 18, textAlign: "center", boxShadow: "0 8px 24px rgba(0,0,0,0.25)" }}>{text}</div>
    </div>
  );
};

// ranking rail on the left: empty numbers that fill with the app icon when it's named
const Rail: React.FC<{ T: UgcTiming; apps: UgcApp[] }> = ({ T, apps }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: "absolute", left: 50, top: 430, display: "flex", flexDirection: "column", gap: 18 }}>
      {apps.map((a, i) => {
        const at = cueFrame(T, a.cue) + 45, k = f >= at ? pop(f, at, 14) : 0;
        return (
          <div key={a.key} style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{ width: 54, height: 54, borderRadius: 14, background: i === 0 ? OR : "rgba(0,0,0,0.55)", color: "#fff", fontFamily: CAP, fontWeight: 800, fontSize: 30, display: "flex", alignItems: "center", justifyContent: "center", border: "2px solid rgba(255,255,255,0.8)" }}>{i + 1}</div>
            <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "6px 14px 6px 6px", borderRadius: 16, background: "rgba(255,255,255,0.94)", transform: `scale(${k})`, transformOrigin: "left center", opacity: k }}>
              <Img src={staticFile(a.icon)} style={{ width: 52, height: 52, borderRadius: 12 }} />
              <span style={{ fontFamily: CAP, fontWeight: 800, fontSize: 28, color: "#111" }}>{a.name}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
};

// the big card that pops next to the presenter's head when an app is named, then flies into the rail
const BigCard: React.FC<{ a: UgcApp; rank: number }> = ({ a, rank }) => {
  const f = useCurrentFrame();
  const k = pop(f, 0, 11);
  const out = interpolate(f, [36, 48], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.in(Easing.cubic) });
  if (f > 48) return null;
  return (
    <div style={{ position: "absolute", left: 470, top: 520, width: 460, display: "flex", flexDirection: "column", alignItems: "center", gap: 14, padding: 26, borderRadius: 30, background: "rgba(255,255,255,0.96)", boxShadow: "0 20px 50px rgba(0,0,0,0.35)", transform: `translate(${-out * 380}px, ${out * 40}px) scale(${(0.6 + 0.4 * k) * (1 - out * 0.7)}) rotate(${(1 - k) * 8}deg)`, opacity: 1 - out * 0.6 }}>
      <div style={{ alignSelf: "flex-start", fontFamily: CAP, fontWeight: 800, fontSize: 30, color: rank === 1 ? OR : "#666" }}>#{rank}</div>
      <Img src={staticFile(a.icon)} style={{ width: 170, height: 170, borderRadius: 38 }} />
      <div style={{ fontFamily: CAP, fontWeight: 800, fontSize: 52, color: "#111" }}>{a.name}</div>
      <div style={{ fontFamily: CAP, fontWeight: 600, fontSize: 32, color: "#444", textAlign: "center" }}>{a.job}</div>
    </div>
  );
};

// the app's screen slides in from the right while the presenter explains it
const ShotIn: React.FC<{ src: string; dur: number; video?: boolean }> = ({ src, dur, video }) => {
  const f = useCurrentFrame();
  const k = pop(f, 0, 14), out = interpolate(f, [dur - 10, dur], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const h = 820;
  return (
    <div style={{ position: "absolute", right: 150, top: 470, height: h, aspectRatio: video ? "768/1496" : "1000/2167", borderRadius: 34, overflow: "hidden", boxShadow: "0 24px 60px rgba(0,0,0,0.45)", border: "4px solid #fff", transform: `translateX(${(1 - k) * 600 + out * 600}px) rotate(${3 - 3 * k}deg)` }}>
      {video ? <Video src={staticFile(src)} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : <Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />}
    </div>
  );
};

// captions: 2-3 words, the spoken one in an orange pill
const Captions: React.FC<{ T: UgcTiming }> = ({ T }) => {
  const f = useCurrentFrame(), now = f / FPS;
  let a = -1;
  for (let i = 0; i < T.words.length && T.words[i].t <= now; i++) a = i;
  if (a < 0 || now > T.words[T.words.length - 1].e + 0.4) return null;
  const c0 = Math.floor(a / 3) * 3;
  return (
    <div style={{ position: "absolute", left: 60, right: 140, top: 1330, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 12 }}>
      {T.words.slice(c0, c0 + 3).map((x, i) => (
        <span key={i} style={{ fontFamily: CAP, fontWeight: 900, fontSize: 64, textTransform: "uppercase", color: "#fff", padding: c0 + i === a ? "0 16px" : 0, borderRadius: 14, background: c0 + i === a ? OR : "transparent", WebkitTextStroke: c0 + i === a ? 0 : "8px #111", paintOrder: "stroke fill" }}>{x.w}</span>
      ))}
    </div>
  );
};

// last 3 s: FOCO download card over the dimmed presenter
const EndCard: React.FC = () => {
  const f = useCurrentFrame(), k = pop(f, 0, 14);
  return (
    <AbsoluteFill style={{ background: `rgba(10,6,16,${0.6 * Math.min(1, k)})`, alignItems: "center", paddingTop: 420, paddingRight: 80 }}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 24, transform: `scale(${0.85 + 0.15 * k})`, opacity: Math.min(1, k * 1.4) }}>
        <Img src={staticFile("apps/foconew-icon.png")} style={{ width: 240, height: 240, borderRadius: 54, boxShadow: "0 0 60px rgba(124,58,237,0.7)" }} />
        <div style={{ fontFamily: CAP, fontWeight: 800, fontSize: 100, color: "#fff" }}>FOCO</div>
        <div style={{ fontFamily: CAP, fontWeight: 600, fontSize: 44, color: "#eee", textAlign: "center", width: 760 }}>The ADHD planner that gets you started</div>
        <div style={{ display: "flex", gap: 22 }}>
          <Img src={staticFile("badges/app-store.png")} style={{ height: 96 }} />
          <Img src={staticFile("badges/google-play.png")} style={{ height: 96 }} />
        </div>
        <div style={{ padding: "18px 36px", borderRadius: 999, background: OR, color: "#fff", fontFamily: CAP, fontWeight: 800, fontSize: 44 }}>Link in the description ↓</div>
      </div>
    </AbsoluteFill>
  );
};

export const UgcReview: React.FC<{ T: UgcTiming; spec: UgcSpec }> = ({ T, spec }) => {
  const f = useCurrentFrame();
  const endAt = s2f(T.duration + 0.2);
  // gentle punch-in on each app cue (handheld-edit feel)
  const cues = spec.apps.map((a) => cueFrame(T, a.cue));
  const last = [...cues].reverse().find((c) => c <= f) ?? -999;
  const zoom = 1 + 0.06 * Math.exp(-(f - last) / 18) * (f >= last ? 1 : 0);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ transform: `scale(${zoom})` }}>
        <Video src={staticFile(spec.presenter)} muted={!!spec.voice} loop={spec.presenterLoop} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </AbsoluteFill>
      <Title text={spec.title} />
      <Rail T={T} apps={spec.apps} />
      {spec.apps.map((a, i) => {
        const at = cueFrame(T, a.cue);
        const next = i < spec.apps.length - 1 ? cueFrame(T, spec.apps[i + 1].cue) : endAt;
        const shotLen = Math.max(60, next - at - 60);
        return (
          <React.Fragment key={a.key}>
            <Sequence from={at} durationInFrames={50}><BigCard a={a} rank={i + 1} /></Sequence>
            {(a.focoClip || a.shots?.[0]) && (
              <Sequence from={at + 50} durationInFrames={shotLen}><ShotIn src={a.focoClip || `apps/${a.shots![0]}.png`} video={!!a.focoClip} dur={shotLen} /></Sequence>
            )}
          </React.Fragment>
        );
      })}
      {f < endAt && <Captions T={T} />}
      <Sequence from={endAt}><EndCard /></Sequence>
      {spec.voice && <Audio src={staticFile(spec.voice)} />}
      {spec.music && <Audio src={staticFile(spec.music)} volume={0.07} loop />}
    </AbsoluteFill>
  );
};
