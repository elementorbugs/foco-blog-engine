// "Small ADHD wins that are actually huge" (script 6 in tasks/reel-scripts-2026-10-25.md).
import React from "react";
import { ListReel, type Reel, reelTotal } from "../ListReel";
import { ConfettiScene } from "./WinsScenes";
import VO from "./vo.json";
import WORDS from "./words.json";

const art = (k: string, stand: string) => ({ img: `listreels/wins/${k}`, stand });
const REEL: Reel = {
  voDir: "listreels/wins-vo",
  vo: VO,
  words: WORDS,
  scenes: [
    ["s1", art("s1", "foco_state_5_completion")],
    ["s2", art("s2", "foco_state_2_alignment")],
    ["s3", art("s3", "foco_state_2_alignment")],
    ["s4", art("s4", "foco_state_5_completion")],
    ["s5", art("s5", "foco_state_3_focus")],
    ["s6", art("s6", "foco_state_2_alignment")],
    ["s7", art("s7", "foco_state_5_completion")],
    // close: FOCO's own celebration screens, then confetti on the mascot
    ["s8", { clip: "reels/app", from: 12.6, rate: 0.8 }],
    ["s9", { clip: "demo-clips/scan", from: 94.6, rate: 1, cam: { s: 1.12, y: 0.36 } }],
    ["s10", { drawn: ConfettiScene }],
  ],
  endLine: ["Every start", "counts."],
  highlight: ["SMALL", "HUGE", "EMAIL", "WEEK", "ATE", "TWO", "DRYER", "SCARY", "FIVE", "COUNTED", "HARDEST", "WON", "FOCO", "TINY", "CALENDAR", "MUSIC", "CELEBRATES"],
};

export const WINS_TOTAL = reelTotal(REEL);
export const WinsReel: React.FC = () => <ListReel reel={REEL} />;
