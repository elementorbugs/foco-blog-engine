// "Smart ADHD" A/B style test (viral-lab/ours/smart-adhd/brief.md): one script, voice and edit, two looks.
// A = FOCO in its original glossy 3D style on navy; B = 2D FOCO on teal. Scenes are AI-drawn from the official
// character, sizes normalised by viral-lab/tools/normalize.py (fit.json), pictures hard-cut like the references.
import React from "react";
import { type Fit, ListReel, type Reel, reelTotal } from "../ListReel";
import { type Flow, FlowReel, type FlowTiming, flowTotal } from "../FlowReel";
import TIMING from "./flow-timing.json";
import FIT_A from "../../../public/listreels/smartadhd/A/fit.json";
import FIT_B from "../../../public/listreels/smartadhd/B/fit.json";
import VO from "./vo.json";
import WORDS from "./words.json";

const scenes = (v: "A" | "B", fit: Record<string, Fit | null>) =>
  Array.from({ length: 12 }, (_, i) => {
    const key = `${v.toLowerCase()}${String(i + 1).padStart(2, "0")}`;
    return [`m${i + 1}`, { img: `listreels/smartadhd/${v}/${key}`, stand: "foco_state_1_presence", fit: fit[key] ?? undefined }] as [string, Reel["scenes"][number][1]];
  });

const base = {
  voDir: "listreels/smartadhd-vo",
  vo: VO,
  words: WORDS,
  still: true,
  highlight: ["SMART", "ADHD", "QUANTUM", "ONE", "EMAIL", "WEEKEND", "DENTIST", "TEN", "MONTH", "SIX", "HOURS", "MINUTES", "MATTERS", "CAN'T", "HARDEST", "SMARTEST", "START", "FALL", "TWO", "TOMORROW", "DUST", "NOBODY", "WALL", "LAZY", "SMALLER"],
  endLine: ["FOCO makes", "starting easy."] as [string, string],
};
const REEL_A: Reel = { ...base, bg: "#161c37", scenes: scenes("A", FIT_A) };
const REEL_B: Reel = { ...base, bg: "#436c80", scenes: scenes("B", FIT_B) };

export const SMART_TOTAL = reelTotal(REEL_A);
export const SmartAdhdA: React.FC = () => <ListReel reel={REEL_A} />;
export const SmartAdhdB: React.FC = () => <ListReel reel={REEL_B} />;

// v2 (2026-10-27, Adi: "the speech sounds strange, the text doesn't flow"): one continuous take, flowing script
// (flow.json), cuts on the spoken cue words. Same 12 pictures per look.
const flowBase = { audio: "listreels/smartadhd-flow.wav", timing: TIMING as FlowTiming, highlight: base.highlight, endLine: base.endLine };
const FLOW_A: Flow = { ...flowBase, imgDir: "listreels/smartadhd/A", prefix: "a", fit: FIT_A, bg: "#161c37" };
const FLOW_B: Flow = { ...flowBase, imgDir: "listreels/smartadhd/B", prefix: "b", fit: FIT_B, bg: "#436c80" };
export const SMART_FLOW_TOTAL = flowTotal(FLOW_A);
export const SmartFlowA: React.FC = () => <FlowReel flow={FLOW_A} />;
export const SmartFlowB: React.FC = () => <FlowReel flow={FLOW_B} />;
