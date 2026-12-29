// one-off: end card gets the two store badges instead of the text line (which had a garbled separator character)
const fs = require("fs");
const p = JSON.parse(fs.readFileSync("plan.json", "utf8"));
const e = p.scenes.find((s) => s.id === "end");
e.userAssetIds = ["a-de58a007", "a-937a135d", "a-d7382c0e"];
e.onScreenText = ["Can't start?", "Start with FOCO."];
e.notes = "Grid paper end card: icon, handwritten lines, then the two official store badges fly in from the sides on 'iPhone' and 'Android', each with sparks and a sheen.";
fs.writeFileSync("plan.json", JSON.stringify(p, null, 2));

let v = fs.readFileSync("src/Video.tsx", "utf8");
const before = v;
v = v.replace(/<Entrance delay=\{storesAt\}[^\n]*<\/Entrance>/, '<StoreBadges badges={[{ src: badges[0], aspect: 119.664 / 40 }, { src: badges[1], aspect: 564 / 168 }]} at={badgesAt} y={0.615} height={0.058} spark={palette.hero} />');
console.log("entrance line replaced:", v !== before);
// any other non-ASCII left in the file (mojibake from an earlier shell edit)?
const odd = [...v.matchAll(/[^\x00-\x7F]+/g)].map((m) => JSON.stringify(m[0]) + " @" + m.index);
console.log("non-ascii left:", odd.length ? odd.join(", ") : "none");
fs.writeFileSync("src/Video.tsx", v);
console.log("end assets:", e.userAssetIds.join(","));
