// "Best Calendar Apps for ADHD (2026): 6 Tested" (16:9 YouTube). Ranking format from UnstuckRank, #1 first.
// Voice: ONE continuous take, tts/edge-flow.py calrank -> public/calrank-flow.wav + flow-timing.json (word timings).
// Every picture cue comes from those word timings. FOCO host = the official rig (FocoRig), bottom-right.
// FOCO visuals = real app screen recordings (public/calrank/*.mp4, copied from foco-demo/assets/user + demo-clips).
// Facts: planners/COMPARISON.md. No prices anywhere.
import React from "react";
import { AbsoluteFill, Easing, Img, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio, Video } from "@remotion/media";
import { BODY, BODY_STACK, C, CAP, HEAD } from "../Composition";
import { BigNum, Hypno, ShotCard, Sfx, jit, pop, popStyle, ramp } from "../unstuck/UnstuckRank";
import { FocoRig, FocoMotion, FocoState } from "../foco/FocoRig";
import TIMING from "./flow-timing.json";

export const CR_FPS = 30;
const FPS = CR_FPS;
type Word = { w: string; t: number; e: number };
const T = TIMING as { duration: number; words: Word[]; scenes: { img: string; t: number }[] };
const s2f = (s: number) => Math.round(s * FPS);
export const CR_TOTAL = s2f(T.duration + 1.2);
const at = (id: string) => s2f(T.scenes.find((s) => s.img === id)!.t);
// first word matching `w` at or after scene `from` -> its start frame
const wordAt = (from: string, w: string) => {
  const t0 = T.scenes.find((s) => s.img === from)!.t;
  const hit = T.words.find((x) => x.t >= t0 && x.w.toLowerCase().replace(/[^a-z']/g, "") === w);
  return s2f(hit ? hit.t : t0);
};

type AppId = "tiimo" | "structured" | "sunsama" | "motion" | "todoist";
const APPS: Record<AppId, { name: string; rank: number; color: string; ratio: number; shot: number; best: string; feats: string[]; watch: string }> = {
  tiimo: { name: "Tiimo", rank: 2, color: "#C4B5FD", ratio: 1000 / 2173, shot: 3, best: "Visual thinkers", feats: ["Colorful visual timeline", "AI turns a brain dump into steps", "Syncs with Apple Calendar"], watch: "Whole day view can feel like a lot" },
  structured: { name: "Structured", rank: 3, color: "#FB7185", ratio: 1000 / 2171, shot: 2, best: "Timeline thinkers", feats: ["Your day as one line", "AI plans + replans your day", "Brings in your other calendars"], watch: "AI subtasks: newer iPhones only" },
  sunsama: { name: "Sunsama", rank: 4, color: "#60A5FA", ratio: 1000 / 1778, shot: 4, best: "Planning work at a desk", feats: ["Calm daily planning ritual", "Google + Outlook calendars"], watch: "Desktop first, easy to skip" },
  motion: { name: "Motion", rank: 5, color: "#E879F9", ratio: 1000 / 1778, shot: 6, best: "Packed work calendars", feats: ["AI schedules tasks into open gaps", "Calendar + tasks in one place"], watch: "A lot of system to set up" },
  todoist: { name: "Todoist", rank: 6, color: "#F87171", ratio: 1000 / 2173, shot: 3, best: "Catching everything", feats: ["Calendar view", "Ramble: talk it out, get tasks"], watch: "Doesn't help you start" },
};
const ORDER: AppId[] = ["tiimo", "structured", "sunsama", "motion", "todoist"];
const icon = (id: string) => staticFile(`apps/${id}-icon.png`);

// ---------- captions from the real word timings ----------
const CHUNKS: number[][] = [[]];
T.words.forEach((w, i) => {
  const cur = CHUNKS[CHUNKS.length - 1];
  cur.push(i);
  if ((cur.length === 3 || /[.,?!:]$/.test(w.w)) && i < T.words.length - 1) CHUNKS.push([]);
});
const Captions: React.FC = () => {
  const f = useCurrentFrame();
  const now = f / FPS;
  let active = -1;
  for (let i = 0; i < T.words.length && T.words[i].t <= now; i++) active = i;
  if (active < 0 || now > T.words[T.words.length - 1].e + 0.6) return null;
  const chunk = CHUNKS.find((c) => c.includes(active))!;
  const q = pop(f, s2f(T.words[chunk[0]].t), 14);
  return (
    <div style={{ position: "absolute", left: 120, right: 440, top: 930, display: "flex", justifyContent: "center", gap: 24, transform: `translateY(${(1 - q) * 18}px)`, opacity: Math.min(1, q * 1.6) }}>
      {chunk.map((i) => {
        const on = i === active;
        return (
          <span key={i} style={{ fontFamily: CAP, fontWeight: 900, fontSize: 58, textTransform: "uppercase", letterSpacing: -1, color: on ? C.celebrate : "#fff", WebkitTextStroke: "10px #07030d", paintOrder: "stroke fill", transform: `scale(${on ? 1.06 : 1})`, display: "inline-block" }}>
            {T.words[i].w}
          </span>
        );
      })}
    </div>
  );
};

// ---------- pieces ----------
const Tracker: React.FC<{ rank: number }> = ({ rank }) => (
  <div style={{ position: "absolute", top: 40, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 14 }}>
    {[1, 2, 3, 4, 5, 6].map((n) => {
      const on = n === rank;
      return (
        <div key={n} style={{ width: on ? 64 : 44, height: 44, borderRadius: 999, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: HEAD, fontWeight: 800, fontSize: 22, background: on ? (n === 1 ? C.celebrate : C.primary) : "rgba(255,255,255,0.05)", color: on ? "#fff" : "rgba(214,208,228,0.5)", border: on ? "none" : "2px solid rgba(167,139,250,0.22)" }}>{n}</div>
      );
    })}
  </div>
);

// a real FOCO screen recording in a phone frame; `fit` speeds the clip up so it finishes inside the scene
const Phone: React.FC<{ src: string; h: number; cx: number; cy: number; ratio: number; trim?: number; rate?: number; tilt?: number; start: number }> = ({ src, h, cx, cy, ratio, trim = 0, rate = 1, tilt = 0, start }) => {
  const f = useCurrentFrame();
  const w = h * ratio;
  return (
    <div style={{ position: "absolute", left: cx - w / 2 - 14, top: cy - h / 2 - 14, ...popStyle(f, start, tilt) }}>
      <div style={{ width: w, height: h, padding: 14, borderRadius: 64, background: "#0b0814", border: "3px solid rgba(167,139,250,0.45)", boxShadow: "0 50px 120px rgba(0,0,0,0.65), 0 0 90px rgba(124,58,237,0.35)", boxSizing: "content-box" }}>
        <div style={{ width: w, height: h, borderRadius: 50, overflow: "hidden", background: "#000" }}>
          <Sequence from={start} layout="none">
            <Video src={staticFile(`calrank/${src}.mp4`)} trimBefore={Math.round(trim * FPS)} playbackRate={rate} muted style={{ width: w, height: h, objectFit: "cover" }} />
          </Sequence>
        </div>
      </div>
    </div>
  );
};

const Label: React.FC<{ start: number; kicker: string; title: string; sub?: string; x?: number; y?: number }> = ({ start, kicker, title, sub, x = 1130, y = 300 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: "absolute", left: x, top: y, width: 560, display: "flex", flexDirection: "column", gap: 18, ...popStyle(f, start + 6, 4) }}>
      <div style={{ alignSelf: "flex-start", padding: "8px 20px", borderRadius: 999, background: "rgba(124,58,237,0.25)", border: `2px solid ${C.primary2}66`, fontFamily: BODY, fontWeight: 800, fontSize: 26, letterSpacing: 4, color: C.primary2 }}>{kicker}</div>
      <div style={{ fontFamily: HEAD, fontWeight: 800, fontSize: 70, lineHeight: 1.05, color: "#fff" }}>{title}</div>
      {sub && <div style={{ fontFamily: BODY_STACK, fontWeight: 700, fontSize: 34, color: C.muted, lineHeight: 1.3 }}>{sub}</div>}
    </div>
  );
};

// ---------- HOOK ----------
const CalGrid: React.FC<{ f: number }> = ({ f }) => {
  const days = ["MON", "TUE", "WED", "THU", "FRI"];
  const ev: [number, number, number, string, string][] = [[0, 1, 2, "Email Sam", C.primary], [1, 0, 1, "Gym", "#60A5FA"], [2, 2, 2, "Finish report", C.celebrate], [3, 0, 1, "Call dentist", "#4ADE80"], [3, 3, 1, "Groceries", "#E879F9"], [4, 1, 2, "Clean kitchen", C.primary2]];
  const stuck = f >= wordAt("hook", "how") ? 1 : 0;
  return (
    <div style={{ position: "relative", width: 1100, height: 470, borderRadius: 30, background: "rgba(255,255,255,0.035)", border: "2px solid rgba(167,139,250,0.3)", padding: 24, boxSizing: "border-box", display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 14 }}>
      {days.map((d, i) => (
        <div key={d} style={{ position: "relative" }}>
          <div style={{ fontFamily: BODY, fontWeight: 800, fontSize: 24, color: C.muted, textAlign: "center", marginBottom: 10 }}>{d}</div>
          {ev.filter((e) => e[0] === i).map((e, k) => (
            <div key={k} style={{ position: "absolute", top: 50 + e[1] * 92, left: 0, right: 0, height: e[2] * 88, borderRadius: 14, background: `${e[4]}33`, borderLeft: `6px solid ${e[4]}`, padding: "10px 12px", boxSizing: "border-box", fontFamily: BODY, fontWeight: 700, fontSize: 22, color: "#fff", transform: stuck ? `translate(${jit(f, k + i) * 3}px, ${jit(f, k * 3 + i) * 3}px)` : "none" }}>
              {e[3]}{stuck ? " 😶" : ""}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
};

const Hook: React.FC = () => {
  const f = useCurrentFrame();
  const q = at("hookq"), disc = at("disc"), how = wordAt("hook", "how");
  if (f < q)
    return (
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 120, gap: 40 }}>
        <div style={{ fontFamily: HEAD, fontWeight: 800, fontSize: 86, color: "#fff", textAlign: "center", lineHeight: 1.1 }}>
          Your calendar knows <span style={{ color: C.primary2 }}>WHEN.</span>
          <span style={{ display: "inline-block", marginLeft: 26, color: C.celebrate, opacity: f >= how ? 1 : 0, transform: `scale(${f >= how ? pop(f, how, 8) : 0})` }}>Not HOW.</span>
        </div>
        <div style={{ transform: `scale(${0.85 + 0.15 * pop(f, 4)})` }}><CalGrid f={f} /></div>
      </AbsoluteFill>
    );
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingBottom: 170, gap: 28 }}>
      <div style={{ fontFamily: BODY, fontWeight: 800, fontSize: 36, letterSpacing: 10, color: C.celebrate, opacity: pop(f, q) }}>6 CALENDAR APPS FOR ADHD · RANKED</div>
      <div style={{ display: "flex", gap: 22, opacity: pop(f, q + 6) }}>
        {["foco", ...ORDER].map((id, k) => <Img key={id} src={icon(id)} style={{ width: 110, height: 110, borderRadius: 26, transform: `scale(${pop(f, q + 4 + k * 4)}) translateY(${Math.sin((f + k * 9) / 14) * 6}px)` }} />)}
      </div>
      <div style={{ fontFamily: HEAD, fontWeight: 800, fontSize: 96, color: "#fff", textAlign: "center", lineHeight: 1.05, transform: `scale(${pop(f, q + 20)})` }}>
        Does it help you <span style={{ color: C.celebrate }}>start?</span>
      </div>
      {f >= disc && (
        <div style={{ marginTop: 10, transform: `scale(${pop(f, disc, 9)}) rotate(-2deg)`, padding: "16px 32px", borderRadius: 18, border: `3px dashed ${C.celebrate}`, fontFamily: BODY_STACK, fontWeight: 700, fontSize: 36, color: "#fff" }}>
          ⚖️ Full disclosure: we make #1. Judge it harder.
        </div>
      )}
      <Sfx at={q} name="sfx/whoosh.wav" vol={0.35} />
      <Sfx at={disc} name="stamp" vol={0.5} />
    </AbsoluteFill>
  );
};

// ---------- CRITERIA ----------
const CRIT: [string, string, string][] = [["c1", "📅", "See your day"], ["c2", "⚡", "Capture in seconds"], ["c3", "🧩", "Break it down"], ["c4", "▶️", "Help you start"]];
const Criteria: React.FC = () => {
  const f = useCurrentFrame();
  const start = at("crit");
  return (
    <AbsoluteFill style={{ alignItems: "center", paddingTop: 150, gap: 50 }}>
      <div style={{ fontFamily: HEAD, fontWeight: 800, fontSize: 72, color: "#fff", opacity: pop(f, start) }}>What an ADHD calendar <span style={{ color: C.celebrate }}>needs</span></div>
      <div style={{ display: "flex", gap: 30 }}>
        {CRIT.map(([id, e, t], k) => {
          const a = at(id);
          const lit = f >= a;
          return (
            <div key={id} style={{ width: 340, height: 380, borderRadius: 34, background: lit ? "rgba(124,58,237,0.2)" : "rgba(255,255,255,0.03)", border: `3px solid ${lit ? C.primary2 : "rgba(167,139,250,0.15)"}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 26, transform: `scale(${lit ? 0.9 + 0.1 * pop(f, a, 9) : 0.9})`, opacity: lit ? 1 : 0.35 }}>
              <div style={{ fontFamily: HEAD, fontWeight: 800, fontSize: 40, color: C.celebrate }}>{k + 1}</div>
              <div style={{ fontFamily: BODY_STACK, fontSize: 110 }}>{e}</div>
              <div style={{ fontFamily: HEAD, fontWeight: 800, fontSize: 38, color: "#fff", textAlign: "center", padding: "0 20px" }}>{t}</div>
            </div>
          );
        })}
      </div>
      {CRIT.map(([id]) => <Sfx key={id} at={at(id)} name="tick" vol={0.5} />)}
    </AbsoluteFill>
  );
};

// ---------- #1 FOCO ----------
const sceneLen = (a: string, b: string) => (at(b) - at(a)) / FPS;
const fit = (clip: number, a: string, b: string, max = 2.4) => Math.min(max, Math.max(1, clip / Math.max(1, sceneLen(a, b) - 0.6)));
const Foco: React.FC = () => {
  const f = useCurrentFrame();
  const s = (id: string) => at(id);
  const inS = (a: string, b: string) => f >= s(a) && f < s(b);
  const ratio = 768 / 1496;
  return (
    <AbsoluteFill>
      {f >= s("fType") && (
        <div style={{ position: "absolute", top: 110, left: 70, display: "flex", alignItems: "center", gap: 14, padding: "10px 24px 10px 12px", borderRadius: 999, background: "rgba(251,146,60,0.16)", border: `2px solid ${C.celebrate}88`, zIndex: 5 }}>
          <Img src={icon("foco")} style={{ width: 48, height: 48, borderRadius: 12 }} />
          <span style={{ fontFamily: HEAD, fontWeight: 800, fontSize: 30, color: "#fff" }}>#1 FOCO</span>
        </div>
      )}
      {inS("f1", "fType") && (
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingBottom: 140 }}>
          <BigNum n={1} size={460} color={C.celebrate} fill="rgba(251,146,60,0.18)" style={{ position: "absolute", transform: `scale(${1 + ramp(f, s("f1"), s("f1") + 14, 0, 1, Easing.in(Easing.cubic)) * 8})`, opacity: 1 - ramp(f, s("f1") + 6, s("f1") + 16) }} />
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 24, transform: `scale(${pop(f, s("f1") + 10, 10)})` }}>
            <Img src={icon("foco")} style={{ width: 280, height: 280, borderRadius: 64, boxShadow: `0 0 ${80 + 30 * Math.sin(f / 6)}px rgba(124,58,237,0.8)` }} />
            <div style={{ fontFamily: HEAD, fontWeight: 800, fontSize: 84, color: "#fff" }}>FOCO</div>
          </div>
        </AbsoluteFill>
      )}
      {inS("fType", "fCal") && (
        <>
          <Phone src="type" start={s("fType")} h={800} cx={720} cy={510} ratio={ratio} rate={fit(9.2, "fType", "fCal")} tilt={-4} />
          <Label start={s("fType")} kicker="CAPTURE" title="Just type it like a text" sub={"“call dentist tomorrow at 7”"} />
        </>
      )}
      {inS("fCal", "fSay") && (
        <>
          <Phone src="cal" start={s("fCal")} h={800} cx={720} cy={510} ratio={384 / 832} trim={14} rate={1} tilt={4} />
          <Label start={s("fCal")} kicker="CALENDAR" title="It lands on your day" sub="Tomorrow · Morning · Health · reminder on" />
        </>
      )}
      {inS("fSay", "fSplit") && (
        <>
          <Phone src="say" start={s("fSay")} h={700} cx={480} cy={480} ratio={ratio} rate={1.4} tilt={-5} />
          <Phone src="snap" start={s("fSay") + 8} h={700} cx={930} cy={500} ratio={ratio} rate={fit(19, "fSay", "fSplit", 3)} tilt={5} />
          <Label start={s("fSay")} kicker="OR" title="Say it. Snap it." sub="Voice or a photo of your handwritten notes" x={1240} />
        </>
      )}
      {inS("fSplit", "fFocus") && (
        <>
          <Phone src="split" start={s("fSplit")} h={800} cx={720} cy={510} ratio={ratio} rate={fit(9.5, "fSplit", "fFocus")} tilt={-4} />
          <Label start={s("fSplit")} kicker="AI BREAKDOWN" title="5 small steps, each timed" sub="“Reply to important emails” → open inbox, flag 3, draft 1…" />
        </>
      )}
      {inS("fFocus", "fDone") && (
        <>
          <Phone src="focus" start={s("fFocus")} h={800} cx={720} cy={510} ratio={ratio} rate={fit(16, "fFocus", "fDone")} tilt={4} />
          <Label start={s("fFocus")} kicker="THE PART CALENDARS SKIP" title="Start Focus" sub="Pick a sound · one breath · visual countdown · FOCO with you" />
        </>
      )}
      {inS("fDone", "fHonest") && (
        <>
          <Phone src="done" start={s("fDone")} h={800} cx={720} cy={510} ratio={ratio} trim={2.6} rate={1} tilt={-3} />
          <Label start={s("fDone")} kicker="DONE" title="One step. Done. ✓" sub="Plus AI can plan your whole day" />
        </>
      )}
      {f >= s("fHonest") && (
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingBottom: 170, paddingRight: 260 }}>
          <div style={{ width: 1100, padding: "50px 60px", borderRadius: 36, background: "rgba(10,4,16,0.9)", border: `3px solid ${C.celebrate}`, display: "flex", flexDirection: "column", gap: 22, transform: `scale(${pop(f, s("fHonest"), 11)}) rotate(-1deg)` }}>
            <div style={{ fontFamily: BODY, fontWeight: 800, fontSize: 30, letterSpacing: 6, color: C.celebrate }}>⚖️ THE HONEST CATCH</div>
            <div style={{ fontFamily: HEAD, fontWeight: 800, fontSize: 64, color: "#fff", lineHeight: 1.1 }}>No Google / Apple Calendar sync yet</div>
            <div style={{ fontFamily: BODY, fontWeight: 700, fontSize: 34, color: C.muted }}>FOCO has its own calendar. Live in Google Calendar? Look at #2 and #3.</div>
          </div>
        </AbsoluteFill>
      )}
      <Sfx at={s("f1")} name="boom" vol={0.55} />
      {["fType", "fCal", "fSay", "fSplit", "fFocus"].map((id) => <Sfx key={id} at={s(id)} name="sfx/whoosh.wav" vol={0.3} />)}
      <Sfx at={s("fDone")} name="sfx/ding.wav" vol={0.5} />
      <Sfx at={s("fHonest")} name="stamp" vol={0.5} />
    </AbsoluteFill>
  );
};

// ---------- #2 - #6 ----------
const Rank: React.FC<{ id: AppId }> = ({ id }) => {
  const f = useCurrentFrame();
  const a = APPS[id];
  const B1 = at(id), B2 = at(`${id}C`);
  const settle = ramp(f, B1, B1 + 14);
  const stamp = pop(f, B2 + 2, 8);
  const sway = Math.sin(f / 26) * 8;
  return (
    <AbsoluteFill style={{ transform: f >= B2 + 2 && f < B2 + 10 ? `translate(${jit(f, 5) * 10}px, ${jit(f, 6) * 10}px)` : "none" }}>
      {settle < 1 && (
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingBottom: 120, opacity: 1 - settle }}>
          <BigNum n={a.rank} size={460} style={{ transform: `scale(${0.3 + ramp(f, B1 - 8, B1 + 8) * 1.1})` }} />
        </AbsoluteFill>
      )}
      <div style={{ position: "absolute", left: 130, top: 150, width: 900, display: "flex", flexDirection: "column", gap: 20, opacity: settle }}>
        <div style={{ display: "flex", alignItems: "center", gap: 30 }}>
          <BigNum n={a.rank} size={220} color={a.color} />
          <Img src={icon(id)} style={{ width: 140, height: 140, borderRadius: 34, transform: `scale(${pop(f, B1 + 4)})`, boxShadow: `0 0 60px ${a.color}55` }} />
          <div style={{ fontFamily: HEAD, fontWeight: 800, fontSize: 86, color: "#fff" }}>{a.name}</div>
        </div>
        <div style={{ alignSelf: "flex-start", padding: "10px 24px", borderRadius: 14, background: `${a.color}22`, border: `2px solid ${a.color}`, fontFamily: BODY, fontWeight: 800, fontSize: 36, color: "#fff", opacity: pop(f, B1 + 14) }}>
          Best for: <span style={{ color: a.color }}>{a.best}</span>
        </div>
        {a.feats.map((t, k) => (
          <div key={t} style={{ display: "flex", alignItems: "center", gap: 16, fontFamily: BODY, fontWeight: 700, fontSize: 38, color: "#fff", ...popStyle(f, B1 + 30 + k * 26, 0, 0) }}>
            <span style={{ color: C.green, fontSize: 46 }}>✓</span> {t}
          </div>
        ))}
        {f >= B2 && (
          <div style={{ alignSelf: "flex-start", marginTop: 8, padding: "14px 28px", borderRadius: 16, border: `4px solid ${C.celebrate}`, color: C.celebrate, fontFamily: BODY, fontWeight: 800, fontSize: 36, textTransform: "uppercase", transform: `scale(${2.2 - stamp * 1.2}) rotate(${-3 + (1 - stamp) * 10}deg)`, opacity: Math.min(1, stamp * 2), transformOrigin: "left center" }}>
            ⚠ {a.watch}
          </div>
        )}
      </div>
      <div style={{ position: "absolute", left: 1100, width: 520, top: 0, bottom: 0, display: "flex", alignItems: "center", justifyContent: "center", paddingBottom: 140, perspective: 1600 }}>
        <ShotCard src={staticFile(`apps/${id}-${a.shot}.png`)} ratio={a.ratio} h={a.ratio > 0.5 ? 700 : 780} shot={[a.shot, 0.5, 0.5, 1]} style={{ transform: `rotateY(${-14 + sway}deg) rotateX(4deg) translateY(${(1 - settle) * 200}px)`, opacity: settle }} />
      </div>
      <Sfx at={B1} name="sfx/whoosh.wav" vol={0.45} />
      <Sfx at={B2 + 2} name="stamp" vol={0.55} />
    </AbsoluteFill>
  );
};

// ---------- RECAP ----------
const RECAP: [string, string, string][] = [["r1", "Want your day in color?", "tiimo"], ["r2", "Live by a timeline?", "structured"], ["r3", "Plan work at a desk?", "sunsama"], ["r4", "Packed work calendar?", "motion"], ["r5", "Just need it all written down?", "todoist"], ["r6", "Your problem is STARTING?", "foco"]];
const NAME: Record<string, string> = { tiimo: "Tiimo", structured: "Structured", sunsama: "Sunsama", motion: "Motion", todoist: "Todoist", foco: "FOCO" };
const Recap: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ paddingTop: 120, paddingLeft: 160 }}>
      <div style={{ fontFamily: HEAD, fontWeight: 800, fontSize: 60, color: "#fff", marginBottom: 26, opacity: pop(f, at("recap")) }}>Which one is <span style={{ color: C.celebrate }}>yours?</span></div>
      {RECAP.map(([id, q, app]) => {
        const a = at(id);
        if (f < a) return null;
        const hot = app === "foco";
        return (
          <div key={id} style={{ display: "flex", alignItems: "center", gap: 26, marginBottom: 16, width: 1300, padding: "12px 24px", borderRadius: 20, background: hot ? "rgba(251,146,60,0.16)" : "rgba(255,255,255,0.04)", border: `2px solid ${hot ? C.celebrate : "rgba(167,139,250,0.2)"}`, ...popStyle(f, a, 0, 0) }}>
            <div style={{ flex: 1, fontFamily: BODY, fontWeight: 700, fontSize: 38, color: hot ? "#fff" : C.muted }}>{q}</div>
            <div style={{ fontSize: 40, color: C.muted }}>→</div>
            <Img src={icon(app)} style={{ width: 64, height: 64, borderRadius: 16 }} />
            <div style={{ width: 250, fontFamily: HEAD, fontWeight: 800, fontSize: 44, color: hot ? C.celebrate : "#fff" }}>{NAME[app]}</div>
          </div>
        );
      })}
      {RECAP.map(([id]) => <Sfx key={id} at={at(id)} name="tick" vol={0.45} />)}
    </AbsoluteFill>
  );
};

// ---------- OUTRO ----------
const Outro: React.FC = () => {
  const f = useCurrentFrame();
  const o = at("out");
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingBottom: 200, paddingRight: 240, gap: 36 }}>
      <div style={{ display: "flex", gap: 26, alignItems: "flex-end" }}>
        {["foco", ...ORDER].map((id, k) => <Img key={id} src={icon(id)} style={{ width: k === 0 ? 170 : 110, height: k === 0 ? 170 : 110, borderRadius: k === 0 ? 40 : 26, transform: `scale(${pop(f, o + k * 4)})`, boxShadow: k === 0 ? "0 0 70px rgba(124,58,237,0.7)" : "none" }} />)}
      </div>
      <div style={{ fontFamily: HEAD, fontWeight: 800, fontSize: 84, color: "#fff", opacity: pop(f, o + 20) }}>Every link is <span style={{ color: C.celebrate }}>below</span> 👇</div>
      <div style={{ fontFamily: BODY_STACK, fontWeight: 700, fontSize: 40, color: C.muted, opacity: pop(f, o + 40) }}>One tiny task. Today. Then tell me which one you tried 💬</div>
      <Sfx at={o} name="boom" vol={0.4} />
    </AbsoluteFill>
  );
};

// ---------- HOST: the official FOCO rig, bottom-right ----------
const hostFor = (f: number): { state: FocoState; motion: FocoMotion } => {
  const after = (id: string) => f >= at(id);
  const breathe = { breathe: true, glow: true };
  if (after("out")) return { state: "completion", motion: { cheer: true, bounce: true } };
  if (after("recap")) return { state: "alignment", motion: { ...breathe, blink: true, wave: "right" } };
  for (const id of [...ORDER].reverse()) {
    if (after(`${id}C`)) return { state: "drift", motion: breathe };
    if (after(id)) return { state: "presence", motion: breathe };
  }
  if (after("fHonest")) return { state: "presence", motion: breathe };
  if (after("fDone")) return { state: "completion", motion: { cheer: true, bounce: true } };
  if (after("fType")) return { state: "focus", motion: breathe };
  if (after("f1")) return { state: "completion", motion: { cheer: true, bounce: true } };
  if (after("crit")) return { state: "presence", motion: breathe };
  if (after("disc")) return { state: "alignment", motion: { breathe: true, blink: true, wave: "right" } };
  return { state: "drift", motion: breathe };
};
const HOST_CUTS = ["hook", "disc", "crit", "f1", "fType", "fDone", "fHonest", ...ORDER.flatMap((id) => [id, `${id}C`]), "recap", "out"];
const Host: React.FC = () => {
  const f = useCurrentFrame();
  const { state, motion } = hostFor(f);
  const cut = Math.max(...HOST_CUTS.map(at).filter((x) => x <= f), 0);
  return <FocoRig key={`${state}-${cut}`} state={state} size={470} x={1735} y={1040} motion={motion} delay={cut} />;
};

const rankAt = (f: number) => {
  if (f < at("f1")) return 0;
  for (const id of [...ORDER].reverse()) if (f >= at(id) && f < at("recap")) return APPS[id].rank;
  if (f >= at("recap")) return 0;
  return 1;
};

export const CalendarRank: React.FC = () => {
  const f = useCurrentFrame();
  const seg = (a: string, b: string | null) => f >= at(a) && (b === null || f < at(b));
  const musicVol = interpolate(f, [0, 20, CR_TOTAL - 40, CR_TOTAL], [0.04, 0.07, 0.07, 0.03], { extrapolateRight: "clamp" });
  const rank = rankAt(f);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <Hypno t={f} />
      <Audio src={staticFile("music/dreamscape.mp3")} volume={musicVol} loop />
      <Audio src={staticFile("calrank-flow.wav")} />
      {rank > 0 && <Tracker rank={rank} />}
      {f < at("crit") && <Hook />}
      {seg("crit", "f1") && <Criteria />}
      {seg("f1", "tiimo") && <Foco />}
      {ORDER.map((id, k) => seg(id, k < ORDER.length - 1 ? ORDER[k + 1] : "recap") && <Rank key={id} id={id} />)}
      {seg("recap", "out") && <Recap />}
      {f >= at("out") && <Outro />}
      <Host />
      <Captions />
    </AbsoluteFill>
  );
};
