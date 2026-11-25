"""Zero-Decision Living — THE COST OF OVERTHINKING: shot list → src/zerodecision/timeline.json.
Each narration window is filled by its shots, durations scaled from relative weights so every section lands exactly on
the script timings. Transitions are varied deliberately (no two identical in a row)."""
import json, pathlib

SECTIONS = [
    (0, 9, [('alarm', 0.8, 'none'), ('wake', 0.85, 'whipY'), ('fork', 0.8, 'iris'), ('split', 1.0, 'wipe'), ('crosswalk', 0.8, 'whipX'),
            ('thought', 0.8, 'zoom'), ('battery', 0.8, 'cut'), ('drain', 0.85, 'slide'), ('doorway', 0.8, 'flash'), ('title', 1.5, 'zoom')]),
    (9, 19, [('wardrobe', 0.7, 'whipX'), ('mirror', 0.7, 'cut'), ('fridge', 0.8, 'whipY'), ('menu', 0.7, 'wipe'), ('studentDesk', 0.8, 'whipX'),
             ('taskCards', 0.8, 'cut'), ('calendar', 0.8, 'slide'), ('phoneCheck', 0.75, 'whipX'), ('nowLater', 0.8, 'flash'), ('laptopOpen', 0.8, 'iris'),
             ('snooze', 0.8, 'whipY'), ('loopWalk', 0.8, 'cut'), ('chairSpin', 0.75, 'zoom')]),
    (19, 30, [('decisionTree', 0.9, 'flash'), ('hesitate', 0.8, 'cut'), ('reconsider', 0.8, 'whipX'), ('delay', 0.85, 'whipY'), ('unfinished', 0.8, 'wipe'),
              ('sunArc', 0.9, 'iris'), ('trainMissed', 0.9, 'whipX'), ('maze', 0.8, 'zoom'), ('gears', 0.8, 'cut'), ('weight', 0.85, 'slide'),
              ('prepVsProgress', 0.9, 'wipe'), ('buried', 0.95, 'whipY'), ('deskPile', 0.85, 'zoom')]),
    (30, 41, [('conveyor', 0.9, 'cut'), ('loopRing', 0.9, 'iris'), ('wipeClean', 0.85, 'flash'), ('eliminate', 1.1, 'cut'), ('funnel', 0.85, 'whipY'),
              ('untangle', 0.9, 'wipe'), ('clearDesk', 0.95, 'zoom'), ('nightPlan', 0.9, 'slide'), ('lockRule', 0.9, 'whipX'), ('modes', 0.85, 'iris'),
              ('switchboard', 0.9, 'cut'), ('timeBlock', 1.0, 'whipY')]),
    (41, 53, [('clothesNight', 0.95, 'iris'), ('morningRing', 1.0, 'whipX'), ('notebook', 1.0, 'wipe'), ('priorityStack', 1.0, 'cut'), ('weekPlan', 1.0, 'whipY'),
              ('mealPrep', 1.0, 'slide'), ('workspacePrep', 1.0, 'whipX'), ('systemCards', 1.2, 'zoom'), ('dominos', 0.95, 'cut'), ('weekTicks', 0.95, 'wipe'),
              ('doorReady', 0.9, 'whipY'), ('sunroomStart', 1.1, 'iris')]),
    (53, 63, [('counterDrop', 1.0, 'flash'), ('batteryFull', 0.75, 'cut'), ('sprint', 0.85, 'whipX'), ('typing', 0.8, 'wipe'), ('study', 0.8, 'whipY'),
              ('lift', 0.8, 'cut'), ('easel', 0.8, 'iris'), ('cyclist', 0.95, 'whipX'), ('growth', 0.85, 'zoom'), ('stairs', 0.85, 'slide'),
              ('cascade', 0.8, 'whipY'), ('splitAct', 0.95, 'wipe')]),
    (63, 70, [('negotiate', 0.85, 'flash'), ('scale', 0.85, 'cut'), ('simplify', 0.8, 'iris'), ('walkForward', 1.25, 'zoom'), ('finale', 3.25, 'flash')]),
]

# key-phrase captions: [t0, t1, text, accent words, y] — placed clear of each shot's own type
CAPTIONS = [
    [3.3, 5.0, 'HOW MUCH ENERGY', ['ENERGY'], 300],
    [5.0, 7.3, 'SIMPLY DECIDING', ['DECIDING'], 1600],
    [9.0, 10.4, 'WHAT TO WEAR.', ['WEAR.'], 1640],
    [10.4, 11.9, 'WHAT TO EAT.', ['EAT.'], 300],
    [12.0, 14.5, 'WHICH TASK TO START.', ['START.'], 1620],
    [14.6, 16.4, 'NOW', ['NOW'], 1480],
    [16.5, 18.9, 'OR LATER?', ['LATER?'], 300],
    [19.9, 20.8, 'HESITATE.', ['HESITATE.'], 300],
    [20.8, 21.6, 'RECONSIDER.', ['RECONSIDER.'], 1620],
    [21.6, 22.6, 'DELAY.', ['DELAY.'], 1500],
    [27.7, 30.0, 'THE WORK THAT ACTUALLY MATTERS', ['MATTERS'], 300],
    [31.0, 33.4, 'ENDLESS DECISIONS', ['DECISIONS'], 1620],
    [35.4, 37.2, 'ELIMINATE', ['ELIMINATE'], 300],
    [38.4, 41.0, 'MADE REPEATEDLY', ['REPEATEDLY'], 1640],
    [41.0, 42.9, 'CREATE ROUTINES.', ['ROUTINES.'], 1640],
    [43.6, 45.8, 'PRIORITIES, IN ADVANCE.', ['ADVANCE.'], 1640],
    [47.5, 49.4, 'SIMPLE SYSTEMS', ['SYSTEMS'], 300],
    [50.8, 53.0, 'EVERY DAY.', ['EVERY', 'DAY.'], 300],
    [54.4, 56.2, 'FEWER DECISIONS', ['FEWER'], 300],
    [56.4, 58.6, 'MORE ENERGY', ['ENERGY'], 300],
    [60.4, 62.9, 'EXECUTION.', ['EXECUTION.'], 300],
    [63.0, 64.6, 'STOP NEGOTIATING.', ['STOP'], 300],
    [64.6, 65.8, 'SIMPLIFY YOUR LIFE,', ['SIMPLIFY'], 300],
    [65.8, 66.75, 'THEN GET MOVING.', ['MOVING.'], 300],
]

shots = []
for a, b, lst in SECTIONS:
    tot = sum(w for _, w, _ in lst)
    t = a
    for i, (sc, w, tr) in enumerate(lst):
        t1 = b if i == len(lst) - 1 else round(t + (b - a) * w / tot, 3)
        shots.append({'t0': round(t, 3), 't1': t1, 'scene': sc, 'v': '', 'tr': tr})
        t = t1
for i in range(1, len(shots)):
    assert shots[i]['tr'] != shots[i - 1]['tr'] or shots[i]['tr'] == 'cut', (i, shots[i])
durs = [s['t1'] - s['t0'] for s in shots]
out = pathlib.Path(__file__).resolve().parent.parent / 'src/zerodecision/timeline.json'
out.write_text(json.dumps({'duration': 70, 'shots': shots, 'captions': CAPTIONS}, indent=1))
print(len(shots), 'shots; mean %.2fs min %.2fs max %.2fs' % (sum(durs) / len(durs), min(durs), max(durs)))
