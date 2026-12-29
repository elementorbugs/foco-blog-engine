# Illustrated list-video format (from @adhdfordummies viral, 2026-10-25)

Reference: https://www.tiktok.com/@adhdfordummies/video/7678833409912753421
37s · 113K plays · 28K likes (25% like rate) · 4.5K shares. Local copy + transcript in session scratchpad only.

## Why it works
- Cute cartoon character (white duck) acts out each line, no human on camera. Low shame, very "that's me".
- Identity hook in the first 2 words ("ADHD in women"), then a list of "can X but still Y" contrasts. Every line is a recognition moment, so people share.
- One flat illustration per sentence on a solid teal background, small zoom/bounce. 10-12 scenes.
- Kinetic captions, 3-4 words, ALL CAPS, one word highlighted yellow, upper third.
- Soft, slow narration. Emotional turn at the end ("nobody sees how tired they really are").
- No selling in the video. The CTA lives in the caption as a question + "tag a friend".

## FOCO version: "ADHD paralysis doesn't look like laziness" (~40s)
Mascot = FOCO character (replaces the duck). Background: deep purple #2d1257, highlight word #FB923C.

| # | VO | Caption (highlight in caps-bold) | Scene |
|---|---|---|---|
| 1 | ADHD paralysis doesn't look like laziness. | ADHD **PARALYSIS** | Mascot on couch, staring at phone, lights off |
| 2 | Sometimes it looks like knowing exactly what to do... | KNOWING **EXACTLY** WHAT TO DO | Mascot holding a neat to-do list |
| 3 | ...and still not being able to start. | AND STILL CAN'T **START** | Same, pen frozen above the list |
| 4 | It looks like cleaning the whole kitchen to avoid one email. | TO AVOID **ONE** EMAIL | Mascot with sponge, sparkling kitchen, laptop with 1 unread |
| 5 | Like having a meeting at 4pm and doing nothing all day until then. | DOING **NOTHING** UNTIL THEN | Mascot staring at wall clock |
| 6 | Like a five-minute task sitting on your list for three weeks. | **THREE** WEEKS | Sticky note with cobwebs |
| 7 | And then doing all of it at 2am, because the panic finally kicked in. | AT **2AM** | Mascot at laptop at night, papers everywhere |
| 8 | It's not that you don't care. You care so much it freezes you. | YOU CARE **SO MUCH** | Mascot hugging a heart, inside an ice block |
| 9 | Your brain doesn't need more pressure. It needs a smaller first step. | A **SMALLER** FIRST STEP | Mascot stepping onto one tiny stair |
| 10 | That's why we made FOCO. Tell it what's stuck, it breaks it into tiny steps and puts them on your calendar. | TINY **STEPS** | Real FOCO screen: task → steps → calendar |
| 11 | And it stays with you, with music, while you start. | IT **STAYS** WITH YOU | Real FOCO focus screen + mascot |
| 12 | (end card, 2s) | FOCO · App Store & Google Play | Logo + store badges, no prices |

Scenes 10-12 show all 3 differentiators (character, calendar, focus with music). No prices, no "free".

Caption: "What's the 5-minute task that's been on your list for weeks? 👇 Tag someone who isn't lazy, just stuck." + hashtags (#adhd #adhdtiktok #adhdparalysis #taskparalysis #adhdwomen #adhdtips). No photo credits.

## Built 2026-10-25
Remotion comp `ParalysisReel` (foco-video/src/paralysis/), render: `npx remotion render src/index.ts ParalysisReel out/paralysis-reel.mp4 --concurrency=4`. 53.6s.
- s1-s5: Canva generate-image (mascot uploaded as reference). The free quota ran out after 5 images. Full-size download: place each one on a 1080x1920 page in a Canva design, then export as PNG (the asset URLs are signed thumbnails only). Canva design DAHZA5kDKSc.
- s6-s9 drawn in code (DrawnScenes.tsx). Swap to generated art by dropping s6-s9.png into public/paralysis/ and changing SCENES.
- VO: Kokoro af_heart, speed 0.92 (tts/listreel-vo.mjs paralysis); captions: tts/listreel-words.py paralysis. Both slow on CPU (~10 min for VO).
- Higgsfield had 0 credits and Arcads wasn't authorized.

## Original production plan
1. Scenes 1-9: image gen with the FOCO mascot PNG as character reference, flat cartoon, solid bg, 1080x1920. ~9 images (credits).
2. VO: existing TTS pipeline in foco-video/tts, soft slow female voice.
3. Word timestamps via faster-whisper (installed) → captions.
4. Assemble in Remotion (foco-video), zoom/bounce per scene, captions in the 14%-75% safe zone.
