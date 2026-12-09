"""Word times for THE PRICE OF LOOKING SUCCESSFUL without a speech model (no model download here).
Each paced line is split at its punctuation; the line's longest internal pauses (silencedetect) are matched to those breaks,
and inside each phrase the words share the time by syllable weight. Accurate to about a tenth of a second.
Usage: python3 tools/looking_words.py <voice.wav> <lines.json> <timeline_lines.json> <out_words.json>"""
import json, re, subprocess, sys
wav, lines_p, tl_p, out = sys.argv[1:5]
L, T = json.load(open(lines_p)), json.load(open(tl_p))
def syl(w):
    w = re.sub(r'[^a-z]', '', w.lower()) or 'a'
    n = len(re.findall(r'[aeiouy]+', w)) - (1 if w.endswith('e') and not w.endswith('le') and len(w) > 2 else 0)
    return max(1, n) + 0.35
res = []
for text, (s, e) in zip(L, T):
    o = subprocess.run(['ffmpeg', '-ss', f'{s}', '-to', f'{e}', '-i', wav, '-af', 'silencedetect=n=-36dB:d=0.07', '-f', 'null', '-'], capture_output=True, text=True).stderr
    st = [float(x) for x in re.findall(r'silence_start: ([\d.]+)', o)]
    en = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', o)]
    gaps = [(b - a, a, b) for a, b in zip(st, en) if a > 0.05 and b < (e - s) - 0.05]
    words = text.split()
    wt = [syl(w) for w in words]; cum = [sum(wt[:i + 1]) / sum(wt) for i in range(len(words))]
    brk = [i for i, w in enumerate(words[:-1]) if re.search(r'[.,?!]$', w)]  # a break after word i
    speech = (e - s) - sum(g[0] for g in gaps)
    def exp_t(i):  # where the break after word i should fall, if speech were even
        tgt, acc, last = cum[i] * speech, 0.0, 0.0
        for d, a, b in gaps:
            if a - last + acc >= tgt: break
            acc += a - last; last = b
        return last + (tgt - acc)
    from itertools import combinations
    best, use = 1e9, []
    for combo in combinations(range(len(gaps)), min(len(brk), len(gaps))):
        c = sum(abs((gaps[g][1] + gaps[g][2]) / 2 - exp_t(i)) - 0.8 * gaps[g][0] for g, i in zip(combo, brk))
        if c < best: best, use = c, [gaps[g] for g in combo]
    brk = brk[:len(use)]
    bounds, cur = [], 0.0
    for (d, a, b) in use: bounds.append((cur, a)); cur = b
    bounds.append((cur, e - s))
    phr, k = [], 0
    for j, i in enumerate(brk + [len(words) - 1]): phr.append(words[k:i + 1]); k = i + 1
    line = []
    for ws, (a, b) in zip(phr, bounds):
        inner = [g for g in gaps if g[1] >= a and g[2] <= b and g not in use]
        segs, cur2 = [], a  # speech-only pieces of this phrase
        for d, ga, gb in inner: segs.append((cur2, ga)); cur2 = gb
        segs.append((cur2, b)); sp = sum(y - x for x, y in segs)
        def at(u):  # speech fraction -> time
            r = u * sp
            for x, y in segs:
                if r <= y - x + 1e-9: return x + r
                r -= y - x
            return b
        w2 = [syl(w) for w in ws]; tot = sum(w2); acc = 0.0
        for w, x in zip(ws, w2):
            line.append([w, round(s + at(acc / tot), 3), round(s + at((acc + x) / tot), 3)]); acc += x
    res.append(line)
    print(f'{s:6.2f} {len(brk)} breaks / {len(gaps)} pauses :', ' '.join(f'{w}@{a:.2f}' for w, a, _ in line[:4]), '...')
json.dump(res, open(out, 'w'))
