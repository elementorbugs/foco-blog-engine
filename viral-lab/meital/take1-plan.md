# Take 1 (V1 + V2) production plan, 2026-11-24

Status: scripts approved by Adi ("V1 + V2 together"). Voice done. Waiting on: Arcads login, her face, 2 screen recordings
(Adi 2026-11-24: "record screens later". Next session: ask whether they're recorded before anything else).

## Ready
- Narration (Sulafat, voice pool): `scripts/take1-v1-v2/take1-Sulafat.wav` = V1 (43.1 s) + 1.2 s gap + V2 (46.5 s) = 90.8 s.
  Whisper diff = script, "Foco" one word in both.
- B-roll (Pexels, faceless, every frame checked): `foco-video/public/ugc/meital-take1/broll/`
  - v1-night-deadline-39425826 (hands typing in the dark) → "up at two in the morning"
  - v1-sticky-note-7392954 (hand writes a sticky note next to a laptop) → "on my list for…"
  - v1-planners-5709384 (books/notebooks on a desk) → "given up on every planner"
  - v2-night-coffee-39425801 (lamp, mug, hands on keyboard at night) → "Thursday night, stay up till three"
  - v2-type-phone-9898435 (thumbs typing on a phone) → "I just typed…" (then cut to the real FOCO screen)
  - v2-sketch-logo-7311107 (hands sketching) → "I started it on a Monday"
  - Rejected: a calendar clip (it shows a pregnancy test) and a phone clip (it scrolls through other women's photos).
- Edit engine: `foco-video/src/ugc/ArcadsUgc4.tsx` (hard cuts, full-screen real screens, insets over b-roll, TikTok Sans captions).

## Missing
1. **Arcads**: not logged in in this session → `/mcp` → arcads.
2. **Her face**: 4-6 Arcads desk/home actors as stills → Adi locks one → `cast.json`. Never Olivia (Dana's).
3. **2 FOCO screen recordings** (the task on screen = the task in the story; no existing clip has these tasks:
   the library has dentist, kitchen, emails and invoice. invoice.mp4 also shows "Good morning, Adi"):
   - V1: say "send the proposal to Jen tomorrow at ten" → it shows up in the day → open it → AI split → the steps
     (whatever step 1 really is, the VO line "step one was literally just opening my last proposal" gets matched to it).
   - V2: type "start the logo for Sam today at two" → in the day → Start Focus → the timer with the character.
   - Use an account with a neutral name (not "Adi") or crop the greeting.

## Cost (confirm on the Generate button and the first `creditsCharged`)
- Lip-sync the Sulafat audio to her face: Arcads audio-driven ≈ 800 credits per started minute → 90.8 s = **≈1,600 credits**
  (of 3,500/month). Arcads' own talking-actor (800 flat) is NOT an option: it uses Arcads TTS, which is banned.
- B-roll, voice, edit: 0 credits.

## Beat sheet (both videos, cut locally from the one take)
| V | Beat | Picture |
|---|---|---|
| 1 | hook "I'm my own boss now, and I just don't listen to her" | her face, label `my boss is me and i ignore her` |
| 1 | client deadline, 2 AM | v1-night-deadline |
| 1 | proposal on the list for… | v1-sticky-note → face |
| 1 | say it out loud → a time in my day | REAL recording (voice capture → day) |
| 1 | one tap → tiny steps → step one | REAL recording (AI split → steps), split: screen top, face bottom |
| 1 | given up on every planner | v1-planners → face |
| 1 | CTA | face + Download sticker, end card with both badges |
| 2 | hook "the only time I get anything done is when it's an emergency" | face, label `i only work when it's an emergency` |
| 2 | due Friday, Thursday night till three | v2-night-coffee |
| 2 | wrecked for two days | face (tired) |
| 2 | typed it → a time that day | v2-type-phone → REAL recording (type → day) |
| 2 | focus session, the little guy | REAL recording (timer + character), full screen |
| 2 | didn't do the work, started on a Monday | v2-sketch-logo → face |
| 2 | CTA | face + sticker, end card |
