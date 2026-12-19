HEADER = '''/* CHOOSE YOUR CIRCLE CAREFULLY (@themhos short, Millionaire Mindset). Cryothum-style standard: solid lit objects on one glossy
 * stage, banner stars, one continuous camera with real motion blur, headlines written by the light, a calm human voice. Objects only:
 * glass beads on stands stand in for the people around you, a small star for you. A paper plane crumpling inside a grey ring; three
 * beads and their quote bubbles; a door closing while the star shrinks; a ring of beads around a plinth where clay is being shaped;
 * a lit ring passing light ribbons between beads; telescopes tilting up; tethers that do not have to pull; an hourglass and a ballot
 * box taking only some cards; a mirror slowly turning grey; a lit ring rising with the star. */
'''
T = '''  wrong: wd(0, 'wrong', 0.15), idea: wd(0, 'idea', 0.45), turn: wd(0, 'turn', 0.8), joke: wd(0, 'joke', 0.95),
  who: wd(1, 'who', 0.1), just: wd(1, 'just', 0.45), here: wd(1, 'here', 0.8),
  stop: wd(2, 'stop', 0.25), goals: wd(2, 'goals', 0.45), shrinking: wd(2, 'shrinking', 0.9), them: wd(2, 'them', 0.97),
  people: wd(3, 'people', 0.3), shape: wd(3, 'shape', 0.5), normal: wd(3, 'normal', 0.95),
  opposite: wd(4, 'opposite', 0.1), talk: wd(4, 'talk', 0.35), learned: wd(4, 'learned', 0.65), seriously: wd(4, 'seriously', 0.95),
  aiming: wd(5, 'aiming', 0.15), higher: wd(5, 'higher', 0.25), what: wd(5, 'what', 0.8), do5: wd(5, 'do', 0.95),
  everyone: wd(6, 'everyone', 0.65), want6: wd(6, 'want', 0.8),
  time: wd(7, 'time', 0.5), opinion: wd(7, 'opinion', 0.85),
  notice: wd(8, 'notice', 0.6), normal8: wd(8, 'normal', 0.9),
  choose: wd(9, 'choose', 0.15), standards: wd(9, 'standards', 0.7), yours: wd(9, 'yours', 0.97),'''
FAR_NAME = 'out-of-focus glass beads drifting in the dark'
FAR = """    // far glass beads drifting in the dark (a few lit)
    g.globalAlpha = (d.blue ? 0.32 : 0.16) * fa;
    g.beginPath(); g.arc(0, 0, w * 0.3, 0, Math.PI * 2); g.fillStyle = d.blue ? D.K.glow : D.K.line; g.fill();
    g.globalAlpha = 1;"""
CAPS = '''  {lines: [line(0, [['Tell', 'tell'], ['the', 'the'], ['wrong', 'wrong']]), line(0, [['people.', 'people']])], accent: ['wrong'], out: LE(0) + 0.15, y: 240, Z: 108},
  {lines: [line(3, [['They', 'they'], ['shape', 'shape#2']]), line(3, [['what', 'what'], ['feels', 'feels'], ['normal.', 'normal']])], accent: ['normal.'], out: LE(3) + 0.15, y: 240, Z: 108},
  {lines: [line(5, [["It's", "it's"], ['just', 'just']]), line(5, [['what', 'what'], ['you', 'you'], ['do.', 'do']])], accent: ['do.'], out: LE(5) + 0.15, y: 240, Z: 108},
  {lines: [line(8, [['Notice', 'notice'], ['what', 'what']]), line(8, [["it's", "it's"], ['making', 'making'], ['normal.', 'normal']])], accent: ['normal.'], out: LE(8) + 0.15, y: 240, Z: 108},
  {lines: [line(9, [['Choose', 'choose'], ['your', 'your']]), line(9, [['circle', 'circle'], ['carefully.', 'carefully']])], accent: ['carefully.'], out: AT - 0.35, y: 240, Z: 108},'''
FLY = 'X9, -560'
