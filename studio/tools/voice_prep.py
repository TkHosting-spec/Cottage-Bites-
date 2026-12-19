"""Turn a raw Manus voiceover into the house-paced voice + per-word timings for a short.
usage: python3 tools/voice_prep.py <proj> <script.md section name> [atempo=1.12]
needs audio/<proj>/<proj>.mp3, raw.json (line spans), words-raw.json (whisper words), gaps.json (gap after each line)
writes audio/<proj>/paced.wav, paced.json, words.json and src/<proj>/lines.json, timeline_lines.json, words.json"""
import difflib, json, os, re, subprocess, sys
proj, md = sys.argv[1], sys.argv[2]
tempo = sys.argv[3] if len(sys.argv) > 3 else '1.12'
A, S = f'audio/{proj}', f'src/{proj}'
os.makedirs(S, exist_ok=True)
txt = open(md).read()
body = re.search(rf'## {proj} — .*?\n(.*?)(?=\n## |\Z)', txt, re.S).group(1)
lines = [re.sub(r'^\d+\. ', '', l) for l in body.strip().split('\n') if re.match(r'\d+\. ', l)]
json.dump(lines, open(f'{S}/lines.json', 'w'), indent=1, ensure_ascii=False)
subprocess.run(['python3', 'tools/looking2_pace.py', f'{A}/{proj}.mp3', f'{A}/raw.json', tempo, f'{A}/paced.wav', f'{A}/paced.json', f'{A}/gaps.json'], check=True)
raw, paced, wr = json.load(open(f'{A}/raw.json')), json.load(open(f'{A}/paced.json')), json.load(open(f'{A}/words-raw.json'))
norm = lambda w: re.sub(r'[^a-z0-9]', '', w.lower())
out = []
for li, ((rs, re_), (ps, pe), line) in enumerate(zip(raw, paced, lines)):
    ww = [w for w in wr if rs - 0.15 <= (w[1] + w[2]) / 2 <= re_ + 0.15]
    toks = line.split()
    m = difflib.SequenceMatcher(None, [norm(t) for t in toks], [norm(w[0]) for w in ww], autojunk=False)
    tmap = {}
    for a, b, n in m.get_matching_blocks():
        for k in range(n): tmap[a + k] = ww[b + k][1]
    # fill unmatched tokens by interpolation
    known = sorted(tmap.items())
    res = []
    for i, t in enumerate(toks):
        if i in tmap: tr = tmap[i]
        else:
            lo = max([(k, v) for k, v in known if k < i], default=(-1, rs))
            hi = min([(k, v) for k, v in known if k > i], default=(len(toks), re_))
            tr = lo[1] + (hi[1] - lo[1]) * (i - lo[0]) / (hi[0] - lo[0])
        tp = ps + (tr - rs) / max(1e-6, re_ - rs) * (pe - ps)
        res.append([t, round(tp, 3), 0])
    out.append(res)
json.dump(out, open(f'{A}/words-lin.json', 'w'))
subprocess.run(['python3', 'tools/snapwords.py', f'{A}/words-lin.json', f'{A}/paced.json', f'{A}/paced.wav', f'{A}/words.json'], check=True)
for f in ('words.json',): subprocess.run(['cp', f'{A}/{f}', f'{S}/{f}'])
subprocess.run(['cp', f'{A}/paced.json', f'{S}/timeline_lines.json'])
print('paced end', paced[-1][1])
