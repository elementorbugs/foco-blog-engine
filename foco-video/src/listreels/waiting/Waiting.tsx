// "Waiting mode": one appointment at 4pm eats the whole day (script 2 in tasks/reel-scripts-2026-10-25.md).
import React from "react";
import { ListReel, type Reel, reelTotal } from "../ListReel";
import { CalendarScene, ClocksScene, DayBarScene, FreeDayScene, GuardScene, HoverScene, LockedScene, SunsetScene, WakeScene } from "./WaitingScenes";
import VO from "./vo.json";
import WORDS from "./words.json";

const REEL: Reel = {
  voDir: "listreels/waiting-vo",
  vo: VO,
  words: WORDS,
  scenes: [
    ["w1", { drawn: DayBarScene }],
    ["w2", { drawn: WakeScene }],
    ["w3", { drawn: CalendarScene }],
    ["w4", { drawn: LockedScene }],
    ["w5", { drawn: ClocksScene }],
    ["w6", { drawn: HoverScene }],
    ["w7", { drawn: SunsetScene }],
    ["w8", { drawn: GuardScene }],
    // close: type it once (chat -> "Dentist call is scheduled"), then the task screen with the reminder on, then the day back
    ["w9", { clip: "demo-clips/text", from: 2.5, rate: 1.6 }],
    ["w10", { clip: "demo-clips/text", from: 10.8, rate: 0.8, cam: { s: 1.22, y: 0.7 } }],
    ["w11", { drawn: FreeDayScene }],
  ],
  endLine: ["Let FOCO hold the time.", "Get your day back."],
  highlight: ["FOUR", "WHOLE", "WAITING", "FREE", "DENTIST", "START", "TEN", "ELEVEN", "FIFTEEN", "HOVER", "GONE", "LAZY", "GUARDING", "FOCO", "ONCE", "OWN", "CALENDAR", "REMINDER", "YOURS"],
};

export const WAITING_TOTAL = reelTotal(REEL);
export const WaitingReel: React.FC = () => <ListReel reel={REEL} />;
