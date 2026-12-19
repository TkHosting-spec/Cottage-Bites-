HEADER = '''/* DISCIPLINE HAS A BEDTIME (@themhos short, Morning Mastery). Cryothum-style standard: solid lit objects on one glossy stage,
 * banner stars, one continuous camera with real motion blur, headlines written by the light, a calm human voice. Objects only.
 * A phone with three alarms that turns into a feed at midnight; snooze, snooze, snooze; pushing on an empty battery; a clock that
 * winds back from five to eleven; tomorrow's battery draining into tonight's; tomorrow collecting; the phone face down on the
 * nightstand; a set bedtime, a phone charging away, tomorrow's things laid out; a night left alone that fills the battery; dawn. */
'''
T = '''  alarms: wd(0, 'alarms', 0.25), scroll: wd(0, 'scroll', 0.7), midnight: wd(0, 'midnight', 0.9),
  five: wd(1, 'five', 0.1), snooze1: wd(1, 'snooze', 0.5), snooze2: wd(1, 'snooze#2', 0.7), snooze3: wd(1, 'snooze#3', 0.9),
  discipline: wd(2, 'discipline', 0.85),
  eleven: wd(3, 'eleven', 0.8), night: wd(3, 'night', 0.9),
  job: wd(4, 'job', 0.2), studying: wd(4, 'studying', 0.3), own: wd(4, 'own', 0.5), late: wd(4, 'late', 0.65), borrows: wd(4, 'borrows', 0.75),
  collects: wd(5, 'collects', 0.8),
  putting: wd(6, 'putting', 0.75), down: wd(6, 'down', 0.95),
  bedtime: wd(7, 'bedtime', 0.1), charging: wd(7, 'charging', 0.35), laid: wd(7, 'laid', 0.8),
  stop: wd(8, 'stop', 0.6),
  evenings: wd(9, 'evenings', 0.25), mornings: wd(9, 'mornings', 0.6), start: wd(9, 'start', 0.95),'''
FAR_NAME = 'out-of-focus little clocks drifting in the dark'
FAR = """    // far clock faces drifting in the dark (a few lit)
    g.globalAlpha = (d.blue ? 0.3 : 0.16) * fa;
    g.beginPath(); g.arc(0, 0, w * 0.3, 0, Math.PI * 2); g.strokeStyle = d.blue ? D.K.glow : D.K.line; g.lineWidth = w * 0.04; g.stroke();
    g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -w * 0.2); g.moveTo(0, 0); g.lineTo(w * 0.13, w * 0.05); g.stroke();
    g.globalAlpha = 1;"""
CAPS = '''  {lines: [line(1, [['Snooze.', 'snooze#3']])], accent: ['Snooze.'], out: LE(1) + 0.15, y: 260, Z: 116},
  {lines: [line(3, [['It', 'it#2'], ['failed', 'failed']]), line(3, [['at', 'at#2'], ['eleven.', 'eleven']])], accent: ['eleven.'], out: LE(3) + 0.15, y: 240, Z: 108},
  {lines: [line(6, [['Putting', 'putting'], ['the', 'the#2']]), line(6, [['phone', 'phone'], ['down.', 'down']])], accent: ['down.'], out: LE(6) + 0.15, y: 240, Z: 108},
  {lines: [line(8, [['Out', 'out'], ['of', 'of'], ['tonight.', 'tonight']])], accent: ['tonight.'], out: LE(8) + 0.15, y: 260, Z: 116},
  {lines: [line(9, [['Master', 'master'], ['your', 'your']]), line(9, [['evenings.', 'evenings']])], accent: ['evenings.'], out: AT - 0.35, y: 240, Z: 108},'''
FLY = 'X9, -330'
