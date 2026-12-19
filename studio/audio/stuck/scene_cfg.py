HEADER = '''/* BUSY PEOPLE CAN STILL BE STUCK (@themhos short, The Focus OS). Cryothum-style standard: solid lit objects on one glossy stage,
 * banner stars, one continuous camera with real motion blur, headlines written by the light, a calm human voice. Objects only.
 * A wheel spinning flat out over an empty track; forty envelopes, three calls, a tidied folder; two bars (busy vs productive);
 * a shop on a laptop orbited by little tasks; the product still a dashed outline at midnight; a heap of small tasks beside it;
 * gears turning in place vs one block sliding forward; the one task lifted first; an hourglass poured into chips, then into the one block;
 * the wheel stops and the product is finally made at the end of a filled track. */
'''
T = '''  busy0: wd(0, 'busy', 0.1), day: wd(0, 'day', 0.25), nothing: wd(0, 'nothing', 0.85),
  forty: wd(1, 'forty', 0.1), answered: wd(1, 'answered', 0.25), calls: wd(1, 'calls', 0.45), folder: wd(1, 'folder', 0.7), organised: wd(1, 'organised', 0.9),
  busy2: wd(2, 'busy', 0.3), productive: wd(2, 'productive', 0.45), not: wd(2, 'not', 0.7), same: wd(2, 'same', 0.85),
  shop: wd(3, 'shop', 0.25), reply: wd(3, 'reply', 0.4), font: wd(3, 'font', 0.55), files: wd(3, 'files', 0.7), idea: wd(3, 'idea', 0.95),
  midnight: wd(4, 'midnight', 0.15), product: wd(4, 'product', 0.4), isnt: wd(4, "isn't", 0.85), made: wd(4, 'made', 0.95),
  stuff: wd(5, 'stuff', 0.95),
  tasks: wd(6, 'tasks', 0.1), move: wd(6, 'move', 0.7), forward: wd(6, 'forward', 0.9),
  pick: wd(7, 'pick', 0.4), task: wd(7, 'task', 0.5), first: wd(7, 'first', 0.8), hours: wd(7, 'hours', 0.95),
  barely: wd(8, 'barely', 0.85), matters: wd(8, 'matters', 0.95),
  busy9: wd(9, 'busy', 0.4), measure2: wd(9, 'measure#2', 0.6), moved: wd(9, 'moved', 0.95),'''
FAR_NAME = 'out-of-focus little gears drifting in the dark'
FAR = """    // far gears drifting in the dark (a few lit)
    g.globalAlpha = (d.blue ? 0.3 : 0.16) * fa;
    g.beginPath(); for (let i = 0; i < 16; i++) { const a0 = (i / 16) * Math.PI * 2, rr = i % 2 ? w * 0.26 : w * 0.31; g.arc(0, 0, rr, a0, a0 + Math.PI / 8); } g.closePath();
    g.fillStyle = d.blue ? D.K.glow : D.K.line; g.fill();
    g.beginPath(); g.arc(0, 0, w * 0.1, 0, Math.PI * 2); g.fillStyle = D.K.bg; g.fill();
    g.globalAlpha = 1;"""
CAPS = '''  {lines: [line(2, [['Not', 'not'], ['the', 'the']]), line(2, [['same', 'same'], ['thing.', 'thing']])], accent: ['same'], out: LE(2) + 0.15, y: 240, Z: 108},
  {lines: [line(4, [['Still', 'still'], ["isn't", "isn't"], ['made.', 'made']])], accent: ['made.'], out: LE(4) + 0.15, y: 260, Z: 116},
  {lines: [line(6, [['Move', 'move'], ['you', 'you']]), line(6, [['forward.', 'forward']])], accent: ['forward.'], out: LE(6) + 0.15, y: 240, Z: 108},
  {lines: [line(7, [['The', 'the#2'], ['one', 'one'], ['task.', 'task']])], accent: ['one'], out: LE(7) + 0.15, y: 260, Z: 116},
  {lines: [line(9, [['Measure', 'measure#2'], ['what', 'what']]), line(9, [['moved.', 'moved']])], accent: ['moved.'], out: AT - 0.35, y: 240, Z: 108},'''
FLY = 'X9 + 180, -400'
