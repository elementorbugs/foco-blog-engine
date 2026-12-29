// Llama Life review (Studio order wnrjzr0p8n7y2q0wzwy5). Facts: bestapps/COMPARISON.md + posts-new/post-llama-life-review.html. No prices.
import type { ReviewSpec } from "../review/ReviewVideo";
const app = { name: "Llama Life", icon: "apps/llamalife-icon.png", best: "one task at a time" };
export const LLAMA_H: ReviewSpec = {
  audio: "review-llama-flow.wav", app, hideCaptions: ["hook"],
  scenes: {
    hook: { kind: "type", lines: ["Llama Life review", "A countdown on every task. Enough for ADHD?"] },
    what: { kind: "shots", shots: ["llamalife-1", "llamalife-2", "llamalife-5"], notes: [{ word: "list", text: "write your list" }, { word: "one", text: "one task at a time" }] },
    countdown: { kind: "shots", shots: ["llamalife-2", "llamalife-4"], notes: [{ word: "timer", text: "every task gets\na timer" }, { word: "runs", text: "you see time\nrun out" }] },
    finish: { kind: "shots", shots: ["llamalife-5", "llamalife-8"], notes: [{ word: "tells", text: "when your list\nwill be done" }, { word: "planned", text: "planned vs\nactually spent" }] },
    fun: { kind: "shots", shots: ["llamalife-3", "llamalife-6"], notes: [{ word: "confetti", text: "confetti for\nevery finish" }, { word: "colors", text: "your colors\n+ emojis" }] },
    focus: { kind: "shots", shots: ["llamalife-7"], notes: [{ word: "soundscapes", text: "soundscapes\n+ chimes" }, { word: "preset", text: "preset lists" }] },
    short: { kind: "list", title: "Where it falls short", items: [
      { word: "clear", text: "Best when your steps are already clear", mark: "minus" },
      { word: "desktop", text: "Break-it-down: desktop app (iPhone: coming soon)", mark: "minus" },
      { word: "free", text: "No free plan, just a 7-day trial", mark: "minus" },
      { word: "freezing", text: "A timer won't fix freezing at the start", mark: "minus" },
    ] },
    who: { kind: "list", title: "Who it's for", items: [
      { word: "already", text: "You already have a list", mark: "plus" },
      { word: "eating", text: "One task keeps eating the afternoon", mark: "plus" },
    ] },
    foco: { kind: "foco" },
    cta: { kind: "download", line: "Try FOCO" },
  },
};
export const LLAMA_V: ReviewSpec = {
  audio: "review-llama-short-flow.wav", app,
  scenes: {
    hook: { kind: "shots", shots: ["llamalife-2"] },
    finish: { kind: "shots", shots: ["llamalife-5"] },
    fun: { kind: "shots", shots: ["llamalife-3"] },
    spent: { kind: "shots", shots: ["llamalife-8"] },
    short: { kind: "list", title: "But…", items: [
      { word: "clear", text: "Best when your steps are already clear", mark: "minus" },
      { word: "free", text: "No free plan", mark: "minus" },
    ] },
    foco: { kind: "foco" },
    cta: { kind: "download", line: "Try FOCO" },
  },
};
