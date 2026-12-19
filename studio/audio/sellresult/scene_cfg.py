HEADER = '''/* SELL THE RESULT, NOT THE FILE (@themhos short, Make Your First Online Dollar). Cryothum-style standard: solid lit objects on one
 * glossy stage, banner stars, one continuous camera with real motion blur, headlines written by the light, a calm human voice.
 * Objects only. A bed and a ringing alarm with a thought of a PDF crossed out; a messy donut chart snapping neat, a calendar ticked,
 * a storm cloud dissolving into light; a file on a plinth whose spec tag dims while its light projects a neat budget; a growing pile
 * of thirty pages beside a pulse line going flat; coins rolling into a budget chart; the same file twice, one grey and one lit; a
 * stopwatch winding back, seven blocks sorting into a week, a lamp over an open notebook; a tangled knot, a star and a file carried
 * across the bridge; a file fading into a sunrise; files falling away and a key turning. */
'''
T = '''  wakes: wd(0, 'wakes', 0.25), thinking: wd(0, 'thinking', 0.4), pdf: wd(0, 'pdf', 0.75), today: wd(0, 'today', 0.9),
  budget: wd(1, 'budget', 0.2), makes: wd(1, 'makes', 0.35), sense: wd(1, 'sense', 0.4), plan: wd(1, 'plan', 0.55), works: wd(1, 'works', 0.7), one: wd(1, 'one', 0.8), gone: wd(1, 'gone', 0.95),
  sell: wd(2, 'sell', 0.6), thing: wd(2, 'thing', 0.7), is: wd(2, 'is', 0.75), not: wd(2, 'not', 0.85), does: wd(2, 'does', 0.97),
  thirty: wd(3, 'thirtypage', 0.15), whos: wd(3, "who's", 0.85), excited: wd(3, 'excited', 0.9), that: wd(3, 'that', 0.97),
  see: wd(4, 'see', 0.3), goes: wd(4, 'goes', 0.55), build: wd(4, 'build', 0.7), stick: wd(4, 'stick', 0.95),
  completely: wd(5, 'completely', 0.45), reason: wd(5, 'reason', 0.75), buy: wd(5, 'buy', 0.95),
  template: wd(6, 'template', 0.05), saves: wd(6, 'saves', 0.1), time: wd(6, 'time', 0.2), planner: wd(6, 'planner', 0.4), sorts: wd(6, 'sorts', 0.45), week: wd(6, 'week', 0.55), guide: wd(6, 'guide', 0.7), working: wd(6, 'working', 0.85), alone: wd(6, 'alone', 0.97),
  problem: wd(7, 'problem', 0.2), who: wd(7, 'who', 0.35), want: wd(7, 'want', 0.55), how: wd(7, 'how', 0.75), closer: wd(7, 'closer', 0.97),
  theyre: wd(8, "they're", 0.45), buying2: wd(8, 'buying#2', 0.5), better: wd(8, 'better', 0.65), day: wd(8, 'day', 0.7),
  files: wd(9, 'files', 0.3), start: wd(9, 'start', 0.55), solutions: wd(9, 'solutions', 0.8),'''
FAR_NAME = 'out-of-focus little pages drifting in the dark'
FAR = """    // far pages drifting in the dark (a few lit)
    g.globalAlpha = (d.blue ? 0.3 : 0.15) * fa;
    D.rrect(g, -w * 0.2, -w * 0.26, w * 0.4, w * 0.52, w * 0.04); g.fillStyle = d.blue ? D.K.glow : D.K.line; g.fill();
    g.globalAlpha = 1;"""
CAPS = '''  {lines: [line(0, [['I', 'i'], ['really', 'really'], ['need', 'need']]), line(0, [['a', 'a'], ['PDF', 'pdf'], ['today.', 'today']])], accent: ['PDF'], out: LE(0) + 0.15, y: 240, Z: 108},
  {lines: [line(2, [['Not', 'not'], ['what', 'what#2']]), line(2, [['it', 'it'], ['does.', 'does']])], accent: ['does.'], out: LE(2) + 0.15, y: 240, Z: 108},
  {lines: [line(5, [['Same', 'same'], ['file.', 'file']])], accent: ['file.'], out: LE(5) + 0.15, y: 260, Z: 116},
  {lines: [line(8, [['The', 'the#2'], ['better', 'better'], ['day.', 'day']])], accent: ['day.'], out: LE(8) + 0.15, y: 260, Z: 116},
  {lines: [line(9, [['Start', 'start'], ['selling', 'selling#2']]), line(9, [['solutions.', 'solutions']])], accent: ['solutions.'], out: AT - 0.35, y: 240, Z: 108},'''
FLY = 'X9 - 20, -560'
