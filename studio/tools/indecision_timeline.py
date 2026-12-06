"""Your Indecision Is Expensive: board timeline + the house ending split + an extra hold
so the final message lands before the crown card.
usage: python3 tools/indecision_timeline.py <spec.json> <timeline.json> <voice-lines.json>"""
import json, subprocess, sys
args = sys.argv[1:4]
subprocess.run([sys.executable, __file__.replace('indecision_timeline', 'board_timeline')] + args + ['0.0'], check=True)
tl = json.load(open(args[1]))
tl['intr'] = []
tl['split'] = json.load(open(args[2].replace('.json', '-split.json')))['split']
HOLD = 0.8  # 55 s cut (client)
tl['lines'][-1]['e'] = round(tl['lines'][-1]['e'] + HOLD, 3); tl['demos'][-1]['d'] = round(tl['demos'][-1]['d'] + HOLD, 3)
tl['brand'] = round(tl['brand'] + HOLD, 3); tl['duration'] = round(tl['duration'] + HOLD, 3)
json.dump(tl, open(args[1], 'w'), indent=0)
print(f"with hold: brand {tl['brand']:.2f}s, total {tl['duration']:.2f}s, split {tl['split']:.2f}s")
