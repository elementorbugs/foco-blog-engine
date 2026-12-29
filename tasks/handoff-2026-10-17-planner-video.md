# Handoff 2026-10-17: ADHD planner review video (avatar step pending)

**Goal:** YouTube review "Best Planner Apps for ADHD 2026, sorted by where you get stuck" (beat Tool Finder's video foFWqnCERsw).
Adi wants it to feel like a real review: an **AI avatar presenter** (Adi chose avatar over filming himself).

## Done
- Verified feature table: `foco-video/planners/COMPARISON.md` (official App Store listings + founder facts). Script source of truth.
- Script: `foco-video/planners/SCRIPT.md`. Narration lines: `foco-video/src/planners/vo-lines.json` (Kokoro af_heart, `tts/planners-vo.mjs`).
- Composition `PlannerReview` (1920x1080): `foco-video/src/planners/PlannerReview.tsx`. Screenshots + spotlight per feature, best/watch cards, feature table, recap.
- Renders: `foco-video/out/planner-review-final.mp4` (v1, has the wrong FOCO "not a calendar" line), `out/planner-review-v2.mp4` (v2, fixed; table still shows FOCO "—" on "AI plans/reschedules the day", fixed in source since).
- Per-block narration for avatar lip-sync (exact video timing incl. gaps): `foco-video/public/planners-avatar-audio/00-h.wav … 14-r.wav`.

## Progress (session 2)
- DONE r7 -> "We read every one"; 14-r.wav rebuilt (still 962 frames).
- Presenter chosen: Arcads situation **Fiona** `c0248599-8bf2-4a5e-b55d-93fa5b5d60c9` (white hair, maroon hoodie, plants/window).
- Test DONE: hook `00-h` via audio_driven -> `foco-video/public/planners-avatar/00-h.mp4` (736x1312 vertical, 30fps, 26.57s, lip-sync good).
- Adi will NOT buy credits (2026-10-17). Avatar budget = what's left. Higgsfield balance is 0.
- Cost: audio_driven ~12.8 credits/sec, linear (47 cr for 3.6s).
- Generated (all Fiona, in `foco-video/public/planners-avatar/`): 00-h (hook), 01-c1, 04-c2, 07-c3, 09-c4 (chapter openers). ~477 credits left.
- Wired into PlannerReview.tsx: `Presenter` component. Hook = full frame on h1 with blurred backdrop, shrinks to bottom-left PiP from h2.
  Chapters = presenter panel left, card right. App blocks/table stay presenter-free (no budget).
- Upload flow: arcads_get_upload_url (audio/wav) -> curl PUT -> pass filePath in referenceAudios, model audio_driven.
- Render v3: `foco-video/out/planner-review-v3.mp4` (log out/render-v3.log), launched detached.

## Next
1. Outro clip r6+r7 (`public/planners-avatar-audio/14-r67.wav`, 12.6s, ~162 credits): its generation was blocked by the
   auto-mode permission classifier. Needs Adi's OK. Then save as `public/planners-avatar/14-r67.mp4`, set
   `HAS_OUTRO_CLIP = true` in PlannerReview.tsx, re-render.
2. Remind Adi: tick YouTube "Altered or synthetic content" on upload.

## Rules learned this session
- No prices anywhere (FOCO or competitors). FOCO HAS a built-in calendar, AI day planning; no external calendar sync yet.
- Llama Life store images are one panorama in 8 strips (5 = timer, 7 = presets, 8 = overview).
- foco-11 has a "FREE · AI uses" banner -> use `foco-11-clean.png`.
