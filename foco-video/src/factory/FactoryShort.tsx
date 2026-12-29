// Shorts factory template (9:16). One component, 3 formats, everything from props (factory/plan.js writes them).
// Pattern from Adi's references (viral-lab/playbook.md "ADHD app-list shorts"): real relatable footage, hook as a
// question in the first second, app icon + name + 1-4 word job, "links in the description" end card, minimal type.
// Safe zone: all text between 14% and 75% of the height, nothing in the right 140px.
import React from "react";
import { AbsoluteFill, Easing, Img, Sequence, interpolate, staticFile, useCurrentFrame, CalculateMetadataFunction, continueRender, delayRender } from "remotion";
import { Audio, Video } from "@remotion/media";
import { CAP } from "../Composition";

export type FItem = { name: string; job: string; icon: string };
// music: a file under public/, or "none" for a silent video (Adi can pick silent per video)
export type FProps = { format: "applist" | "ranking" | "aesthetic"; hook: string; items: FItem[]; broll: string; end?: string; music?: string; seed?: number };

const FPS = 30;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.out(Easing.cubic);
const HOOK = 66; // frames the hook stays alone
const timing = (p: FProps) => {
  if (p.format === "applist") return { list: HOOK, per: 8, hold: 105, end: 54 };
  if (p.format === "ranking") return { list: HOOK, per: 66, hold: 60, end: 54 };
  return { list: HOOK, per: 78, hold: 30, end: 54 }; // aesthetic: one app at a time
};
export const factoryDuration = (p: FProps) => {
  const t = timing(p);
  return t.list + t.per * p.items.length + t.hold + t.end;
};
export const calcFactory: CalculateMetadataFunction<FProps> = ({ props }) => ({ durationInFrames: factoryDuration(props), fps: FPS, width: 1080, height: 1920 });

const SERIF = "Literata";
const fh = delayRender("factory fonts");
Promise.all([
  new FontFace(SERIF, `url(${staticFile("fonts/Literata-400.woff2")})`, { weight: "400" }).load(),
  new FontFace(SERIF, `url(${staticFile("fonts/Literata-400i.woff2")})`, { style: "italic", weight: "400" }).load(),
]).then((fs) => { fs.forEach((x) => document.fonts.add(x)); continueRender(fh); }).catch(() => continueRender(fh));
const Broll: React.FC<{ src: string; dim: number; blur?: number }> = ({ src, dim, blur = 0 }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Video src={staticFile(src)} muted loop style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${1.04 + f * 0.0004})`, filter: blur ? `blur(${blur}px)` : undefined }} />
      <AbsoluteFill style={{ background: `rgba(0,0,0,${dim})` }} />
    </AbsoluteFill>
  );
};
const shadow = "0 2px 14px rgba(0,0,0,0.55)";
const Hook: React.FC<{ text: string; serif?: boolean }> = ({ text, serif }) => {
  const f = useCurrentFrame();
  const k = interpolate(f, [0, 8], [0, 1], { ...clamp, easing: ease });
  return (
    <div style={{ position: "absolute", left: 70, right: 150, top: 330, textAlign: "center", fontFamily: serif ? SERIF : CAP, fontWeight: serif ? 400 : 800, fontSize: serif ? 78 : 82, lineHeight: 1.1, color: "#fff", textShadow: shadow, opacity: k, transform: `translateY(${(1 - k) * 20}px)` }}>{text}</div>
  );
};
const Pill: React.FC<{ it: FItem; at: number; size?: number; rank?: number; top?: boolean }> = ({ it, at, size = 1, rank, top }) => {
  const f = useCurrentFrame();
  const k = interpolate(f, [at, at + 9], [0, 1], { ...clamp, easing: ease });
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 22 * size, padding: `${12 * size}px ${30 * size}px ${12 * size}px ${12 * size}px`, borderRadius: 999, background: top ? "rgba(232,89,12,0.92)" : "rgba(20,20,22,0.62)", border: top ? "3px solid #fff" : "none", backdropFilter: "blur(10px)", opacity: k, transform: `translateX(${(1 - k) * 40}px)` }}>
      {rank !== undefined && <div style={{ fontFamily: CAP, fontWeight: 800, fontSize: 44 * size, color: "#fff", width: 56 * size, textAlign: "center" }}>{rank}.</div>}
      <Img src={staticFile(it.icon)} style={{ width: 84 * size, height: 84 * size, borderRadius: 20 * size }} />
      <div>
        <div style={{ fontFamily: CAP, fontWeight: 800, fontSize: 38 * size, color: "#fff", lineHeight: 1.05 }}>{it.name}</div>
        <div style={{ fontFamily: CAP, fontWeight: top ? 700 : 500, fontSize: 28 * size, color: top ? "#fff" : "#d6d6d6" }}>{it.job}</div>
      </div>
    </div>
  );
};
const EndCard: React.FC<{ text: string; serif?: boolean }> = ({ text, serif }) => {
  const f = useCurrentFrame();
  const k = interpolate(f, [0, 8], [0, 1], { ...clamp, easing: ease });
  return (
    <div style={{ position: "absolute", left: 70, right: 150, top: 760, textAlign: "center", fontFamily: serif ? SERIF : CAP, fontWeight: serif ? 400 : 800, fontSize: 80, lineHeight: 1.1, color: "#fff", textShadow: shadow, opacity: k }}>
      {text}<div style={{ fontSize: 90, transform: `translateY(${Math.abs(Math.sin(f / 8)) * 14}px)` }}>↓</div>
    </div>
  );
};

const AppList: React.FC<FProps> = (p) => {
  const t = timing(p);
  const endAt = t.list + t.per * p.items.length + t.hold;
  const f = useCurrentFrame();
  return (
    <>
      <Broll src={p.broll} dim={f < t.list ? 0.18 : f < endAt ? 0.42 : 0.5} />
      {f < t.list && <Hook text={p.hook} />}
      {f >= t.list && f < endAt && (
        <>
          <div style={{ position: "absolute", left: 70, right: 150, top: 290, textAlign: "center", fontFamily: CAP, fontWeight: 800, fontSize: 60, color: "#fff", textShadow: shadow }}>{`${p.items.length} apps for ADHD`}</div>
          <div style={{ position: "absolute", left: 90, top: 420, display: "flex", flexDirection: "column", gap: 22, alignItems: "flex-start" }}>
            {p.items.map((it, i) => <Pill key={it.name} it={it} at={t.list + i * t.per} top={i === 0} size={i === 0 ? 1.15 : 1} />)}
          </div>
        </>
      )}
      <Sequence from={endAt}><EndCard text={p.end ?? "Links in the description"} /></Sequence>
    </>
  );
};

const Ranking: React.FC<FProps> = (p) => {
  const t = timing(p);
  const endAt = t.list + t.per * p.items.length + t.hold;
  const f = useCurrentFrame();
  return (
    <>
      <Broll src={p.broll} dim={f < t.list ? 0.18 : 0.38} />
      {f < t.list && <Hook text={p.hook} />}
      {f >= t.list && f < endAt && (
        <>
          <div style={{ position: "absolute", left: 70, right: 150, top: 290, textAlign: "center", fontFamily: CAP, fontWeight: 800, fontSize: 58, color: "#fff", textShadow: shadow }}>{p.hook}</div>
          <div style={{ position: "absolute", left: 80, top: 440, display: "flex", flexDirection: "column", gap: 24, alignItems: "flex-start" }}>
            {p.items.map((it, i) => (
              f >= t.list + i * t.per
                ? <Pill key={it.name} it={it} at={t.list + i * t.per} rank={i + 1} top={i === 0} />
                : <div key={it.name} style={{ fontFamily: CAP, fontWeight: 800, fontSize: 44, color: "#fff", textShadow: shadow, padding: "30px 14px", width: 56, textAlign: "center" }}>{i + 1}.</div>
            ))}
          </div>
        </>
      )}
      <Sequence from={endAt}><EndCard text={p.end ?? "Links in the description"} /></Sequence>
    </>
  );
};

const Aesthetic: React.FC<FProps> = (p) => {
  const t = timing(p);
  const endAt = t.list + t.per * p.items.length + t.hold;
  const f = useCurrentFrame();
  const cur = Math.min(p.items.length - 1, Math.floor((f - t.list) / t.per));
  const local = f - t.list - cur * t.per;
  const k = interpolate(local, [0, 10], [0, 1], { ...clamp, easing: ease });
  const it = p.items[cur];
  return (
    <>
      <Broll src={p.broll} dim={0.35} blur={f >= t.list && f < endAt ? 6 : 0} />
      {f < t.list && <Hook text={p.hook} serif />}
      {f >= t.list && f < endAt && it && (
        <div style={{ position: "absolute", left: 70, right: 150, top: 520, display: "flex", flexDirection: "column", alignItems: "center", gap: 30, opacity: k, transform: `translateY(${(1 - k) * 24}px)` }}>
          <Img src={staticFile(it.icon)} style={{ width: 230, height: 230, borderRadius: 52, boxShadow: "0 18px 50px rgba(0,0,0,0.45)" }} />
          <div style={{ fontFamily: SERIF, fontSize: 92, color: "#fff", textShadow: shadow }}>{it.name}</div>
          <div style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 54, color: "#eee", textShadow: shadow, textAlign: "center" }}>{it.job}</div>
          <div style={{ fontFamily: CAP, fontWeight: 600, fontSize: 30, color: "#ddd", letterSpacing: 4 }}>{cur + 1} / {p.items.length}</div>
        </div>
      )}
      <Sequence from={endAt}><EndCard text={p.end ?? "Links in the description"} serif /></Sequence>
    </>
  );
};

export const FactoryShort: React.FC<FProps> = (p) => (
  <AbsoluteFill style={{ background: "#000" }}>
    {p.format === "applist" ? <AppList {...p} /> : p.format === "ranking" ? <Ranking {...p} /> : <Aesthetic {...p} />}
    {p.music !== "none" && <Audio src={staticFile(p.music ?? "music/dreamscape.mp3")} volume={0.85} />}
  </AbsoluteFill>
);

export const FACTORY_DEFAULT: FProps = {
  format: "applist",
  hook: "ADHD making it impossible to start?",
  items: [
    { name: "FOCO", job: "Start tasks", icon: "factory/icons/foco.png" },
    { name: "Forest", job: "Stay off your phone", icon: "factory/icons/forest.png" },
    { name: "Finch", job: "Tiny daily goals", icon: "factory/icons/finch.png" },
    { name: "Daylio", job: "Log mood fast", icon: "factory/icons/daylio.png" },
    { name: "Medisafe", job: "Med reminders", icon: "factory/icons/medisafe.png" },
  ],
  broll: "factory/broll/stuck-desk-8136000.mp4",
};
