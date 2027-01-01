"""Ad 16: Morning Mastery guide, straight to checkout (replaces the free-call Ad 15). Approved v5 engine (src/ad15/Ad15.tsx
base: fixed stage, objects swap in place, a few moves right, a new beat every ~2 s, no sparkle); lines 0-5 and 8-9 reuse
the Ad 15 scenes; 6, 7 and 10 are new (the real cover on stage)."""
import re
s = open('src/ad15/Ad15.tsx').read()
def cut(s, a, b, new):
    i = s.index(a); j = s.index(b, i); return s[:i] + new + s[j:]
s = cut(s, '/* AD 15', 'import React', "/* AD 16: MORNING MASTERY GUIDE (straight to checkout). The house stage: lit objects on one glossy floor, banner stars,\n * the camera holds one position while objects swap in place and moves right only a few times; a new object beat every\n * ~2 s; the real cover on stage; headlines written by the light; the house voice and score. Objects only. */\n")
s = cut(s, 'const NL = 14;', '\nconst sm =', """const NL = 13;
const AT = LE(NL - 1) + 0.95;
export const AD16_SECONDS = AT + SHUT.end;
export const T = {
  tomorrow0: wd(0, "tomorrow's", 0.8), earlier: wd(1, 'earlier', 0.9), negotiating: wd(3, 'negotiating', 0.3), alarm5: wd(4, 'alarm', 0.4),
  ideal: wd(5, 'ideal', 0.5), operate: wd(5, 'operate', 0.95),
  routine: wd(8, 'routine', 0.4), checklist: wd(8, 'checklist', 0.95), system: wd(9, 'system', 0.3), life: wd(9, 'life', 0.6),
};""")
s = cut(s, '/* the stages are laid out', 'const KT = KEYS', "const MOVE: ('S' | 'R')[] = ['S', 'S', 'R', 'S', 'S', 'R', 'S', 'S', 'R', 'S', 'R', 'S'];\n" + open('tools/adgen4/camera.ts').read())
sc = open('tools/adgen3/scenes15.ts').read()
head, body = sc.split('const SC: ((g: G, c: Cam, t: number, P: Pass) => void)[] = [\n')
body = body[:body.rindex('];')]
ent = {}
for m in re.finditer(r'  // (\d+): .*?(?=\n  // \d+: |\Z)', body, re.S):
    ent[int(m.group(1))] = m.group(0).rstrip() + '\n'
new = open('tools/adgen4/scenes16_new.ts').read(); new10 = open('tools/adgen4/scenes16_new10.ts').read()
re_i = lambda e, a, b: e.replace(f'const i = {a},', f'const i = {b},').replace(f'  // {a}:', f'  // {b}:', 1)
order = [ent[0], ent[1], ent[2], ent[3], ent[4], ent[5], new, ent[8], ent[9], new10, re_i(ent[12], 12, 11), re_i(ent[13], 13, 12)]
extra = """const G6 = {called: wd(6, 'called', 0.7) - 0.2, mastery: wd(6, 'mastery', 0.9)};
const G7 = {not: wd(7, 'not', 0.6) - 0.15, online: wd(7, 'online', 0.9)};
const G10 = {every: wd(10, 'every', 0.4) - 0.15, decided: wd(10, 'decided', 0.9)};
/** the real Morning Mastery cover as a lit hardcover standing on its base (w = width, y = base); gl = a soft glow pulse */
const coverBook = (g: G, x: number, y: number, w: number, L: number, gl = 0) => {
  const h = w * 775 / 1375, d = w * 0.035;
  halo(g, x, y - h / 2, w * 0.75, (0.22 + 0.3 * gl) * L, BLUE);
  g.fillStyle = D.col(D.K.dim, L); g.beginPath(); g.moveTo(x - w / 2, y - h); g.lineTo(x - w / 2 + d, y - h - d); g.lineTo(x + w / 2 + d, y - h - d); g.lineTo(x + w / 2 + d, y - d); g.lineTo(x + w / 2, y); g.closePath(); g.fill();
  g.save(); D.rrect(g, x - w / 2, y - h, w, h, 8); g.clip();
  if (COVER && COVER.complete && COVER.naturalWidth) g.drawImage(COVER, x - w / 2, y - h, w, h); else { g.fillStyle = D.col(D.K.navy, L); g.fillRect(x - w / 2, y - h, w, h); }
  if (L < 0.999) { g.fillStyle = `rgba(9,11,16,${1 - L})`; g.fillRect(x - w / 2, y - h, w, h); }
  const gs = g.createLinearGradient(x - w / 2, y - h, x + w / 2, y); gs.addColorStop(0, 'rgba(255,255,255,0.10)'); gs.addColorStop(0.45, 'rgba(255,255,255,0)'); g.fillStyle = gs; g.fillRect(x - w / 2, y - h, w, h);
  g.restore();
  g.strokeStyle = D.col(D.K.line, L, 0.55); g.lineWidth = 2; D.rrect(g, x - w / 2, y - h, w, h, 8); g.stroke();
};
"""
scenes = head.replace('AD 15 scenes', 'AD 16 scenes') + extra + 'const SC: ((g: G, c: Cam, t: number, P: Pass) => void)[] = [\n' + ''.join(order) + '];\n'
s = cut(s, '/* ---------------------------------------------------------------- AD 15 scenes', 'const SCENES = SC.map', scenes)
o = "curX = XS[i]; curK = KS[i]; s(g, {...c, z: c.z - ZST[i]}, t, "
assert s.count(o) == 2
s = s.replace(o + "P);", "curX = XS[i]; curK = KS[i]; const sa = sceneA(t, i); if (sa > 0.003) { g.globalAlpha = sa; s(g, {...c, z: c.z - ZST[i]}, t, P); g.globalAlpha = 1; }")
s = s.replace(o + "'R');", "curX = XS[i]; curK = KS[i]; const sa = sceneA(t, i); if (sa > 0.003) { g.globalAlpha = sa; s(g, {...c, z: c.z - ZST[i]}, t, 'R'); g.globalAlpha = 1; }")
s = cut(s, 'const CAPS: Cap[] = [\n', '];\nconst FONT', """const CAPS: Cap[] = [
  {lines: [line(0, [['A', 'a'], ['deal', 'deal'], ['with', 'with']]), line(0, [['tomorrow.', "tomorrow's"]])], accent: ['tomorrow.'], out: LE(0) + 0.15, y: 240, Z: 108},
  {lines: [line(2, [['Then', 'then'], ['morning', 'morning']]), line(2, [['comes.', 'comes']])], accent: ['comes.'], out: LE(2) + 0.15, y: 240, Z: 108},
  {lines: [line(5, [['An', 'an'], ['ideal', 'ideal'], ['version', 'version']]), line(5, [['of', 'of'], ['yourself.', 'yourself']])], accent: ['ideal'], out: LE(5) + 0.15, y: 240, Z: 100},
  {lines: [line(6, [['Morning', 'morning']]), line(6, [['Mastery.', 'mastery']])], accent: ['Mastery.'], out: LE(6) + 0.15, y: 240, Z: 116},
  {lines: [line(11, [['Stop', 'stop'], ['restarting', 'restarting']]), line(11, [['every', 'every'], ['Monday.', 'monday']])], accent: ['Monday.'], out: LE(11) + 0.15, y: 240, Z: 104},
  {lines: [line(12, [['Click', 'click'], ['See', 'see']]), line(12, [['Details.', 'details']])], accent: ['Details.'], out: AT - 0.35, y: 240, Z: 112},
""")
# the cover image: loaded once, the frame waits for it
s = s.replace("import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';", "import {AbsoluteFill, Audio, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';")
s = s.replace("import WD from './words.json';\n", "import WD from './words.json';\nconst COVER: HTMLImageElement | null = typeof Image !== 'undefined' ? new Image() : null;\nconst useCover = () => { const [h] = React.useState(() => delayRender('cover')); const [ok, setOk] = React.useState(false); React.useEffect(() => { if (!COVER) { continueRender(h); return; } const done = () => { setOk(true); continueRender(h); }; if (COVER.complete && COVER.naturalWidth) { done(); return; } COVER.onload = done; COVER.onerror = done; if (!COVER.src) COVER.src = staticFile('ad16/cover.jpg'); }, [h]); return ok; };\n", 1)
s = s.replace("  const fontsOk = useReelFonts();\n  const ready = fontsOk;", "  const fontsOk = useReelFonts();\n  const coverOk = useCover();\n  const ready = fontsOk && coverOk;")
s = s.replace('export const Ad15:', 'export const Ad16:').replace('AD15_SECONDS', 'AD16_SECONDS').replace('id="ad15"', 'id="ad16"')
open('src/ad16/Ad16.tsx', 'w').write(s); print('wrote src/ad16/Ad16.tsx')
