"""You Are What You Repeatedly Do (calm, no glitch beats): board timeline + glitch beats only on the 'it was just how money worked' line (0).
usage: python3 tools/repeat2_timeline.py <spec.json> <timeline.json> <voice-lines.json>"""
import json, subprocess, sys
args = sys.argv[1:4]
subprocess.run([sys.executable, __file__.replace('repeat2_timeline', 'board_timeline')] + args + ['0.0'], check=True)
tl = json.load(open(args[1]))
li = lambda t: max(i for i, l in enumerate(tl['lines']) if l['s'] <= t + 1e-6)
tl['intr'] = sorted(round(d['s'] + d['d'] * 0.5, 3) for d in tl['demos'] if False)
json.dump(tl, open(args[1], 'w'), indent=0)
