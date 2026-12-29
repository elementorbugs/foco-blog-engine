# Studio orders: how an order becomes a video

The Studio page (https://claude.ai/artifact/E2uC2xtTWLuJHJPx4F2JSE, tab "Order a video") only writes a row to the
artifact database. Nothing is made in the browser. `worker.ps1` (Windows scheduled task "FOCO Studio worker", every
10 min while the PC is on) checks the queue and, when something is waiting, starts a headless Claude that follows
this file. A Claude session that is already open follows the same steps when it finds a queued order.

## Database
- `jobs/{id}`: `{format, input, status, createdAt, startedAt, step, note, outputs[]}`
  - `status`: `queued` -> `making` -> `ready` | `failed`
  - `step`: short plain-English progress line the page shows while `making` (see Steps)
  - `note`: one line the page shows when `ready` / `failed`
  - `outputs[]`: `{label, orientation: vertical|horizontal, preview: <asset id, file <= 20 MB>, file: <local path>}`
- `system/worker`: `{lastSeen, everyMin, state: idle|making}`: written by the worker on every check. The page uses it
  to say "Claude is on, next check in N min" or "Claude is off". Never leave it at `making` when you stop.

## One pass
1. `ArtifactData` query `jobs` where `status == queued`, oldest `createdAt` first. Also look for rows stuck in
   `making` with `startedAt` older than 90 min: set them `failed`, note "Stopped half way. Order it again."
2. For each queued row, one at a time:
   - `update` it: `status: making`, `startedAt: <now ISO>`, `step: "Step 1 of 5: writing the script"`.
     Set `system/worker.state` to `making`.
   - Make the video (Formats). `update` `step` at each stage so the page never shows a silent wait.
   - Run the Quality gate. Fix what fails; do not mark `ready` with a known failure.
   - Upload the web cut (<= 20 MB, `-web.mp4`) as an asset of the artifact, then `update`: `status: ready`,
     `outputs`, `note` (what it is, length, how many images, cost), and remove `step`.
   - If it cannot be made: `status: failed` + a `note` that says what is missing and what Adi should do.
3. Set `system/worker.state` back to `idle`, `lastSeen: <now ISO>`.

## Steps (the `step` text, in order)
1 of 5 writing the script · 2 of 5 recording the voice · 3 of 5 drawing the scenes · 4 of 5 putting it together ·
5 of 5 checking it and uploading

## Formats
Rules first: `viral-lab/FOCO-VIDEO-RULES.md`, `viral-lab/playbook.md`, `viral-lab/hooks.md`, and the project memory
`project_video_studio.md`. They win over anything here.

- **foco** (FOCO animation, vertical 27-38 s). Copy the newest `foco-video/src/reels-*/` folder as the starting
  point (flow.json -> `tts/edge-flow.py` voice + word timings -> scenes with `viral-lab/tools/gemini-image.py` ->
  a composition registered in `src/Root.tsx` -> `npx remotion render`). `input.style`: official | outline | soft
  picks the character reference. An empty `input.brief` (or "your idea") means Claude picks the idea: take one from
  `viral-lab/ideas.md` that no earlier reel in `viral-lab/ours/` used.
- **ugcreview**: `src/ugc/UgcReview.tsx`. **versus**: `src/versus/`. **review**: `src/review/ReviewVideo.tsx`
  (horizontal 3-5 min AND a vertical 40 s cut). **ugc**: the vlog engine. FOCO is #1; no direct competitors in
  rankings; no prices; facts checked against the store listing.

## Quality gate (before `ready`)
Make one contact sheet of the finished video (`ffmpeg -vf "fps=16/<dur>,scale=270:-1,tile=8x2"`) and look at it once.

1. **Something new on screen at least every 3 s.** Adi's cost rule stays (3-4 generated images, about 15 cents a
   reel), so the changes come from code, not from more images: a different crop of the same scene (wide -> close on
   the face -> close on the prop), a different official FOCO pose composited on the same background, a chip or prop
   popping in on its cue word. Count the beats: `beats >= duration / 3`. A reel that holds one framing for 6-7 s
   fails (order kbgj2oyxyusntpqm9eir, 2026-11-16: 5 framings in 37 s, Adi: "it doesn't look good").
2. **The frame is used.** Character + props fill the middle of the frame; no shot where the top half is empty
   background. Body height ~24% of the frame, feet on one baseline.
3. **No AI slips**: two arms, two feet, no stick legs, no duplicated props (the same order had two laptops in the
   night scene), no garbled text in the art.
4. **The FOCO screen can be read.** The app screen at the close is at least 45% of the frame width and stays 2 s+.
5. **Coherence**: the beat table from FOCO-VIDEO-RULES.md (every on-screen thing is explained by the line spoken
   then; sound off still tells the story).
6. Voice 180-220 wpm, captions inside the safe zone (14%-75% height), 3 s FOCO download end card.

Write in the `note` what was checked and anything Adi should look at.
