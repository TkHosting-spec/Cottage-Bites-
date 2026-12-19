HEADER = '''/* DESIGN YOUR LIFE LIKE A SYSTEM (@themhos short, Zero-Decision Living). Cryothum-style standard: solid lit objects on one glossy stage,
 * banner stars, one continuous camera with real motion blur, headlines written by the light, a calm human voice. Objects only.
 * A laptop opened at eight with four options circling it; the lid closing at half nine, the plan sliding off to "tomorrow";
 * a conveyor that runs the same way every morning; a weekly board (Mon product, Tue content, Wed marketing, Thu store);
 * a switch set and padlocked on Sunday; coins paying into a jar by themselves; a gym bag by the door, a phone into a drawer;
 * a stamp marking sheet after sheet; twelve toggles flicking that become one; one push, and the dominoes run on their own. */
'''
T = '''  open: wd(0, 'open', 0.05), laptop: wd(0, 'laptop', 0.15), eight: wd(0, 'eight', 0.25), twenty: wd(0, 'twenty', 0.55), minutes: wd(0, 'minutes', 0.65), deciding: wd(0, 'deciding', 0.75),
  half: wd(1, 'half', 0.2), decided: wd(1, 'decided', 0.6), tomorrow: wd(1, 'tomorrow', 0.85),
  business: wd(2, 'business', 0.3),
  monday: wd(3, 'monday', 0.4), tuesday: wd(3, 'tuesday', 0.55), wednesday: wd(3, 'wednesday', 0.7), thursday: wd(3, 'thursday', 0.85),
  decision: wd(4, 'decision', 0.5), sunday: wd(4, 'sunday', 0.9),
  payday: wd(5, 'payday', 0.6),
  bag: wd(6, 'bag', 0.1), phone: wd(6, 'phone', 0.4), drawer: wd(6, 'drawer', 0.6),
  solving: wd(7, 'solving', 0.6), twice: wd(7, 'twice', 0.95),
  over: wd(8, 'over', 0.4), system: wd(8, 'system', 0.7), less: wd(8, 'less', 0.85),
  build: wd(9, 'build', 0.55), easy: wd(9, 'easy', 0.95),'''
FAR_NAME = 'out-of-focus little calendar squares drifting in the dark'
FAR = """    // far calendar squares drifting in the dark (a few lit)
    g.globalAlpha = (d.blue ? 0.3 : 0.15) * fa;
    D.rrect(g, -w * 0.28, -w * 0.28, w * 0.56, w * 0.56, w * 0.08); g.strokeStyle = d.blue ? D.K.glow : D.K.line; g.lineWidth = w * 0.035; g.stroke();
    g.fillStyle = d.blue ? D.K.glow : D.K.line; g.fillRect(-w * 0.28, -w * 0.28, w * 0.56, w * 0.12);
    g.globalAlpha = 1;"""
CAPS = '''  {lines: [line(1, [['Tomorrow.', 'tomorrow']])], accent: ['Tomorrow.'], out: LE(1) + 0.15, y: 260, Z: 116},
  {lines: [line(2, [['So', 'so'], ['why', 'why']]), line(2, [['do', 'do'], ['you?', 'you']])], accent: ['you?'], out: LE(2) + 0.15, y: 240, Z: 108},
  {lines: [line(4, [['Made', 'made'], ['on', 'on']]), line(4, [['Sunday.', 'sunday']])], accent: ['Sunday.'], out: LE(4) + 0.15, y: 240, Z: 108},
  {lines: [line(7, [['The', 'the'], ['same', 'same']]), line(7, [['problem', 'problem'], ['twice.', 'twice']])], accent: ['twice.'], out: LE(7) + 0.15, y: 240, Z: 108},
  {lines: [line(9, [['Good', 'good'], ['ones', 'ones']]), line(9, [['come', 'come'], ['easy.', 'easy']])], accent: ['easy.'], out: AT - 0.35, y: 240, Z: 108},'''
FLY = 'X9 + 420, -300'
