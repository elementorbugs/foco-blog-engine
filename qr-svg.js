// Writes a QR code (byte mode, error correction L, version 4 or 5, single block) as an SVG.
// Usage: node qr-svg.js "<url>" <out.svg> [darkColor]
// No dependencies. Follows ISO/IEC 18004: finder, timing and alignment patterns, Reed-Solomon ECC,
// zigzag placement, the 8 masks scored by the standard penalty rules, and BCH format bits.
const fs = require('fs');

const VERSIONS = {
  // version: [size, data codewords, ecc codewords, alignment centres] for level L (one block each)
  4: [33, 80, 20, [6, 26]],
  5: [37, 108, 26, [6, 30]],
};

function gfMul(x, y) {
  let z = 0;
  for (let i = 7; i >= 0; i--) {
    z = (z << 1) ^ ((z >>> 7) * 0x11d);
    z ^= ((y >>> i) & 1) * x;
  }
  return z & 0xff;
}

function rsDivisor(degree) {
  const result = new Array(degree).fill(0);
  result[degree - 1] = 1;
  let root = 1;
  for (let i = 0; i < degree; i++) {
    for (let j = 0; j < result.length; j++) {
      result[j] = gfMul(result[j], root);
      if (j + 1 < result.length) result[j] ^= result[j + 1];
    }
    root = gfMul(root, 0x02);
  }
  return result;
}

function rsRemainder(data, divisor) {
  const result = new Array(divisor.length).fill(0);
  for (const b of data) {
    const factor = b ^ result.shift();
    result.push(0);
    divisor.forEach((coef, i) => { result[i] ^= gfMul(coef, factor); });
  }
  return result;
}

function encode(text) {
  const bytes = [...Buffer.from(text, 'utf8')];
  const version = [4, 5].find(v => 4 + 8 + bytes.length * 8 <= VERSIONS[v][1] * 8);
  if (!version) throw new Error(`Text too long for version 5-L: ${bytes.length} bytes`);
  const [size, dataLen, eccLen, align] = VERSIONS[version];

  // Data codewords: mode 0100, 8-bit length, bytes, terminator, pad bytes.
  const bits = [];
  const push = (val, n) => { for (let i = n - 1; i >= 0; i--) bits.push((val >>> i) & 1); };
  push(0b0100, 4); push(bytes.length, 8); bytes.forEach(b => push(b, 8));
  push(0, Math.min(4, dataLen * 8 - bits.length));
  push(0, (8 - bits.length % 8) % 8);
  for (let pad = 0xec; bits.length < dataLen * 8; pad ^= 0xec ^ 0x11) push(pad, 8);
  const data = [];
  for (let i = 0; i < bits.length; i += 8) data.push(parseInt(bits.slice(i, i + 8).join(''), 2));
  const divisor = rsDivisor(eccLen);
  const codewords = data.concat(rsRemainder(data, divisor));
  if (rsRemainder(codewords, divisor).some(v => v !== 0)) throw new Error('Reed-Solomon self-check failed');

  // Function patterns. Grids are [y][x].
  const mod = Array.from({ length: size }, () => new Array(size).fill(false));
  const fn = Array.from({ length: size }, () => new Array(size).fill(false));
  const set = (x, y, dark) => { mod[y][x] = dark; fn[y][x] = true; };
  for (let i = 0; i < size; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
  for (const [cx, cy] of [[3, 3], [size - 4, 3], [3, size - 4]]) {
    for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
      const x = cx + dx, y = cy + dy, d = Math.max(Math.abs(dx), Math.abs(dy));
      if (x >= 0 && x < size && y >= 0 && y < size) set(x, y, d !== 2 && d !== 4);
    }
  }
  for (const ax of align) for (const ay of align) {
    if ((ax === 6 && ay === 6) || (ax === 6 && ay === size - 7) || (ax === size - 7 && ay === 6)) continue;
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) set(ax + dx, ay + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
  }
  const drawFormat = (mask) => {
    const d = (1 << 3) | mask; // level L = 01
    let rem = d;
    for (let i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
    const f = ((d << 10) | rem) ^ 0x5412;
    const bit = i => ((f >>> i) & 1) === 1;
    for (let i = 0; i <= 5; i++) set(8, i, bit(i));
    set(8, 7, bit(6)); set(8, 8, bit(7)); set(7, 8, bit(8));
    for (let i = 9; i < 15; i++) set(14 - i, 8, bit(i));
    for (let i = 0; i < 8; i++) set(size - 1 - i, 8, bit(i));
    for (let i = 8; i < 15; i++) set(8, size - 15 + i, bit(i));
    set(8, size - 8, true); // dark module
  };
  drawFormat(0); // reserve the format areas

  // Zigzag placement, two columns at a time from the bottom right, skipping the timing column.
  let i = 0;
  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    for (let vert = 0; vert < size; vert++) for (let j = 0; j < 2; j++) {
      const x = right - j, upward = ((right + 1) & 2) === 0, y = upward ? size - 1 - vert : vert;
      if (!fn[y][x] && i < codewords.length * 8) { mod[y][x] = ((codewords[i >>> 3] >>> (7 - (i & 7))) & 1) === 1; i++; }
    }
  }

  const maskFn = [
    (x, y) => (x + y) % 2 === 0, (x, y) => y % 2 === 0, (x) => x % 3 === 0, (x, y) => (x + y) % 3 === 0,
    (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0, (x, y) => (x * y) % 2 + (x * y) % 3 === 0,
    (x, y) => ((x * y) % 2 + (x * y) % 3) % 2 === 0, (x, y) => ((x + y) % 2 + (x * y) % 3) % 2 === 0,
  ];
  const applyMask = (m) => { for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (!fn[y][x] && maskFn[m](x, y)) mod[y][x] = !mod[y][x]; };
  const penalty = () => {
    let p = 0;
    const lines = [];
    for (let k = 0; k < size; k++) { lines.push(mod[k]); lines.push(mod.map(r => r[k])); }
    for (const line of lines) {
      let run = 1;
      for (let k = 1; k <= size; k++) {
        if (k < size && line[k] === line[k - 1]) run++;
        else { if (run >= 5) p += run - 2; run = 1; }
      }
      const s = line.map(v => (v ? 1 : 0)).join('');
      for (const pat of ['10111010000', '00001011101']) for (let k = s.indexOf(pat); k !== -1; k = s.indexOf(pat, k + 1)) p += 40;
    }
    for (let y = 0; y < size - 1; y++) for (let x = 0; x < size - 1; x++) {
      const c = mod[y][x];
      if (c === mod[y][x + 1] && c === mod[y + 1][x] && c === mod[y + 1][x + 1]) p += 3;
    }
    const dark = mod.flat().filter(Boolean).length;
    p += Math.floor(Math.abs(dark * 20 - size * size * 10) / (size * size)) * 10;
    return p;
  };
  let best = 0, bestScore = Infinity;
  for (let m = 0; m < 8; m++) {
    applyMask(m); drawFormat(m);
    const s = penalty();
    if (s < bestScore) { best = m; bestScore = s; }
    applyMask(m); // undo
  }
  applyMask(best); drawFormat(best);

  // Read the data back out of the finished symbol and compare, so a placement bug cannot ship.
  const read = [];
  let acc = 0, n = 0;
  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    for (let vert = 0; vert < size; vert++) for (let j = 0; j < 2; j++) {
      const x = right - j, upward = ((right + 1) & 2) === 0, y = upward ? size - 1 - vert : vert;
      if (fn[y][x] || read.length === codewords.length) continue;
      acc = (acc << 1) | ((mod[y][x] !== maskFn[best](x, y)) ? 1 : 0);
      if (++n === 8) { read.push(acc); acc = 0; n = 0; }
    }
  }
  if (read.some((v, k) => v !== codewords[k])) throw new Error('Read-back self-check failed');
  const len = read[0] & 0x0f ? ((read[0] & 0x0f) << 4) | (read[1] >>> 4) : read[1] >>> 4;
  const decoded = Buffer.from(Array.from({ length: len }, (_, k) => ((read[k + 1] & 0x0f) << 4) | (read[k + 2] >>> 4))).toString('utf8');
  if (decoded !== text) throw new Error(`Decoded text differs: ${decoded}`);

  return { version, size, mask: best, mod };
}

function toSvg({ size, mod }, dark) {
  const q = 4, total = size + q * 2;
  let path = '';
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (mod[y][x]) path += `M${x + q} ${y + q}h1v1h-1z`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${total}" shape-rendering="crispEdges"><rect width="${total}" height="${total}" fill="#fff"/><path d="${path}" fill="${dark}"/></svg>\n`;
}

const [, , text, out, dark = '#06030c'] = process.argv;
if (!text || !out) { console.error('Usage: node qr-svg.js "<url>" <out.svg> [darkColor]'); process.exit(1); }
const qr = encode(text);
fs.writeFileSync(out, toSvg(qr, dark));
console.log(`QR version ${qr.version}-L, mask ${qr.mask}, ${qr.size}x${qr.size}, self-checks passed -> ${out}`);
