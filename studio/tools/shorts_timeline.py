"""Shared: fit weighted shot lists into narration windows and write a timeline.json."""
import json, pathlib

def build(sections, captions, out_rel):
    shots = []
    for a, b, lst in sections:
        lst = [x if len(x) == 4 else (*x, '') for x in lst]
        tot = sum(x[1] for x in lst)
        t = a
        for i, (sc, w, tr, v) in enumerate(lst):
            t1 = b if i == len(lst) - 1 else round(t + (b - a) * w / tot, 3)
            shots.append({'t0': round(t, 3), 't1': t1, 'scene': sc, 'v': v, 'tr': tr})
            t = t1
    for i in range(1, len(shots)):
        assert shots[i]['tr'] != shots[i - 1]['tr'] or shots[i]['tr'] == 'cut', (i, shots[i])
    durs = [s['t1'] - s['t0'] for s in shots]
    out = pathlib.Path(__file__).resolve().parent.parent / out_rel
    out.write_text(json.dumps({'duration': 70, 'shots': shots, 'captions': captions}, indent=1))
    print(len(shots), 'shots; mean %.2fs min %.2fs max %.2fs' % (sum(durs) / len(durs), min(durs), max(durs)))
