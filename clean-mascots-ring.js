// Second pass for printable/mascot-clean: removes the floor ring under the feet.
// In the bottom band, bright pixels are kept only if they sit within a few px of the dark body/feet.
//   node clean-mascots-ring.js
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const DIR = path.join(__dirname, 'printable/mascot-clean');

(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  for (const f of fs.readdirSync(DIR).filter(x => x.endsWith('.png'))) {
    const data = 'data:image/png;base64,' + fs.readFileSync(path.join(DIR, f)).toString('base64');
    const out = await p.evaluate(async (src) => {
      const img = new Image(); img.src = src; await img.decode();
      const W = img.width, H = img.height, c = document.createElement('canvas'); c.width = W; c.height = H;
      const x = c.getContext('2d'); x.drawImage(img, 0, 0); const d = x.getImageData(0, 0, W, H), a = d.data;
      const lum = i => (a[i * 4] * 0.3 + a[i * 4 + 1] * 0.59 + a[i * 4 + 2] * 0.11);
      const top = Math.floor(H * 0.68), R = 7;
      const dark = new Uint8Array(W * H);
      for (let i = top * W; i < W * H; i++) dark[i] = a[i * 4 + 3] && lum(i) < 85 ? 1 : 0;
      // also treat everything above the band as "body" so the torso edge stays
      for (let y = top; y < H; y++) for (let xx = 0; xx < W; xx++) {
        const i = y * W + xx; if (!a[i * 4 + 3] || dark[i]) continue;
        let near = false;
        for (let dy = -R; dy <= R && !near; dy++) for (let dx = -R; dx <= R; dx++) {
          const yy = y + dy, xq = xx + dx; if (yy < 0 || yy >= H || xq < 0 || xq >= W) continue;
          const j = yy * W + xq; if (yy < top ? false : dark[j]) { near = true; break; }
        }
        if (!near) a[i * 4 + 3] = 0;
      }
      // drop thin leftovers: keep largest component again
      const keep = i => a[i * 4 + 3] > 0; const lab = new Int32Array(W * H); let best = 0, bestN = 0, cur = 0;
      for (let s = 0; s < W * H; s++) { if (!keep(s) || lab[s]) continue; cur++; let n = 0; const st = [s]; lab[s] = cur;
        while (st.length) { const q = st.pop(); n++; const qx = q % W, qy = (q / W) | 0;
          for (const t of [qx > 0 ? q - 1 : -1, qx < W - 1 ? q + 1 : -1, qy > 0 ? q - W : -1, qy < H - 1 ? q + W : -1])
            if (t >= 0 && keep(t) && !lab[t]) { lab[t] = cur; st.push(t); } }
        if (n > bestN) { bestN = n; best = cur; } }
      for (let i = 0; i < W * H; i++) if (lab[i] !== best) a[i * 4 + 3] = 0;
      x.putImageData(d, 0, 0);
      let x0 = W, y0 = H, x1 = 0, y1 = 0;
      for (let i = 0; i < W * H; i++) if (a[i * 4 + 3]) { const px = i % W, py = (i / W) | 0; if (px < x0) x0 = px; if (px > x1) x1 = px; if (py < y0) y0 = py; if (py > y1) y1 = py; }
      const o = document.createElement('canvas'); o.width = x1 - x0 + 1; o.height = y1 - y0 + 1;
      o.getContext('2d').drawImage(c, x0, y0, o.width, o.height, 0, 0, o.width, o.height);
      return o.toDataURL('image/png');
    }, data);
    fs.writeFileSync(path.join(DIR, f), Buffer.from(out.split(',')[1], 'base64')); console.log('ok', f);
  }
  await b.close();
})();
