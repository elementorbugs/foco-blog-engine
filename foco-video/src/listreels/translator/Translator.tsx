// "ADHD to English": what we say vs what it means (script 4 in tasks/reel-scripts-2026-10-25.md).
import React from "react";
import { ListReel, type Reel, reelTotal } from "../ListReel";
import VO from "./vo.json";
import WORDS from "./words.json";

const art = (k: string, stand: string) => ({ img: `listreels/translator/${k}`, stand });
const REEL: Reel = {
  voDir: "listreels/translator-vo",
  vo: VO,
  words: WORDS,
  scenes: [
    ["t1", art("t1", "foco_state_1_presence")],
    ["t2", art("t2", "foco_state_6_pause")],
    ["t3", art("t3", "foco_state_3_focus")],
    ["t4", art("t4", "foco_state_4_drift")],
    ["t5", art("t5", "foco_state_4_drift")],
    ["t6", art("t6", "foco_state_2_alignment")],
    ["t7", art("t7", "foco_state_1_presence")],
    // close: photo of a messy list -> "Found 5" -> sessions added -> AI steps waiting
    ["t8", { clip: "demo-clips/scan", from: 10.0, rate: 1.3 }],
    ["t9", { clip: "demo-clips/scan", from: 16.5, rate: 1.6 }],
    ["t10", { clip: "demo-clips/scan", from: 44.0, rate: 1.4, cam: { s: 1.2, y: 0.45 } }],
  ],
  endLine: ["You don't need the zone.", "You need step one."],
  highlight: ["ENGLISH", "LATER", "START", "PRESSURE", "PANIC", "ZONE", "FEELING", "ALMOST", "STARTED", "FINE", "HOUR", "CARE", "FIRST", "FOCO", "TINY", "CALENDAR", "MUSIC"],
};

export const TRANSLATOR_TOTAL = reelTotal(REEL);
export const TranslatorReel: React.FC = () => <ListReel reel={REEL} />;
