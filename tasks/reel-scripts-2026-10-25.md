# Illustrated mascot reels: script bank (2026-10-25)

Format = ParalysisReel (see video-illustrated-list-format-2026-10-25.md): one mascot illustration per line, 2-3 word
captions, soft VO, emotional turn, ~8s FOCO close (steps → calendar → focus with music). No stats, no medical claims.
Each one is a different *engine* for shares, not just a different topic.

## 1. "Everything I do before starting one task" (engine: comedy of recognition)
Hook: "Things my ADHD brain needs to do before I can start one task."
1. Make coffee. *(mascot at a kettle)*
2. Clean the desk. *(mascot wiping desk)*
3. Find the perfect playlist. *(mascot with headphones scrolling)*
4. Answer one text. Which turns into forty minutes. *(mascot on phone, clock spinning)*
5. Make a to-do list. For the to-do list. *(mascot writing a list, second list behind it)*
6. Make more coffee, because the first one went cold. *(cold mug, sad face)*
7. And now it's too late to start, so... tomorrow. *(mascot in bed, moon)*
Turn: "It's not procrastination for fun. Your brain is looking for a way in."
CTA: "FOCO gives you the way in. One tiny first step, already on your calendar, and music while you do it."
Caption: "Be honest, how many of these before 10am? 👇"

## 2. "Waiting mode" (engine: "I didn't know this had a name")
Hook: "If you have one thing at 4pm, your whole day is gone. That's waiting mode."
1. You wake up with a whole free day. *(mascot stretching, sun)*
2. Except there's a dentist appointment at four. *(calendar, one dot)*
3. So you can't really start anything. *(mascot looking at laptop, not touching it)*
4. You check the time at 10. And 11. And 11:15. *(three clocks)*
5. You don't rest either. You just... hover. *(mascot floating in place)*
6. Four o'clock comes, and the day is already gone. *(sunset, mascot tired)*
Turn: "You weren't lazy. Your brain was guarding the appointment all day."
CTA: "FOCO puts the appointment in your calendar and gives you one small thing to do before it, so the wait stops eating your day."
Caption: "Did anyone else think this was just them? 👇"

## 3. "What it looks like vs what's happening" (engine: split-screen contrast, validation)
Hook: "What ADHD task paralysis looks like from the outside, and what's actually going on."
1. Outside: she's just scrolling. Inside: she's trying to start for the ninth time. *(split: phone / mascot pushing a boulder)*
2. Outside: he's ignoring the email. Inside: he's rewritten the first line in his head twenty times. *(email / thought bubbles)*
3. Outside: they're relaxing. Inside: guilt, on a loop. *(sofa / spinning loop)*
4. Outside: nothing. Inside: everything, at once. *(still mascot / storm cloud)*
Turn: "Stuck isn't empty. Stuck is exhausting."
CTA: "FOCO makes the first step so small your brain can't argue with it."
Caption: "Send this to the person who thinks you're 'just relaxing' 👇"

## 4. "ADHD to English translator" (engine: funny + saves/shares)
Hook: "ADHD to English. A translation guide."
1. "I'll do it later." = I don't know where to start. *(mascot, dictionary)*
2. "I work better under pressure." = Panic is the only thing that unlocks me. *(mascot + fire)*
3. "I just need to get in the zone." = I'm waiting for a feeling that might not come. *(mascot waiting at a door)*
4. "I'm almost done." = I haven't started, but I've thought about it a lot. *(mascot + giant thought bubble)*
5. "I'm fine." = I've been staring at the same task for an hour. *(mascot smiling, task glowing)*
Turn: "None of these mean 'I don't care'. They all mean 'I can't find the first step'."
CTA: "FOCO finds the first step for you."
Caption: "Which one is your most used? 👇"

## 5. "ADHD in women: the quiet version" (engine: the reference's proven identity hook, own lines)
Hook: "ADHD in women can look like having it all together."
1. The color-coded planner that's perfect for three days. *(planner, pages blank after day 3)*
2. Being early to everything, because being late feels unbearable. *(mascot at a door, way early)*
3. Saying yes to everyone, then freezing on your own to-do list. *(mascot surrounded by "yes" bubbles)*
4. Doing everyone else's tasks first, because those feel easier to start. *(mascot carrying others' boxes)*
5. Collapsing on the couch at 9pm, with nothing done for yourself. *(mascot flat on couch)*
Turn: "It's not that you're not trying. You're trying harder than anyone can see."
CTA: "FOCO starts with your list. One tiny step, on your calendar, and it stays with you."
Caption: "Tag the friend who holds everything together 👇"

## 6. "Small wins that are actually huge" (engine: positive, high saves, warm comments)
Hook: "Small ADHD wins that are actually huge."
1. Replied to the email you'd been avoiding for a week. *(mascot hitting send, sparkles)*
2. Ate something before 2pm. *(mascot with a sandwich, proud)*
3. Started the laundry AND moved it to the dryer. *(washing machine, mascot proud)*
4. Opened the scary letter. *(envelope, mascot brave face)*
5. Did five minutes, and that counted. *(timer 5:00, mascot smiling)*
Turn: "Starting is the hardest part. If you started, you won."
CTA: "FOCO is built for the starting part. Tiny steps, on your calendar, with music, and it celebrates every one."
Caption: "Drop your small win from today 👇"

## Production notes
- Order to produce: 2 (waiting mode, most "name for it"), 1 (comedy), 4 (translator), 6, 5, 3 (3 needs split-screen layout).
- Scene art: Canva generate-image with mascot reference MAHZA5NA5DM. Quota: ~5 images, then "quota_exceeded" for a
  while (got 5 at ~13:00 and 4 more at ~13:35 on 2026-10-25, then blocked). Full-size: insert_fill on a 1080x1920 page of
  design DAHZA5kDKSc, export PNG.
- DONE: ParalysisReel (out/paralysis-reel.mp4 + thumb a/b), WaitingReel (out/waiting-reel.mp4 + waiting-thumb.png,
  all missing art coded in waiting/WaitingScenes.tsx). Voice + captions ready: BeforeStart, Translator, Women, Wins;
  their missing art is listed in foco-video/src/listreels/image-queue.md (24 images).
- No blog post on "waiting mode" yet (grep 2026-10-25): content gap, link the reel from it when written.
- Status 2026-10-25: engine = src/listreels/ListReel.tsx. WaitingReel + BeforeStartReel registered, VO + captions done.
  Art done: beforestart b1-b4. Missing: beforestart b5 (texting, clock flying), b6 (to-do list of to-do lists),
  b7 (cold coffee, sad), b8 (in bed, moon, "tomorrow"), b9 (closed door with tiny glowing keyhole);
  waiting w2 (waking up stretching, sun), w3 (calendar with one dot at 4), w5 (checking phone clock, three clocks),
  w6 (hovering in mid-air, doing nothing), w8 (little guard with shield beside a calendar). w1/w4/w7 reuse paralysis s5/s3/s1.
  Missing PNGs fall back to a plain mascot state, so do not post until they exist.
