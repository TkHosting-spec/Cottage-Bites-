"""You're Not Lazy: board timeline + the beats where open-loop cards arrive (situation and explanation acts).
usage: python3 tools/overload_timeline.py <spec.json> <timeline.json> [voice-lines.json]"""
import json, subprocess, sys
args = sys.argv[1:4]
subprocess.run([sys.executable, __file__.replace('overload_timeline', 'board_timeline')] + args + (['0.0'] if len(args) > 2 else []), check=True)
tl = json.load(open(args[1]))
li = lambda t: max(i for i, l in enumerate(tl['lines']) if l['s'] <= t + 1e-6)
tl['intr'] = sorted(round(d['s'] + d['d'] * 0.5, 3) for d in tl['demos'] if li(d['s'] + 0.001) <= 6)
json.dump(tl, open(args[1], 'w'), indent=0)
