// Meital narration: one script in one or more pool voices (Gemini TTS), so Adi can approve by ear BEFORE any Arcads spend.
//   node viral-lab/meital/voice.js <script.txt> <outDir> [Sulafat,Callirrhoe,Aoede]
// Output: <outDir>/<Voice>.wav + .mp3. Key: GEMINI_API_KEY / GOOGLE_AI_API_KEY / GEMINI_IMAGE_KEY from env or the project .env.
// Cost: Gemini TTS only (cents), 0 Arcads credits.
const fs = require('fs'), path = require('path'), cp = require('child_process');
const pool = require('./voice-pool.js');
const REPO = path.join(__dirname, '..', '..');
const [scriptFile, outDir, voices = pool.DEFAULT] = process.argv.slice(2);
if (!scriptFile || !outDir) { console.error('usage: node voice.js <script.txt> <outDir> [Voice1,Voice2]'); process.exit(1); }
const script = fs.readFileSync(scriptFile, 'utf8').trim();
if (/\bFOCO\b/.test(script)) throw new Error('write the brand as "Foco" in narration (TTS spells FOCO letter by letter)');
fs.mkdirSync(outDir, { recursive: true });

function key() {
  const names = ['GEMINI_API_KEY', 'GOOGLE_AI_API_KEY', 'GEMINI_IMAGE_KEY'];
  for (const n of names) if (process.env[n]) return process.env[n].trim();
  const env = path.join(REPO, '.env');
  if (fs.existsSync(env)) for (const line of fs.readFileSync(env, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*(GEMINI_API_KEY|GOOGLE_AI_API_KEY|GEMINI_IMAGE_KEY)\s*=\s*(.+)$/);
    if (m) return m[2].trim().replace(/^["']|["']$/g, '');
  }
  throw new Error('no Gemini key in env or .env');
}
const sh = (c, a) => { const r = cp.spawnSync(c, a, { encoding: 'utf8' }); if (r.status) throw new Error((r.stderr || '').slice(-400)); return r.stdout; };
const TONE = 'Voice direction (do not read this paragraph aloud): ' + pool.TONE;

(async () => {
  const k = key();
  const models = ['gemini-3.8-flash-tts', 'gemini-3.1-flash-tts-preview', 'gemini-2.5-pro-preview-tts', 'gemini-2.5-flash-preview-tts'];
  for (const v of voices.split(',').map(x => pool.check(x.trim()))) {
    let ok = false;
    for (const m of models) {
      const j = await (await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent`, { method: 'POST',
        headers: { 'x-goog-api-key': k, 'Content-Type': 'application/json' },
        body: JSON.stringify({ contents: [{ parts: [{ text: TONE + '\n\n' + script }] }],
          generationConfig: { responseModalities: ['AUDIO'], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: v } } } } }) })).json();
      const d = j.candidates?.[0]?.content?.parts?.[0]?.inlineData;
      if (!d) { console.log(v, m, 'failed:', (j.error || {}).message?.slice(0, 80)); continue; }
      const raw = path.join(outDir, v + '.raw'), buf = Buffer.from(d.data, 'base64'); fs.writeFileSync(raw, buf);
      const pcm = !/wav/i.test(d.mimeType) && buf.slice(0, 4).toString() !== 'RIFF';
      sh('ffmpeg', ['-y', '-v', 'error', ...(pcm ? ['-f', 's16le', '-ar', '24000', '-ac', '1'] : []), '-i', raw, '-ar', '48000', '-ac', '1', path.join(outDir, v + '.wav')]);
      sh('ffmpeg', ['-y', '-v', 'error', '-i', path.join(outDir, v + '.wav'), '-b:a', '160k', path.join(outDir, v + '.mp3')]);
      fs.unlinkSync(raw); console.log(v, 'ok via', m); ok = true; break;
    }
    if (!ok) console.log(v, 'ALL MODELS FAILED');
  }
})().catch(e => { console.error(e.message || e); process.exit(1); });
