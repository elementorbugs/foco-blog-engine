// Pexels candidates for the PitchFilm atmosphere cutaways -> videos/pitch/sheet-<id>.jpg (8 picks per query)
// usage: node videos/pitch/broll-search.js   (writes videos/pitch/candidates.json: id -> [{id, url(hd file), w, h, dur}])
const fs = require("fs"), path = require("path");
const { execFileSync } = require("child_process");
const FF = require("ffmpeg-static");
const key = fs.readFileSync("C:/Users/USER/remindher-blog/.pexels-key", "utf8").trim();
const Q = {
  stuck: "woman staring at laptop stressed",
  list: "writing to do list notebook",
  overwhelm: "overwhelmed woman desk",
  focus: "woman focused working headphones",
  win: "woman smiling laptop success",
};
const work = path.join(__dirname, "work");
(async () => {
  const out = {};
  for (const [id, q] of Object.entries(Q)) {
    const r = await fetch(`https://api.pexels.com/videos/search?query=${encodeURIComponent(q)}&orientation=landscape&per_page=8&size=large`, { headers: { Authorization: key } });
    const { videos } = await r.json();
    out[id] = [];
    for (let i = 0; i < videos.length; i++) {
      const v = videos[i];
      const file = v.video_files.filter((f) => f.width >= 1920 && f.width <= 2600).sort((a, b) => a.width - b.width)[0] || v.video_files.sort((a, b) => b.width - a.width)[0];
      out[id].push({ id: v.id, url: file.link, w: file.width, h: file.height, dur: v.duration });
      fs.writeFileSync(path.join(work, `${id}-${i + 1}.jpg`), Buffer.from(await (await fetch(v.image)).arrayBuffer()));
    }
    const ins = videos.flatMap((_, i) => ["-i", path.join(work, `${id}-${i + 1}.jpg`)]);
    const sc = videos.map((_, i) => `[${i}]scale=320:180:force_original_aspect_ratio=increase,crop=320:180,setsar=1,drawtext=text='${i + 1}':fontcolor=yellow:fontsize=28:x=8:y=6:fontfile='C\:/Windows/Fonts/arial.ttf'[v${i}]`).join(";");
    execFileSync(FF, ["-y", "-loglevel", "error", ...ins, "-filter_complex", `${sc};${videos.map((_, i) => `[v${i}]`).join("")}xstack=inputs=${videos.length}:layout=0_0|w0_0|w0+w1_0|w0+w1+w2_0|0_h0|w0_h0|w0+w1_h0|w0+w1+w2_h0`, path.join(__dirname, `sheet-${id}.jpg`)]);
    console.log(id, videos.length);
  }
  fs.writeFileSync(path.join(__dirname, "candidates.json"), JSON.stringify(out, null, 1));
})();
