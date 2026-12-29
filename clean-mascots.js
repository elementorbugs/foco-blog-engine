// Strips the neon glow + floor ring from the dark-theme mascot PNGs so they sit cleanly on light printables.
// Keeps only near-opaque pixels, then removes the floor ring by keeping the largest connected blob.
//   node clean-mascots.js
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const SRC = path.join(__dirname, 'foco-video/public/mascots');
const OUT = path.join(__dirname, 'printable/mascot-clean');

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage();
  for (const f of fs.readdirSync(SRC).filter(x => x.endsWith('.png'))) {
    const data = 'data:image/png;base64,' + fs.readFileSync(path.join(SRC, f)).toString('base64');
    const out = await p.evaluate(async (src) => {
      const img = new Image(); img.src = src; await img.decode();
      const W = img.width, H = img.height, c = document.createElement('canvas'); c.width = W; c.height = H;
      const x = c.getContext('2d'); x.drawImage(img, 0, 0);
      const d = x.getImageData(0, 0, W, H), a = d.data;
      const keep = new Uint8Array(W * H);
      for (let i = 0; i < W * H; i++) keep[i] = a[i * 4 + 3] > 235 ? 1 : 0;
      // largest connected component (4-neighbour flood fill)
      const lab = new Int32Array(W * H); let best = 0, bestN = 0, cur = 0; const st = [];
      for (let s = 0; s < W * H; s++) {
        if (!keep[s] || lab[s]) continue; cur++; let n = 0; st.push(s); lab[s] = cur;
        while (st.length) { const q = st.pop(); n++; const qx = q % W, qy = (q / W) | 0;
          for (const t of [qx > 0 ? q - 1 : -1, qx < W - 1 ? q + 1 : -1, qy > 0 ? q - W : -1, qy < H - 1 ? q + W : -1])
            if (t >= 0 && keep[t] && !lab[t]) { lab[t] = cur; st.push(t); } }
        if (n > bestN) { bestN = n; best = cur; }
      }
      for (let i = 0; i < W * H; i++) if (lab[i] !== best) a[i * 4 + 3] = 0;
      x.putImageData(d, 0, 0);
      // crop to content
      let x0 = W, y0 = H, x1 = 0, y1 = 0;
      for (let i = 0; i < W * H; i++) if (a[i * 4 + 3]) { const px = i % W, py = (i / W) | 0; if (px < x0) x0 = px; if (px > x1) x1 = px; if (py < y0) y0 = py; if (py > y1) y1 = py; }
      const o = document.createElement('canvas'); o.width = x1 - x0 + 1; o.height = y1 - y0 + 1;
      o.getContext('2d').drawImage(c, x0, y0, o.width, o.height, 0, 0, o.width, o.height);
      return o.toDataURL('image/png');
    }, data);
    fs.writeFileSync(path.join(OUT, f), Buffer.from(out.split(',')[1], 'base64'));
    console.log('ok', f);
  }
  await b.close();
})();
