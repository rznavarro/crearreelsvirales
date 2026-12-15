#!/usr/bin/env python3
"""Big burned-in captions:  python3 captions.py script.txt work/words.json out/captions.ass

The TEXT comes from the script (never from speech recognition); only the TIMES come from words.json.
Words the recognizer heard differently are spread over the gap between their matched neighbours.
"""
import difflib, json, re, sys, unicodedata

def norm(w):
    w = "".join(c for c in unicodedata.normalize("NFD", w.lower()) if not unicodedata.combining(c))
    return re.sub(r"[^a-z0-9]", "", w)

script_path, words_path, out = sys.argv[1:4]
words = open(script_path, encoding="utf-8").read().split()
heard = json.load(open(words_path, encoding="utf-8"))
times = [None] * len(words)
sm = difflib.SequenceMatcher(a=[norm(w) for w in words], b=[norm(h["w"]) for h in heard], autojunk=False)
for i, j, n in sm.get_matching_blocks():
    for k in range(n): times[i + k] = [heard[j + k]["s"], heard[j + k]["e"]]
i = 0
while i < len(words):                       # fill the unmatched runs, proportionally to word length
    if times[i]: i += 1; continue
    k = i
    while k < len(words) and not times[k]: k += 1
    a = times[i - 1][1] if i else 0.0
    b = times[k][0] if k < len(words) else heard[-1]["e"]
    lens = [len(norm(w)) + 1 for w in words[i:k]]; t = a
    for m, L in zip(range(i, k), lens):
        d = (b - a) * L / sum(lens); times[m] = [t, t + d]; t += d
    i = k

# groups of up to 3 words (max 18 characters), broken at punctuation
groups, cur = [], []
for idx, w in enumerate(words):
    if cur and len(" ".join(words[x] for x in cur + [idx])) > 18: groups.append(cur); cur = []
    cur.append(idx)
    if len(cur) == 3 or re.search(r"[.,:;?!]$", w): groups.append(cur); cur = []
if cur: groups.append(cur)

def ts(t):
    cs = int(round(t * 100)); return f"{cs // 360000}:{cs // 6000 % 60:02d}:{cs // 100 % 60:02d}.{cs % 100:02d}"

head = """[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, OutlineColour, BackColour, Bold, Outline, Shadow, Alignment, MarginL, MarginR, MarginV
Style: Big,Arial Black,86,&H00FFFFFF,&H00231520,&H80000000,0,9,3,5,60,60,0

[Events]
Format: Layer, Start, End, Style, Text
"""
lines = []
for g, grp in enumerate(groups):
    end_of_group = times[grp[-1]][1] + 0.25
    if g + 1 < len(groups): end_of_group = min(end_of_group, times[groups[g + 1][0]][0])
    for n, idx in enumerate(grp):
        a = times[idx][0]; b = times[grp[n + 1]][0] if n + 1 < len(grp) else end_of_group
        text = " ".join(("{\\c&H3FD2FF&}" + words[x].upper() + "{\\c&HFFFFFF&}") if x == idx else words[x].upper() for x in grp)
        lines.append(f"Dialogue: 0,{ts(a)},{ts(max(b, a + 0.05))},Big,{{\\pos(540,1560)}}{text}")
open(out, "w", encoding="utf-8").write(head + "\n".join(lines) + "\n")
print(f"{len(lines)} caption events -> {out}")
