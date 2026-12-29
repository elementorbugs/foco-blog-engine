// one-off (2026-11-17, Adi: "the opening sounds insensitive... understand her, don't be cynical"):
// a validating script (no shame, no "10-minute task" jab) and a voice passed on the command line.
// usage: node raw/fix-script.js <voiceId>
const fs = require("fs");
const p = JSON.parse(fs.readFileSync("plan.json", "utf8"));
const s = Object.fromEntries(p.scenes.map((x) => [x.id, x]));
if (process.argv[2]) p.voiceId = process.argv[2];
p.gap = "normal";
s.hook.narration = "You know exactly what you need to do. You've known for hours. And you still can't start.";
s.hook.onScreenText = [];
s.problem.narration = "That's not laziness. For a lot of people with ADHD, starting is the hardest part. And a longer to-do list won't fix that.";
s.problem.onScreenText = ["lazy", "stuck at the start"];
s.tell.narration = "So try this. Say the task out loud, like you'd tell a friend, and Foco puts it in your day.";
s.split.narration = "If it feels too big, one tap breaks it into tiny steps. Pick up the clothes. Clear the counter. Load the dishwasher.";
s.focus.narration = "Then pick just one, and press start. Foco stays with you. A timer, a calm sound, and one thing on the screen.";
s.done.narration = "Three minutes in, you've started. And that was the hard part.";
s.end.narration = "Can't start? Start with Foco. It's on iPhone and Android.";
fs.writeFileSync("plan.json", JSON.stringify(p, null, 2));
console.log("voice:", p.voiceId, "| words:", p.scenes.reduce((a, x) => a + x.narration.split(" ").length, 0));
