HEADER = '''/* REAL LIFE DOESN'T HAVE A HELP DESK (@themhos short, The Invisible Skill). Cryothum-style standard: solid lit objects on one glossy
 * stage, banner stars, one continuous camera with real motion blur, headlines written by the light, a calm human voice. Objects only.
 * A phone whose PAY NOW button fails at 00:00 while the tutorial card fades to an outline; a checklist ticked, a video watched twice,
 * a switch that flips and does nothing; a lit track that ends and a light that carries on into branching paths; a product on a plinth
 * with three verdict cards; a magnifier hopping along a row of switches; scattered points joining into a lit bulb; money, a
 * briefcase and a flag, then a box with a question mark dropping in; a pile of books fading while a compass settles; instruction
 * sheets leaving one by one until only the light is left; the last jigsaw piece clicking in. */
'''
T = '''  checkout: wd(0, 'checkout', 0.2), breaks: wd(0, 'breaks', 0.3), midnight: wd(0, 'midnight', 0.4), tutorial: wd(0, 'tutorial', 0.85),
  followed: wd(1, 'followed', 0.1), watched: wd(1, 'watched', 0.4), twice: wd(1, 'twice', 0.6), still: wd(1, 'still', 0.85), work: wd(1, 'work', 0.95),
  tutorials: wd(2, 'tutorials', 0.4), started: wd(2, 'started', 0.6), real: wd(2, 'real', 0.75), offscript: wd(2, 'offscript', 0.95),
  product: wd(3, 'product', 0.25), fails: wd(3, 'fails', 0.45), nobodys: wd(3, "nobody's", 0.6), nothing: wd(3, 'nothing', 0.95),
  dig: wd(4, 'dig', 0.2), test: wd(4, 'test', 0.3), another: wd(4, 'another', 0.5), without: wd(4, 'without', 0.7), work4: wd(4, 'work', 0.95),
  got: wd(5, 'got', 0.5), joining: wd(5, 'joining', 0.85), dots: wd(5, 'dots', 0.95),
  money: wd(6, 'money', 0.3), job: wd(6, 'job', 0.45), goal: wd(6, 'goal', 0.55), something: wd(6, 'something', 0.7), warned: wd(6, 'warned', 0.9),
  everything: wd(7, 'everything', 0.25), start: wd(7, 'start', 0.5), figure: wd(7, 'figure', 0.85), out: wd(7, 'out', 0.95),
  following: wd(8, 'following', 0.05), run: wd(8, 'run', 0.7), independent: wd(8, 'independent', 0.95),
  learn: wd(9, 'learn', 0.2), figure9: wd(9, 'figure', 0.85), out9: wd(9, 'out', 0.95),'''
FAR_NAME = 'out-of-focus little jigsaw pieces drifting in the dark'
FAR = """    // far jigsaw pieces drifting in the dark (a few lit)
    g.globalAlpha = (d.blue ? 0.3 : 0.15) * fa;
    D.rrect(g, -w * 0.24, -w * 0.24, w * 0.48, w * 0.48, w * 0.06); g.fillStyle = d.blue ? D.K.glow : D.K.line; g.fill();
    g.beginPath(); g.arc(w * 0.24, 0, w * 0.09, 0, Math.PI * 2); g.fill();
    g.globalAlpha = 1;"""
CAPS = '''  {lines: [line(0, [['No', 'no'], ['tutorial.', 'tutorial']])], accent: ['tutorial.'], out: LE(0) + 0.15, y: 260, Z: 116},
  {lines: [line(2, [['Real', 'real'], ['life', 'life'], ['goes', 'goes']]), line(2, [['off-script.', 'offscript']])], accent: ['off-script.'], out: LE(2) + 0.15, y: 240, Z: 108},
  {lines: [line(5, [['Joining', 'joining']]), line(5, [['the', 'the'], ['dots.', 'dots']])], accent: ['dots.'], out: LE(5) + 0.15, y: 240, Z: 108},
  {lines: [line(8, [['Makes', 'makes'], ['you', 'you#2']]), line(8, [['independent.', 'independent']])], accent: ['independent.'], out: LE(8) + 0.15, y: 240, Z: 108},
  {lines: [line(9, [['Figure', 'figure'], ['things', 'things#2']]), line(9, [['out.', 'out']])], accent: ['out.'], out: AT - 0.35, y: 240, Z: 108},'''
FLY = 'X9 - 20, -330'
