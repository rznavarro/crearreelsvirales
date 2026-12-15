#!/usr/bin/env python3
"""Mix voice + music + sfx stems with fixed levels:  python3 mix.py voice.mp3 music.wav sfx.wav [out=mix_raw.wav]

Music sits at 50 % of the voice (-6 dB, gated RMS). SFX sit at 50 % with peaks capped at 0.7x the voice peak.
The voice is never edited. No ducking, no compression.
"""
import subprocess, sys, wave
import numpy as np

SR = 48000

def load(path):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).copy()

def gated_rms(x, win=int(0.05 * SR)):
    """RMS over the 50 ms blocks that are not silence (within 40 dB of the loudest block)."""
    n = len(x) // win
    r = np.sqrt(np.mean(x[: n * win].reshape(n, win) ** 2, axis=1))
    keep = r[r > r.max() * 0.01]
    return float(np.sqrt(np.mean(keep ** 2)))

def fit(x, n):
    y = np.zeros(n, np.float32); y[: min(n, len(x))] = x[:n]; return y

voice_path, music_path, sfx_path = sys.argv[1:4]
out = sys.argv[4] if len(sys.argv) > 4 else "mix_raw.wav"
voice = load(voice_path); n = len(voice)
music, sfx = fit(load(music_path), n), fit(load(sfx_path), n)

v = gated_rms(voice)
music *= 0.5 * v / gated_rms(music)
sfx *= 0.5 * v / gated_rms(sfx)
cap = 0.7 * np.abs(voice).max()
sfx = cap * np.tanh(sfx / cap)        # soft-cap the hits so none pokes out over the narration

mix = voice + music + sfx
peak = np.abs(mix).max()
if peak > 0.98: mix *= 0.98 / peak     # one linear gain, ratios unchanged
with wave.open(out, "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype(np.int16).tobytes())
db = lambda a: 20 * np.log10(a / v)
print(f"music {db(gated_rms(music)):+.1f} dB vs voice | sfx {db(gated_rms(sfx)):+.1f} dB vs voice | -> {out}")
