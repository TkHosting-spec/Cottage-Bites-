"""Timeline for the board-style shorts (Approval Trap / Good Enough / First Hour engine).
usage: python3 tools/board_timeline.py <spec.json> <out timeline.json> [voice-lines.json] [offset]
spec: [[headline, pill, [demo ids]], ...]. With voice line timings ([[start,end],...] of the house-paced VO),
each headline spans its line and the demos split it; the last line holds 1.2 s before the crown end card."""
import json, sys
spec = json.load(open(sys.argv[1])); out = sys.argv[2]
off = float(sys.argv[4]) if len(sys.argv) > 4 else 0.25
if len(sys.argv) > 3:
    tim = json.load(open(sys.argv[3]))
else:  # estimate from word counts at ~145 wpm
    t, tim = 0.0, []
    for h, _, _ in spec:
        d = max(2.0, len(h.replace('|', ' ').split()) / 145 * 60 + 0.6); tim.append([t, t + d - 0.2]); t += d
lines, demos = [], []
fxs = ['glitch', 'wipe', 'flip', 'blur']
for i, ((h, pill, ds), (a, b)) in enumerate(zip(spec, tim)):
    s = 0 if i == 0 else a + off - 0.12
    e = (tim[i + 1][0] + off - 0.12) if i + 1 < len(tim) else b + off + 1.2
    lines.append(dict(s=round(s, 3), e=round(e, 3), head=h, pill=pill, demos=ds))
    for j, dn in enumerate(ds):
        demos.append(dict(s=round(s + (e - s) * j / len(ds), 3), d=round((e - s) / len(ds), 3), id=dn))
for i, dm in enumerate(demos): dm['fx'] = 'pop' if i % 2 == 0 else fxs[(i // 2) % 4]
brand = lines[-1]['e']
json.dump(dict(duration=round(brand + 3.1, 3), brand=brand, lines=lines, demos=demos), open(out, 'w'), indent=0)
print(f'{len(demos)} visuals, brand {brand:.2f}s, total {brand + 3.1:.2f}s')
