"""Millions Are Made in the Middle: board timeline + glitch beats only in the "can't find each other" lines (2-3),
and the time the last line's second sentence starts (headline switches there).
usage: python3 tools/middle_timeline.py <spec.json> <timeline.json> <voice-lines.json>"""
import json, subprocess, sys
args = sys.argv[1:4]
subprocess.run([sys.executable, __file__.replace('middle_timeline', 'board_timeline')] + args + ['0.0'], check=True)
tl = json.load(open(args[1]))
li = lambda t: max(i for i, l in enumerate(tl['lines']) if l['s'] <= t + 1e-6)
tl['intr'] = sorted(round(d['s'] + d['d'] * 0.5, 3) for d in tl['demos'] if 2 <= li(d['s'] + 0.001) <= 3)
tl['split'] = json.load(open(args[2].replace('.json', '-split.json')))['split']
json.dump(tl, open(args[1], 'w'), indent=0)
