// "ADHD paralysis doesn't look like laziness": the first list reel (engine: ../listreels/ListReel.tsx).
// s1-s5 are Canva generate-image (mascot as reference, prompts in image-prompts.md) exported 1080x1920 to
// public/paralysis/; s6-s9 are drawn in DrawnScenes.tsx. VO: tts/listreel-vo.mjs paralysis.
import React from "react";
import { CTA_ART, LR_FPS, ListReel, type Reel, reelTotal } from "../listreels/ListReel";
import { IceScene, NightScene, StepScene, StickyScene } from "./DrawnScenes";
import VO from "./vo.json";
import WORDS from "./words.json";

const REEL: Reel = {
  voDir: "paralysis-vo",
  vo: VO,
  words: WORDS,
  scenes: [
    ["p1", { img: "paralysis/s1", stand: "foco_state_6_pause" }],
    ["p2", { img: "paralysis/s2", stand: "foco_state_2_alignment" }],
    ["p3", { img: "paralysis/s3", stand: "foco_state_6_pause" }],
    ["p4", { img: "paralysis/s4", stand: "foco_state_4_drift" }],
    ["p5", { img: "paralysis/s5", stand: "foco_state_4_drift", dy: 220 }],
    ["p6", { drawn: StickyScene }],
    ["p7", { drawn: NightScene }],
    ["p8", { drawn: IceScene }],
    ["p9", { drawn: StepScene }],
    ["p10", CTA_ART[0]],
    ["p11", CTA_ART[1]],
    ["p12", CTA_ART[2]],
  ],
  endLine: ["For when you", "can't start."],
  highlight: ["PARALYSIS", "LAZINESS", "EXACTLY", "START", "WHOLE", "ONE", "FOUR", "NOTHING", "FIVE", "THREE", "WEEKS", "TWO", "PANIC", "CARE", "FREEZES", "PRESSURE", "SMALLER", "FOCO", "STUCK", "TINY", "CALENDAR", "STAYS", "MUSIC"],
};

export const PL_FPS = LR_FPS;
export const PL_TOTAL = reelTotal(REEL);
export const ParalysisReel: React.FC = () => <ListReel reel={REEL} />;
