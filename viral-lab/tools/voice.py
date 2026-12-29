# Voice profile of a video's narration: pitch (male/female), how much the pitch moves (flat vs expressive),
# loudness swings, pauses and speaking rate. Writes voice.json next to the video and prints one row per video.
# Usage: python viral-lab/tools/voice.py <video.mp4> [...]   (background music adds some noise to the numbers)
import json, os, subprocess, sys, tempfile
import numpy as np
import librosa


def profile(video):
    wav = os.path.join(tempfile.gettempdir(), "voice_tmp.wav")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", video, "-ac", "1", "-ar", "16000", wav], check=True)
    y, sr = librosa.load(wav, sr=16000)
    f0, voiced, _ = librosa.pyin(y, fmin=65, fmax=500, sr=sr, frame_length=1024)
    f0 = f0[voiced & ~np.isnan(f0)]
    semis = 12 * np.log2(f0 / np.median(f0))
    rms = librosa.feature.rms(y=y, frame_length=1024, hop_length=256)[0]
    db = 20 * np.log10(rms + 1e-6)
    speech = db > (np.max(db) - 35)
    # pauses: runs of non-speech frames longer than 0.25s inside the talking span
    hop_s = 256 / sr
    idx = np.where(speech)[0]
    pauses, run = [], 0
    for s in speech[idx[0]:idx[-1]]:
        if not s:
            run += 1
        else:
            if run * hop_s >= 0.25:
                pauses.append(run * hop_s)
            run = 0
    talk_s = (idx[-1] - idx[0]) * hop_s
    med = float(np.median(f0))
    return {
        "pitch_median_hz": round(med, 1),
        "voice": "female" if med >= 165 else "male",
        "pitch_range_semitones": round(float(np.percentile(semis, 90) - np.percentile(semis, 10)), 1),
        "pitch_movement_sd": round(float(np.std(semis)), 2),
        "loudness_swing_db": round(float(np.std(db[speech])), 1),
        "pauses_per_10s": round(10 * len(pauses) / talk_s, 1),
        "pause_time_pct": round(100 * sum(pauses) / talk_s, 1),
    }


if __name__ == "__main__":
    for v in sys.argv[1:]:
        p = profile(v)
        with open(os.path.join(os.path.dirname(v), "voice.json"), "w") as f:
            json.dump(p, f, indent=2)
        name = os.path.basename(os.path.dirname(v))
        print(f"{name[:42]:42} {p['voice']:6} {p['pitch_median_hz']:6}Hz  range {p['pitch_range_semitones']:4} st  "
              f"movement {p['pitch_movement_sd']:4}  loud-swing {p['loudness_swing_db']:4}dB  "
              f"pauses {p['pauses_per_10s']:4}/10s ({p['pause_time_pct']}%)")
