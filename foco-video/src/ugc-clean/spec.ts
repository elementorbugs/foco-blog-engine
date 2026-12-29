// Studio order dtv9ka1mmkerus94bvyf: UGC app review, cleaning apps for ADHD (Shorts). Faceless POV (no presenter tool
// available): Pexels hands-with-phone clip + Ava voice. Apps = the overlap of /adhd-cleaning-apps/ and the verified
// library (Goblin Tools and Dubbii skipped: FOCO competitors). Facts: factory/apps.json evidence lines.
import type { UgcSpec } from "../ugc/UgcReview";
export const UGC_CLEAN: UgcSpec = {
  presenter: "video/viral-01/ugc-clean-pov.mp4", presenterLoop: true, voice: "ugc-clean-flow.wav",
  title: "4 cleaning apps for ADHD",
  music: "factory/musiclib/carefree.mp3",
  apps: [
    { key: "foco", name: "FOCO", job: "Tiny steps for any chore", icon: "apps/foconew-icon.png", cue: "FOCO", focoClip: "calrank/focus.mp4" },
    { key: "sweepy", name: "Sweepy", job: "Cleaning schedule", icon: "apps/sweepy-icon.png", cue: "Sweepy", shots: ["sweepy-2"] },
    { key: "tody", name: "Tody", job: "Clean what needs it", icon: "apps/tody-icon.png", cue: "Tody", shots: ["tody-2"] },
    { key: "flylady", name: "FlyLady", job: "One zone a day", icon: "apps/flylady-icon.png", cue: "FlyLady", shots: ["flylady-2"] },
  ],
};
