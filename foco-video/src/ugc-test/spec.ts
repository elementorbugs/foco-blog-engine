// Layout test for the UGC app review engine. Presenter = Pexels stock (lips don't match: layout check only).
import type { UgcSpec } from "../ugc/UgcReview";
export const UGC_TEST: UgcSpec = {
  presenter: "video/viral-01/ugc-presenter-test.mp4", presenterLoop: true, voice: "ugc-test-flow.wav",
  title: "3 ADHD apps I'd download first",
  music: "factory/musiclib/wallpaper.mp3",
  apps: [
    { key: "foco", name: "FOCO", job: "Beat task paralysis", icon: "apps/foconew-icon.png", cue: "FOCO", focoClip: "calrank/split.mp4" },
    { key: "forest", name: "Forest", job: "Grow a focus tree", icon: "apps/forest-icon.png", cue: "Forest", shots: ["forest-1"] },
    { key: "finch", name: "Finch", job: "Tiny daily goals", icon: "apps/finch-icon.png", cue: "Finch", shots: ["finch-4"] },
  ],
};
