// one-off (2026-11-17, Adi's notes): younger woman in the hook, the new-design screens, notebook look
const fs = require("fs");
const p = JSON.parse(fs.readFileSync("plan.json", "utf8"));
const s = Object.fromEntries(p.scenes.map((x) => [x.id, x]));
p.captions = "phrase";
Object.assign(s.hook, { userAssetIds: ["a-4bb637bc"],
  notes: "About 48 s, 9:16, narrated. Look: a notebook. Product shots sit on squared (grid) paper, labels are handwritten in marker with hand-drawn arrows and underlines, captions are plain type with a highlighter swipe on the spoken word (no boxes). FOCO purple is the marker, orange the strike-through. Visual thread: one young woman (stuck at the start, smiling at the end) and one phone with FOCO's real new-design screens, ONE task all the way through (Clean the entire apartment). Hook: the still of her stuck at the laptop, full frame, drains to greyscale on 'three hours' while a clock runs up; a taped paper note says the task is 10 min." });
Object.assign(s.tell, { narration: "So here's what Foco does differently. You just say the task, like you'd tell a friend, and it lands in your day.", onScreenText: ["1 say it"], userAssetIds: ["a-1835cea5"],
  notes: "Grid paper. Phone with the real recording: she says 'Clean the entire apartment', FOCO plans it. Handwritten step note with an arrow." });
Object.assign(s.split, { narration: "Too big to start? One tap, and it breaks the task into tiny steps. Pick up the clothes. Clear the counter. Load the dishwasher.", onScreenText: ["2 it makes it tiny"], userAssetIds: ["a-9062d594"],
  notes: "Same phone, same task: 'Feels too big? Tap it' then the real steps appear. Zoom into the steps as they are read." });
Object.assign(s.focus, { onScreenText: ["3 it stays with you"], userAssetIds: ["a-b8514e46"],
  notes: "Same phone: Start a focus session, pick a sound, the timer counts down with FOCO inside it." });
Object.assign(s.done, { onScreenText: ["started!"], userAssetIds: ["a-aef3b527", "a-cf636792"],
  notes: "The real first-win screen with confetti, then on 'starting was the hard part' the still of her smiling at her desk, full frame." });
Object.assign(s.end, { notes: "Grid paper end card: icon, handwritten 'Can't start?', 'Start with FOCO.' with a marker underline, where to get it." });
fs.writeFileSync("plan.json", JSON.stringify(p, null, 2));
console.log(p.scenes.map((x) => x.id + " " + x.userAssetIds.join(",")).join("\n"));
