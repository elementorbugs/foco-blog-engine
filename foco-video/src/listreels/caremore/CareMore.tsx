// "Task paralysis gets worse the more you care" (viral-lab/ours/care-more): taboo-confession hook ("No one talks about
// this, but..."), one Gemini Puck take with the sentence gaps tightened (tts/tighten-gaps.py), FOCO A (soft-3D) on plum.
// v2 (A2): one picture per idea, 21 scenes (~1.8s each), each cut hits with a quick punch-in.
import React from "react";
import { type Flow, FlowReel, type FlowTiming, flowTotal } from "../FlowReel";
import FIT_A from "../../../public/listreels/caremore/A2/fit.json";
import TIMING from "./flow-timing.json";

const A: Flow = {
  audio: "listreels/caremore-flow.wav",
  timing: TIMING as FlowTiming,
  imgDir: "listreels/caremore/A2",
  prefix: "a",
  fit: FIT_A,
  bg: "#2b2147",
  highlight: ["NO", "WORSE", "CARE", "FIVE", "MATTERS", "CAN'T", "ONE", "TWENTY", "MONEY", "START", "ABSOLUTELY", "LAZY", "HUGE", "FUNNY", "TEN", "SMALL", "STUPID", "THAT'S", "ALL", "DAY"],
  endLine: ["FOCO finds your", "tiny first step."],
  punch: true,
};

export const CARE_TOTAL = flowTotal(A);
export const CareMoreA: React.FC = () => <FlowReel flow={A} />;
