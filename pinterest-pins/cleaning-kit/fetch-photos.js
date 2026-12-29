// Fetch portrait Pexels candidates for the cleaning kit pins -> photos/<topic>-<n>.jpg (+ credits.json)
// Key is read from the user's other project so FOCO's blog pipeline (which reacts to .pexels-key) is untouched.
// Usage: node pinterest-pins/cleaning-kit/fetch-photos.js
const fs = require("fs");
const path = require("path");

const KEY = fs.readFileSync("C:/Users/USER/remindher-blog/.pexels-key", "utf8").trim();
const OUT = path.join(__dirname, "photos");
fs.mkdirSync(OUT, { recursive: true });

const TOPICS = {
  tidying: "woman tidying bedroom",
  vacuum: "woman vacuuming living room",
  laundry: "woman folding laundry",
  messy: "messy bedroom clothes",
  calm: "woman relaxing on couch clean living room",
  desk: "paper checklist on desk",
  jar: "glass jar on kitchen counter",
  overwhelm: "woman overwhelmed at home",
};

(async () => {
  const cf = path.join(OUT, "credits.json");
  const credits = fs.existsSync(cf) ? JSON.parse(fs.readFileSync(cf, "utf8")) : {};
  for (const [topic, q] of Object.entries(TOPICS)) {
    const res = await fetch(`https://api.pexels.com/v1/search?query=${encodeURIComponent(q)}&orientation=portrait&per_page=6`, { headers: { Authorization: KEY } });
    const { photos } = await res.json();
    for (let i = 0; i < photos.length; i++) {
      const p = photos[i];
      const img = await fetch(p.src.large2x);
      fs.writeFileSync(path.join(OUT, `${topic}-${i + 1}.jpg`), Buffer.from(await img.arrayBuffer()));
      credits[`${topic}-${i + 1}`] = { photographer: p.photographer, url: p.url, alt: p.alt };
    }
    console.log(topic, photos.length);
  }
  fs.writeFileSync(cf, JSON.stringify(credits, null, 2));
})();
