// "ADHD in women, the quiet version" (script 5 in tasks/reel-scripts-2026-10-25.md).
import React from "react";
import { ListReel, type Reel, reelTotal } from "../ListReel";
import { JustForYouScene } from "./WomenScenes";
import VO from "./vo.json";
import WORDS from "./words.json";

const art = (k: string, stand: string) => ({ img: `listreels/women/${k}`, stand });
const REEL: Reel = {
  voDir: "listreels/women-vo",
  vo: VO,
  words: WORDS,
  scenes: [
    ["q1", art("q1", "foco_state_2_alignment")],
    ["q2", art("q2", "foco_state_4_drift")],
    ["q3", art("q3", "foco_state_1_presence")],
    ["q4", art("q4", "foco_state_6_pause")],
    ["q5", art("q5", "foco_state_3_focus")],
    ["q6", art("q6", "foco_state_6_pause")],
    ["q7", art("q7", "foco_state_1_presence")],
    // close: say it out loud (FOCO listening), it becomes a task, one slot of the day that is hers
    ["q8", { clip: "reels/say", from: 0.0, rate: 0.9 }],
    ["q9", { clip: "reels/say", from: 4.6, rate: 0.6, cam: { s: 1.2, y: 0.25 } }],
    ["q10", { drawn: JustForYouScene }],
  ],
  endLine: ["Your list counts", "too."],
  highlight: ["WOMEN", "TOGETHER", "THREE", "EARLY", "UNBEARABLE", "YES", "FREEZING", "EVERYONE", "EASIER", "COLLAPSING", "NINE", "YOURSELF", "TRYING", "HARDER", "FOCO", "TINY", "CALENDAR", "STAYS"],
};

export const WOMEN_TOTAL = reelTotal(REEL);
export const WomenReel: React.FC = () => <ListReel reel={REEL} />;
