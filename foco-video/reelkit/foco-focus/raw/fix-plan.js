// one-off: switch the project to 9:16 and point the hook / problem / done scenes at the footage that exists
const fs = require("fs");
const rk = JSON.parse(fs.readFileSync("reelkit.json", "utf8")); rk.aspect = "9:16"; fs.writeFileSync("reelkit.json", JSON.stringify(rk, null, 2));
const p = JSON.parse(fs.readFileSync("plan.json", "utf8"));
p.aspect = "9:16";
const s = Object.fromEntries(p.scenes.map((x) => [x.id, x]));
Object.assign(s.hook, { treatment: "motion-graphic", clipPrompt: null, imageTags: [], userAssetIds: ["a-4fb28cd9"],
  notes: "About 48 s, 9:16, narrated. Look: plain and real, like a creator's own video: real footage and FOCO's real screen recordings, near-black FOCO ground behind the phone, purple as the one accent, phrase captions. Visual thread: the phone with FOCO's real screens, the same phone in every product shot. Hook: stock clip of a woman stuck at her desk, full frame; it drains to greyscale on 'three hours' with a big counter, then '10 min task' lands on its words." });
Object.assign(s.problem, { userAssetIds: ["a-71996c80", "a-70fef26d"] });
Object.assign(s.done, { treatment: "motion-graphic", clipPrompt: null, imageTags: [],
  notes: "The same phone, FOCO's real You did it recording, a burst behind it and the word Started." });
fs.writeFileSync("plan.json", JSON.stringify(p, null, 2));
console.log("ok", p.aspect, p.scenes.map((x) => x.id + ":" + x.treatment).join(" "));
