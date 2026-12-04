"""Why Time Feels Faster As You Get Older: board timeline (clean early-series look: no interruption cards).
usage: python3 tools/timefast_timeline.py <spec.json> <timeline.json> [voice-lines.json]"""
import json, subprocess, sys
args = sys.argv[1:4]
subprocess.run([sys.executable, __file__.replace('timefast_timeline', 'board_timeline')] + args + (['0.0'] if len(args) > 2 else []), check=True)
tl = json.load(open(args[1]))
tl['intr'] = []
json.dump(tl, open(args[1], 'w'), indent=0)
