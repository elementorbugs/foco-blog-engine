# FOCO Viral Lab

One folder for everything we learn from and everything we ship, so every new video is built on evidence.

```
viral-lab/
  references/<slug>/   viral videos we study: video.mp4, meta.json (numbers), transcript.txt,
                       sheet.jpg (whole video), hook.jpg (first 3s, every 0.5s), analysis.md
  ours/<slug>/         our videos: video.mp4, thumb.png, brief.md (hook, concept, close), results.md (numbers after posting)
  index.csv            all references ranked by plays, with like/share/save/comment rates and pace
  playbook.md          what the evidence says works: hook types, structures, pacing, triggers
  hooks.md             hook bank: every hook we saw or wrote, its type, and how it performed
  tools/ingest.py      python viral-lab/tools/ingest.py <url> [<url>...]
```

Loop: ingest references -> analyse -> update playbook + hooks -> brief -> produce (foco-video Remotion,
engine src/listreels) -> post -> log results in ours/<slug>/results.md -> update playbook.
Media files are gitignored (public repo); text files are committed.
