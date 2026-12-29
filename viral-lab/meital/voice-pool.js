// THE ONLY NARRATION VOICES FOR MEITAL (FOCO UGC). Same pool Adi approved for RemindHer's Dana on 2026-11-24
// ("always from this pool, never any other narration"): Gemini TTS prebuilt voices + a tone direction.
// The TONE is half of why they sound like a real person. Changing VOICES needs Adi's explicit OK.
const VOICES = ['Sulafat', 'Callirrhoe', 'Aoede']; // warm (default) · relaxed · light/airy
const DEFAULT = 'Sulafat';
const TONE = 'An American woman in her early thirties who works for herself from home, filming a casual selfie video at her desk ' +
  'and talking to a close friend. A little tired, self-aware, dryly amused at herself, warm. Conversational and unpolished: ' +
  'natural pace, tiny hesitations, a soft breathy laugh where it\'s funny, a small sigh before "honestly". ' +
  'She is NOT a narrator, announcer or ad voice, no performance, no radio smile. Say "Foco" as one normal word, never letter by letter.';
function check(v) {
  if (!VOICES.includes(v)) throw new Error(`voice "${v}" is not in the approved pool (${VOICES.join(', ')}). See viral-lab/meital/voice-pool.js`);
  return v;
}
module.exports = { VOICES, DEFAULT, TONE, check };
