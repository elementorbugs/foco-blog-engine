// "Everything I do before starting one task": the pre-task ritual (script 1 in tasks/reel-scripts-2026-10-25.md).
import React from "react";
import { ListReel, type Reel, reelTotal } from "../ListReel";
import VO from "./vo.json";
import WORDS from "./words.json";

const REEL: Reel = {
  voDir: "listreels/beforestart-vo",
  vo: VO,
  words: WORDS,
  scenes: [
    ["b1", { img: "listreels/beforestart/b1", stand: "foco_state_6_pause" }],
    ["b2", { img: "listreels/beforestart/b2", stand: "foco_state_2_alignment" }],
    ["b3", { img: "listreels/beforestart/b3", stand: "foco_state_2_alignment" }],
    ["b4", { img: "listreels/beforestart/b4", stand: "foco_state_3_focus" }],
    ["b5", { img: "listreels/beforestart/b5", stand: "foco_state_4_drift" }],
    ["b6", { img: "listreels/beforestart/b6", stand: "foco_state_3_focus" }],
    ["b7", { img: "listreels/beforestart/b7", stand: "foco_state_6_pause" }],
    ["b8", { img: "listreels/beforestart/b8", stand: "foco_state_6_pause" }],
    ["b9", { img: "listreels/beforestart/b9", stand: "foco_state_1_presence" }],
    // close: skip the ritual. The edit-step screen showing a 2-minute step, FOCO's count-in, then the running timer
    ["b10", { clip: "demo-clips/scan", from: 50.5, rate: 1, cam: { s: 1.25, y: 0.3 } }],
    ["b11", { clip: "demo-clips/scan", from: 74.6, rate: 1.4 }],
    ["b12", { clip: "demo-clips/scan", from: 79.5, rate: 1, cam: { s: 1.15, y: 0.42 } }],
  ],
  endLine: ["Skip the ritual.", "Start with 2 minutes."],
  highlight: ["ONE", "TASK", "COFFEE", "DESK", "PERFECT", "PLAYLIST", "FORTY", "TO-DO", "COLD", "TOMORROW", "FUN", "WAY", "FOCO", "TINY", "CALENDAR", "MUSIC"],
};

export const BEFORE_TOTAL = reelTotal(REEL);
export const BeforeStartReel: React.FC = () => <ListReel reel={REEL} />;
