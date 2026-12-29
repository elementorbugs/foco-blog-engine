// "ADHD people are weirdly productive" (viral-lab/ours/weirdly-productive): bob.saner-style script (one cheeky
// first-person take, quoted lines, a re-hook at ~70%), FOCO A (original 3D) / B (2D) looks, cuts on the cue words.
// Voice: draft Kokoro am_puck until the ElevenLabs take replaces public/listreels/weirdlygood-flow.wav.
import React from "react";
import { type Flow, FlowReel, type FlowTiming, flowTotal } from "../FlowReel";
import FIT_A from "../../../public/listreels/weirdlygood/A/fit.json";
import FIT_B from "../../../public/listreels/weirdlygood/B/fit.json";
import TIMING from "./flow-timing.json";

const base = {
  audio: "listreels/weirdlygood-flow.wav",
  timing: TIMING as FlowTiming,
  highlight: ["WEIRDLY", "PRODUCTIVE", "NEVER", "DEADLINE", "FRIDGE", "COLOR", "BEES", "FOUR", "BOSS", "THREE", "FAVORITE", "PRETTY", "RUIN", "LAZINESS", "STUPIDLY", "SMALL", "WHOLE", "HOUSE", "ONE"],
  endLine: ["FOCO makes", "starting easy."] as [string, string],
};
const A: Flow = { ...base, imgDir: "listreels/weirdlygood/A", prefix: "a", fit: FIT_A, bg: "#161c37" };
const B: Flow = { ...base, imgDir: "listreels/weirdlygood/B", prefix: "b", fit: FIT_B, bg: "#436c80" };

export const WEIRDLY_TOTAL = flowTotal(A);
export const WeirdlyGoodA: React.FC = () => <FlowReel flow={A} />;
export const WeirdlyGoodB: React.FC = () => <FlowReel flow={B} />;
