// "Freelancers with ADHD can do the hard stuff. It's the easy stuff they can't start." (viral-lab/ours/hard-easy):
// sub-avatar 1, pain P1. One Gemini Puck take (gaps tightened), 18 shots composited by viral-lab/ours/hard-easy/compose.py
// (4 Gemini Flash scenes + the official FOCO rig layers without the ring + code props).
import React from "react";
import { type Flow, FlowReel, type FlowTiming, flowTotal } from "../FlowReel";
import TIMING from "./flow-timing.json";
import TIMING_B from "./flow-timing-B.json";
import FIT_B from "../../../public/listreels/hardeasy/B/fit.json";

const A: Flow = {
  audio: "listreels/hardeasy-flow.wav",
  timing: TIMING as FlowTiming,
  imgDir: "listreels/hardeasy/A",
  prefix: "a",
  fit: {},
  bg: "#34465e",
  highlight: ["NOBODY", "HARD", "EASY", "MONDAY", "NAIL", "TWO", "11PM", "THIRTY", "DRAFTS", "LAZINESS", "WAITING", "NOBODY", "START", "FIX", "CALENDAR", "TINY", "THEMSELVES"],
  endLine: ["Give your own work", "a time slot."],
  punch: true,
};

export const HARDEASY_TOTAL = flowTotal(A);
export const HardEasyA: React.FC = () => <FlowReel flow={A} />;

// B (2026-11-23, Adi: "the images look contrived"): flat 2D FOCO drawn inside each scene (style B, sheet-v2a refs),
// 15 Gemini Flash scenes, backgrounds unified (bgfix.py), size normalized (normalize.py + shrink-pad on b15).
const B: Flow = { ...A, timing: TIMING_B as FlowTiming, imgDir: "listreels/hardeasy/B", prefix: "b", fit: FIT_B, bg: "#436c80" };
export const HARDEASY_B_TOTAL = flowTotal(B);
export const HardEasyB: React.FC = () => <FlowReel flow={B} />;
