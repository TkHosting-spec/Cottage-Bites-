"""You're Getting In Your Own Way: board timeline + the schedule of excuse cards that pile up around the frame.
usage: python3 tools/interrupt_timeline.py <spec.json> <timeline.json> [voice-lines.json]"""
import json, subprocess, sys
args = sys.argv[1:4]
subprocess.run([sys.executable, __file__.replace('sabotage_timeline', 'board_timeline')] + args + (['0.0'] if len(args) > 2 else []), check=True)
tl = json.load(open(args[1]))
SKIP = {'target', 'lockon'}
li = lambda t: max(i for i, l in enumerate(tl['lines']) if l['s'] <= t + 1e-6)
intr = []
for j, d in enumerate(tl['demos']):
    q = li(d['s'] + 0.001)
    if 1 <= q <= 7 and d['id'] not in SKIP:
        intr.append(round(d['s'] + d['d'] * 0.5, 3))
        if q in (5, 6, 7): intr.append(round(d['s'] + d['d'] * 0.16, 3))
tl['intr'] = sorted(intr)
json.dump(tl, open(args[1], 'w'), indent=0)
print(len(intr), 'interruptions')
