"""Synthesized Paris-waltz bed + SFX stems for the Eiffel Tower short (music.wav, sfx.wav). Mix with mix.py."""
import numpy as np, wave

SR = 48000
DUR = 954 / 30
N = int(DUR * SR)
rng = np.random.default_rng(11)
midi = lambda m: 440 * 2 ** ((m - 69) / 12)
F = lambda f: f / 30

def T(d): return np.arange(int(d * SR)) / SR
def noise(d): return rng.standard_normal(int(d * SR))

def place(buf, sig, t0, g=1.0):
    i = int(t0 * SR); j = min(N, i + len(sig))
    if 0 <= i < N: buf[i:j] += sig[: j - i] * g

def band(x, lo=0, hi=SR / 2):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    if hi < SR / 2: X *= 1 / (1 + (f / hi) ** 4)
    if lo > 0: X *= 1 - 1 / (1 + (f / lo) ** 4)
    return np.fft.irfft(X, len(x))

# ---------- instruments ----------
def accordion(m, d):
    t = T(d); f = midi(m)
    s = sum(np.sin(2 * np.pi * f * det * k * t) / k ** 1.4 for det in (0.996, 1.004) for k in range(1, 9))
    a = np.minimum(1, t / 0.04) * np.clip((d - t) / 0.06, 0, 1)
    return s * a * (1 + 0.12 * np.sin(2 * np.pi * 5.5 * t))

def pluck(m, d=0.4):
    t = T(d); f = midi(m)
    return sum((0.45 ** k) * np.sin(2 * np.pi * f * (k + 1) * t) for k in range(5)) * np.minimum(1, t / 0.004) * np.exp(-t * 7)

def bell(f, d=0.9, k=5):
    t = T(d); return (np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 6)) * np.exp(-t * k)

def thunk(f0=100, d=0.25):
    t = T(d); return np.sin(2 * np.pi * f0 * t * (1 + 0.6 * np.exp(-t * 40))) * np.exp(-t * 16) + band(noise(d), hi=1400) * np.exp(-t * 35) * 0.5

def whoosh(d=0.45):
    t = T(d); return band(noise(d), 200, 1800) * np.sin(np.pi * t / d) ** 2

def pop(f=520):
    t = T(0.12); return np.sin(2 * np.pi * f * t * (1 + 2.5 * t)) * np.exp(-t * 30)

def scratch(d=0.22):
    t = T(d); return band(noise(d), 1500, 6000) * np.sin(np.pi * t / d) * (0.6 + 0.4 * np.sin(2 * np.pi * 45 * t))

def slide(f0, f1, d):
    t = T(d); ph = 2 * np.pi * np.cumsum(np.linspace(f0, f1, len(t))) / SR
    return np.sin(ph) * np.sin(np.pi * t / d) ** 0.5

# ---------- music: waltz in A minor, 3/4 ----------
music = np.zeros(N)
beat = 60 / 168
BARS = [(45, [57, 60, 64]), (45, [57, 60, 64]), (50, [57, 62, 65]), (50, [57, 62, 65]), (40, [56, 59, 64]), (40, [56, 62, 64]), (45, [57, 60, 64]), (40, [56, 59, 64])]
TUNE = [[76, 72, 69], [76, None, 72], [77, 74, 69], [77, None, 74], [76, 71, 68], [74, 71, 68], [72, 76, 81], [80, None, 76]]
MUSIC_END = F(783)          # the bed drops out on "¿Y la denuncia?"
t0, bar = 0.0, 0
while t0 < MUSIC_END:
    root, ch = BARS[bar % 8]
    place(music, pluck(root, 0.6), t0, 0.9)
    for b in (1, 2):
        for m in ch: place(music, accordion(m, beat * 0.55), t0 + b * beat, 0.07)
    for b, m in enumerate(TUNE[bar % 8]):
        long = b == 0 and TUNE[bar % 8][1] is None
        if m and t0 + b * beat < MUSIC_END: place(music, accordion(m, beat * (1.9 if long else 0.95)), t0 + b * beat, 0.16)
    t0 += beat * 3; bar += 1
i = int((MUSIC_END - 0.1) * SR); k = int(0.1 * SR)
music[i:i + k] *= np.linspace(1, 0, k); music[i + k:] = 0
# sparse pizzicato while he hesitates, then a soft minor chord for the ending
for j, m in enumerate([57, 60, 63, 60, 56, 59]): place(music, pluck(m, 0.5), F(786) + j * 0.38, 0.6)
for m in (45, 57, 60, 64): place(music, accordion(m, DUR - F(903)), F(903), 0.09)

# ---------- sfx ----------
sfx = np.zeros(N)
for f in (115, 311, 696, 781): place(sfx, whoosh(), F(f), 0.7)                       # scene changes
place(sfx, whoosh(0.9), F(84), 0.6)                                                  # pull back to the tower
for j, f0 in enumerate((1318, 1760, 2093)): place(sfx, bell(f0), F(78) + j * 0.07, 0.5)  # "le pagaron"
place(sfx, thunk(160, 0.2), F(250), 0.8); place(sfx, bell(1568, 0.5, 9), F(251), 0.3)    # official letter
for j, f in enumerate((320, 334, 348)): place(sfx, pop(420 + j * 90), F(f), 0.7)      # dealers pop up
place(sfx, scratch(), F(522), 1.0); place(sfx, scratch(), F(529), 1.0)               # crossing out the plan
place(sfx, slide(1500, 500, 0.9), F(557), 0.18)                                       # hook drops
place(sfx, thunk(220, 0.2), F(590), 0.9); place(sfx, pop(800), F(590), 0.6)           # he bites
place(sfx, thunk(80, 0.35), F(620), 1.0)                                              # briefcase lands
for j in range(7): place(sfx, bell(2400 + 240 * (j % 3), 0.25, 18), F(623) + j * 0.055, 0.25)
place(sfx, scratch(0.3), F(652), 0.5); place(sfx, bell(1976, 1.0), F(655), 0.55)      # bribe
for j in range(9): place(sfx, band(noise(0.16), 100, 1500) * np.exp(-T(0.16) * 22), F(704) + j * (0.34 - j * 0.02), 0.6)  # running / chuffs
wh = T(0.9); toot = sum(np.sin(2 * np.pi * f * wh) for f in (587, 740, 880)) * np.minimum(1, wh / 0.05) * np.clip((0.9 - wh) / 0.2, 0, 1)
place(sfx, toot + band(noise(0.9), 1000, 4000) * 0.4, F(736), 0.22)                   # train whistle
place(sfx, slide(420, 900, 0.22), F(788), 0.3)                                        # "?"
for j, (f0, d) in enumerate([(311, 0.34), (294, 0.34), (277, 0.34), (262, 0.8)]):     # sad trombone
    t = T(d); ph = 2 * np.pi * f0 * t + 0.5 * np.sin(2 * np.pi * 6 * t) * (j == 3)
    tr = sum(np.sin(k * ph) / k for k in range(1, 10)) * np.minimum(1, t / 0.05) * np.clip((d - t) / 0.08, 0, 1)
    place(sfx, band(tr, hi=1300), F(871) + j * 0.36, 0.3)

for name, x in (("music.wav", music), ("sfx.wav", sfx)):
    x = x / np.abs(x).max() * 0.9
    with wave.open(name, "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype(np.int16).tobytes())
print("ok", DUR)
