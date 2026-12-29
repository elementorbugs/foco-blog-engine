# Hard stuff vs easy stuff - brief (2026-11-23)
- Sub-avatar 1 (skilled freelancer who can't start). Pain P1 (no outside deadline -> never starts), with P16 (brute force).
- Format: mascot flow reel (FlowReel), third person, one Gemini take, ~35 s + 2.5 s FOCO end card.
- Pattern: "can do the HARD thing, can't do the EASY thing" (GIFTED 342K, DUCK 114K); taboo opener "Nobody wants to admit this, but".
- FOCO answer (pain-bank P1): DAY (give "any time" a time) + STEPS. End line new for this episode.
- Images: 4 Gemini Flash scenes, no character (--norefs, ~$0.16), official FOCO states composited in code, ~15 shots by crop + code props.

## Script
Nobody wants to admit this, but freelancers with ADHD can do the hard stuff. It's the easy stuff they can't start.
A client needs a whole website rebuilt by Monday? They'll stay up all night and nail it. Their own portfolio? Hasn't
been touched in two years. A client texts at 11pm? They reply in thirty seconds. Their own invoice? Still sitting in
drafts. It's not laziness. Client work has someone waiting for it. Their own work has nobody waiting. No deadline, nobody
checking, so it never gets a start time. The fix? Give it one. Put it on the calendar and make the first step tiny.
Send this to the freelancer who does everything for everyone, except themselves.

End card: "Give your own work / a time slot."

## Beat table (shot | cue | on screen | why)
01 Nobody wants to admit | FOCO (pause) half hidden behind a laptop lid, night desk | secret/confession opener
02 freelancers with ADHD can do the hard stuff | FOCO (focus) at desk, tall stack of client folders, laptop full of code | hard stuff
03 It's the easy stuff | one tiny sticky note "update portfolio" on an empty desk, FOCO (pause) frozen | easy stuff, can't start
04 A client needs a whole website | laptop screen: wireframe + phone bubble "Need it by Monday!" | the client ask
05 They'll stay up all night | night window + moon, 3 coffee mugs, FOCO (focus) working | all-nighter
06 and nail it | laptop screen "LIVE ✓", FOCO (completion) | nailed it
07 Their own portfolio? | dusty folder "MY PORTFOLIO" with cobweb on a shelf, FOCO (drift) | untouched
08 A client texts at 11pm | phone in the dark, clock 11:04 PM, bubble from "Client" | client ping
09 They reply in thirty seconds | phone "Sent ✓ 11:04 PM", FOCO (alignment) | instant
10 Their own invoice? | laptop mail "Drafts (1) Invoice #014", FOCO (drift) | stuck in drafts
11 It's not laziness | FOCO (presence) calm, soft light | validation
12 Client work has someone waiting | door with a "Client" sign + clock | someone waiting
13 Their own work has nobody | empty chair, empty desk | nobody
14 No deadline, no one checking | wall calendar, all empty, sticky note floating with no slot | no start time
15 The fix? Give it one. Put it on the calendar | sticky note pinned into "Tue 10:00", FOCO (alignment) | the fix (= FOCO DAY)
16 and make the first step tiny | tiny first stair step, FOCO (focus) stepping | STEPS
17 Send this to the freelancer | FOCO (completion) holding a paper plane | share close

## B: 2D redo (2026-11-23, Adi: "the images aren't good at all, everything looks very contrived")
- Style B: flat 2D FOCO drawn inside each scene (gemini-2.5-flash-image, --norefs --ref character/sheet-v2a-outline.png), prompts in B/.
- 15 scenes (04+05, 08+09, 15+16 of A merged), 23 generations in total (~$0.90): 7 redraws for Apple logos, a melted body, hidden limbs.
  Laptop logos still came back on 3 scenes: painted out in code. Backgrounds unified with bgfix.py, size by normalize.py, b15 shrink-pad.
- Render: foco-video/out/tiktok-hard-easy/video-2d.mp4 (composition HardEasyB).
