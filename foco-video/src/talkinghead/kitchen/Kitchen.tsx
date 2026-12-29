// "People with ADHD don't need more motivation" - first TalkingHead explainer (2026-10-27): taboo hook, the kitchen
// task broken into steps, calendar, timer, done, comment-START CTA. FOCO presents on the rig; one edge-tts Andrew take.
import React from "react";
import { type Beat, TalkingHead, type TalkingHeadCfg, type THTiming, thTotal } from "../TalkingHead";
import TIMING from "./flow-timing.json";

const BEATS: Record<string, Beat> = {
  hook: { foco: "presence", card: { kind: "badge", big: "ADHD", small: "the part nobody tells you" } },
  strike: { foco: "drift", card: { kind: "strike", from: "More motivation", to: "A smaller first step", toCue: "smaller" } },
  prompt: { foco: "focus", card: { kind: "prompt", label: "What's on your mind?", text: "Clean the kitchen", cue: "clean" } },
  freeze: { foco: "pause", card: { kind: "slam", text: "FROZEN.", tint: "#9fd8ff", sfx: "unstuck-sfx/freeze.wav" } },
  phone: { foco: "alignment", card: { kind: "phone", src: "apps/foco-3.png", srcW: 1000, crop: [150, 545, 700, 290], label: "Done for you" } },
  steps: {
    foco: "focus",
    card: { kind: "steps", title: "Clean the kitchen", items: [{ text: "Clear the counter", min: 3, cue: "clear" }, { text: "Load the dishwasher", min: 5, cue: "load" }, { text: "Wipe one surface", min: 2, cue: "wipe" }] },
  },
  calendar: {
    foco: "alignment",
    card: { kind: "calendar", day: "Today", items: [{ time: "7:00 PM", text: "Clear the counter", cue: "step" }, { time: "7:05 PM", text: "Load the dishwasher", cue: "lands" }, { time: "7:15 PM", text: "Wipe one surface", cue: "calendar" }] },
  },
  stamps: { foco: "presence", card: { kind: "stamps", stamp: "NOPE", items: [{ text: "Guilt list", cue: "guilt" }, { text: "Streak shame", cue: "streak" }, { text: "Hustle", cue: "hustle" }] } },
  timer: { foco: "focus", card: { kind: "timer", label: "Focus session", toMin: 25, pill: "You started" } },
  done: { foco: "completion", motion: { cheer: true, bounce: true }, card: { kind: "done", title: "Kitchen done", sub: "3 of 3 steps" } },
  cta: { foco: "alignment", motion: { bounce: true }, card: { kind: "comment", handle: "@foco.adhd", avatar: "apps/foco-icon.png", word: "START" } },
};

const CFG: TalkingHeadCfg = {
  audio: "talkinghead/kitchen-flow.wav",
  timing: TIMING as THTiming,
  beats: BEATS,
  highlight: ["NOBODY", "ADHD", "SMALLER", "FREEZES", "FOCO", "CALENDAR", "NO", "TINY", "DONE", "START"],
  bg: "#2b2147",
};

export const KITCHEN_TOTAL = thTotal(CFG);
export const KitchenExplainer: React.FC = () => <TalkingHead cfg={CFG} />;
