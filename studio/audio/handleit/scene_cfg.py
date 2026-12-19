HEADER = '''/* PREPARE TO HANDLE IT (@themhos short, Self-Sabotage). Cryothum-style standard: solid lit objects on one glossy stage, banner
 * stars, one continuous camera with real motion blur, headlines written by the light, a calm human voice. Objects only.
 * A shelf holding a shop front, money and a dumbbell, rising onto turning cogs; a finish-line tape that drops while more finish lines
 * light up behind it; ten envelopes into a tray, boxes stacking, a wobbling gauge, a signpost sprouting arms; glass steps rising, each
 * carrying a hanging block; a dumbbell lifting in rhythm while a week of days is kept; a rocket that stalls and a warm lamp switching
 * on; a scale tipped by a heavy block; cogs meshing and a wall going up brick by brick; a light edging toward a trophy and backing
 * off; the shelf of wants again, now held steady by turning cogs. */
'''
T = '''  business: wd(0, 'business', 0.15), money: wd(0, 'money', 0.3), body: wd(0, 'body', 0.5), thought: wd(0, 'thought', 0.7), keep: wd(0, 'keep', 0.9),
  first: wd(1, 'first', 0.1), finish: wd(1, 'finish', 0.6), it: wd(1, 'it', 0.9), isnt: wd(1, "isn't", 0.95),
  ten: wd(2, 'ten', 0.05), inboxes: wd(2, 'inboxes', 0.3), orders: wd(2, 'orders', 0.45), money2: wd(2, 'money', 0.6), decisions: wd(2, 'decisions', 0.75),
  every: wd(3, 'every', 0.35), jobs: wd(3, 'jobs', 0.8), attached: wd(3, 'attached', 0.9),
  keeping: wd(4, 'keeping', 0.6), habits: wd(4, 'habits', 0.85),
  stall: wd(5, 'stall', 0.25), right: wd(5, 'right', 0.3), off: wd(5, 'off', 0.55), delay: wd(5, 'delay', 0.65), go: wd(5, 'go', 0.8), safe: wd(5, 'safe', 0.95),
  laziness: wd(6, 'laziness', 0.2), asks: wd(6, 'asks', 0.75), more: wd(6, 'more', 0.85),
  coming: wd(7, 'coming', 0.35), ready: wd(7, 'ready', 0.5), early: wd(7, 'early', 0.6), simple: wd(7, 'simple', 0.75), systems: wd(7, 'systems', 0.8), better: wd(7, 'better', 0.9),
  failing: wd(8, 'failing', 0.3), succeeding: wd(8, 'succeeding', 0.75), ask: wd(8, 'ask', 0.9), you8: wd(8, 'you#3', 0.98),
  want: wd(9, 'want', 0.5), prepare2: wd(9, 'prepare#2', 0.7), handle: wd(9, 'handle', 0.9), it9: wd(9, 'it', 0.97),'''
FAR_NAME = 'out-of-focus little cogs drifting in the dark'
FAR = """    // far cogs drifting in the dark (a few lit)
    g.globalAlpha = (d.blue ? 0.3 : 0.15) * fa;
    g.beginPath(); g.arc(0, 0, w * 0.3, 0, Math.PI * 2); g.fillStyle = d.blue ? D.K.glow : D.K.line; g.fill();
    g.globalAlpha *= 0.6; for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; g.fillRect(Math.cos(a) * w * 0.32 - w * 0.05, Math.sin(a) * w * 0.32 - w * 0.05, w * 0.1, w * 0.1); }
    g.globalAlpha = 1;"""
CAPS = '''  {lines: [line(0, [['What', 'what'], ['it', 'it'], ['takes', 'takes']]), line(0, [['to', 'to'], ['keep', 'keep'], ['them?', 'them']])], accent: ['keep'], out: LE(0) + 0.15, y: 240, Z: 108},
  {lines: [line(1, [['It', 'it'], ["isn't.", "isn't"]])], accent: ["isn't."], out: LE(1) + 0.15, y: 260, Z: 116},
  {lines: [line(3, [['New', 'new'], ['jobs', 'jobs']]), line(3, [['attached.', 'attached']])], accent: ['attached.'], out: LE(3) + 0.15, y: 240, Z: 108},
  {lines: [line(6, [['The', 'the'], ['next', 'next'], ['level', 'level']]), line(6, [['asks', 'asks'], ['more.', 'more']])], accent: ['more.'], out: LE(6) + 0.15, y: 240, Z: 108},
  {lines: [line(9, [['Prepare', 'prepare#2'], ['to', 'to#2']]), line(9, [['handle', 'handle'], ['it.', 'it']])], accent: ['handle', 'it.'], out: AT - 0.35, y: 240, Z: 108},'''
FLY = 'X9 - 20, -480'
