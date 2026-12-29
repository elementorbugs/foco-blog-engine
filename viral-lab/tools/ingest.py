# Ingest a reference video into the viral lab: link -> references/<slug>/ with the video, its numbers, a transcript,
# a frame sheet, the first 3 seconds frame by frame, cut rate, and an analysis.md to fill in. Also updates index.csv.
# Usage: python viral-lab/tools/ingest.py <url> [<url> ...]
# TikTok goes through the tikwm API (yt-dlp is blocked there); YouTube/Instagram/X go through yt-dlp.
import csv, json, os, re, subprocess, sys, urllib.parse, urllib.request

LAB = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REFS = os.path.join(LAB, "references")
INDEX = os.path.join(LAB, "index.csv")
UA = {"User-Agent": "Mozilla/5.0"}


def run(cmd):
    return subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", errors="replace")


def fetch_tiktok(url):
    api = "https://www.tikwm.com/api/?hd=1&url=" + urllib.parse.quote(url, safe="")
    d = json.load(urllib.request.urlopen(urllib.request.Request(api, headers=UA), timeout=60))
    if d.get("code") != 0:
        raise RuntimeError(f"tikwm: {d.get('msg')}")
    x = d["data"]
    meta = {
        "platform": "tiktok", "url": url, "id": x["id"], "author": x["author"]["unique_id"],
        "caption": x.get("title", ""), "duration": x.get("duration"), "created": x.get("create_time"),
        "plays": x.get("play_count"), "likes": x.get("digg_count"), "comments": x.get("comment_count"),
        "shares": x.get("share_count"), "saves": x.get("collect_count"),
        "sound": (x.get("music_info") or {}).get("title"), "sound_original": (x.get("music_info") or {}).get("original"),
    }
    return meta, x.get("hdplay") or x.get("play")


def fetch_ytdlp(url, out_dir):
    info = run([sys.executable, "-m", "yt_dlp", "-j", "--no-warnings", url])
    if info.returncode:
        raise RuntimeError("yt-dlp: " + info.stderr.strip().splitlines()[-1])
    x = json.loads(info.stdout)
    dl = run([sys.executable, "-m", "yt_dlp", "-q", "--no-warnings", "-f", "bv*[ext=mp4]+ba[ext=m4a]/bv*+ba/b", "--merge-output-format", "mp4",
              "-o", os.path.join(out_dir, "video.%(ext)s"), url])
    if dl.returncode:
        raise RuntimeError("yt-dlp download: " + dl.stderr.strip()[-300:])
    meta = {
        "platform": x.get("extractor_key", "").lower(), "url": url, "id": x.get("id"),
        "author": x.get("uploader_id") or x.get("uploader") or x.get("channel"), "caption": x.get("title") or x.get("description", ""),
        "duration": x.get("duration"), "created": x.get("timestamp"), "plays": x.get("view_count"), "likes": x.get("like_count"),
        "comments": x.get("comment_count"), "shares": x.get("repost_count"), "saves": None, "sound": x.get("track"),
    }
    return meta, None


def transcribe(path):
    from faster_whisper import WhisperModel
    m = WhisperModel("small", device="cpu", compute_type="int8")
    segs, info = m.transcribe(path, word_timestamps=False)
    lines = [f"{s.start:5.1f}-{s.end:5.1f}  {s.text.strip()}" for s in segs]
    return info.language, lines


def cuts(path):
    # scene changes above 0.3 = hard cuts; gives a pace number to compare against our own videos
    r = run(["ffmpeg", "-i", path, "-vf", "select='gt(scene,0.3)',showinfo", "-f", "null", "-"])
    return len(re.findall(r"pts_time:", r.stderr))


def sheets(path, out_dir, dur):
    n = 16
    run(["ffmpeg", "-v", "error", "-y", "-i", path, "-vf", f"fps={n}/{max(dur, 1)},scale=180:-1,tile=8x2", "-frames:v", "1",
         os.path.join(out_dir, "sheet.jpg")])
    # the hook: first 3 seconds, every half second
    run(["ffmpeg", "-v", "error", "-y", "-t", "3.01", "-i", path, "-vf", "fps=2,scale=240:-1,tile=7x1", "-frames:v", "1",
         os.path.join(out_dir, "hook.jpg")])


def rate(a, b):
    return round(100 * a / b, 2) if a is not None and b else None


def ingest(url):
    if "tiktok.com" in url:
        meta, media = fetch_tiktok(url)
    else:
        meta, media = None, None
    slug = None
    if meta:
        slug = f"tiktok-{meta['author']}-{meta['id']}"
    out_dir = os.path.join(REFS, slug or "tmp")
    os.makedirs(out_dir, exist_ok=True)
    if not meta:
        meta, _ = fetch_ytdlp(url, out_dir)
        slug = f"{meta['platform']}-{meta['author']}-{meta['id']}".replace(" ", "_")
        final = os.path.join(REFS, slug)
        if final != out_dir:
            os.makedirs(final, exist_ok=True)
            for f in os.listdir(out_dir):
                os.replace(os.path.join(out_dir, f), os.path.join(final, f))
            os.rmdir(out_dir)
            out_dir = final
    video = os.path.join(out_dir, "video.mp4")
    if media:
        with urllib.request.urlopen(urllib.request.Request(media, headers=UA), timeout=120) as r, open(video, "wb") as f:
            f.write(r.read())

    probe = run(["ffprobe", "-v", "error", "-show_entries", "format=duration:stream=width,height", "-of", "json", video])
    pj = json.loads(probe.stdout)
    dur = float(pj["format"]["duration"])
    meta["duration"] = round(dur, 1)
    vs = [s for s in pj.get("streams", []) if s.get("width")]
    meta["size"] = f"{vs[0]['width']}x{vs[0]['height']}" if vs else None
    meta["cuts"] = cuts(video)
    meta["seconds_per_shot"] = round(dur / (meta["cuts"] + 1), 2)
    meta["like_rate_pct"] = rate(meta["likes"], meta["plays"])
    meta["share_rate_pct"] = rate(meta["shares"], meta["plays"])
    meta["save_rate_pct"] = rate(meta["saves"], meta["plays"])
    meta["comment_rate_pct"] = rate(meta["comments"], meta["plays"])
    sheets(video, out_dir, dur)
    lang, lines = transcribe(video)
    meta["language"] = lang
    with open(os.path.join(out_dir, "transcript.txt"), "w", encoding="utf-8") as f:
        f.write("\n".join(lines) + "\n")
    with open(os.path.join(out_dir, "meta.json"), "w", encoding="utf-8") as f:
        json.dump(meta, f, ensure_ascii=False, indent=2)

    analysis = os.path.join(out_dir, "analysis.md")
    if not os.path.exists(analysis):
        hook_line = lines[0].split("  ", 1)[-1] if lines else ""
        with open(analysis, "w", encoding="utf-8") as f:
            f.write(f"""# {slug}

{url}
{meta['plays']} plays · like {meta['like_rate_pct']}% · share {meta['share_rate_pct']}% · save {meta['save_rate_pct']}% · comment {meta['comment_rate_pct']}%
{meta['duration']}s · {meta['cuts']} cuts ({meta['seconds_per_shot']}s/shot) · sound: {meta['sound']}

## Hook (0-3s)
Spoken: "{hook_line}"
On screen:
Hook type:

## Format / visual engine

## Structure (beat by beat)

## Why it spreads (share / save / comment trigger)

## What FOCO steals (and how it becomes ours)
""")

    write_index()
    print(f"{slug}: {meta['plays']} plays, like {meta['like_rate_pct']}%, share {meta['share_rate_pct']}%, {meta['duration']}s, {meta['cuts']} cuts")


def write_index():
    rows = []
    for d in sorted(os.listdir(REFS)):
        p = os.path.join(REFS, d, "meta.json")
        if os.path.exists(p):
            m = json.load(open(p, encoding="utf-8"))
            rows.append({k: m.get(k) for k in ["platform", "author", "plays", "like_rate_pct", "share_rate_pct", "save_rate_pct",
                                               "comment_rate_pct", "duration", "cuts", "seconds_per_shot", "language", "url"]} | {"slug": d})
    if rows:
        with open(INDEX, "w", newline="", encoding="utf-8") as f:
            w = csv.DictWriter(f, fieldnames=list(rows[0].keys()))
            w.writeheader()
            w.writerows(sorted(rows, key=lambda r: -(r["plays"] or 0)))


if __name__ == "__main__":
    for u in sys.argv[1:]:
        try:
            ingest(u)
        except Exception as e:
            print(f"FAILED {u}: {e}")
