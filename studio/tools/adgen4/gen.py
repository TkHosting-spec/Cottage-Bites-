"""v4 of the call ads: the original house stage (camera holds one position, objects swap in place, it moves right only a
few times), with the v3 object beats (tools/adgen3/scenesNN.ts).  python3 tools/adgen4/gen.py ad14|ad15"""
import sys
key = sys.argv[1]; N = key[2:]
DAZZLE = '--dazzle' in sys.argv  # v4 had the dazzle layer; the client asked to remove it (v5)
VER = 'v4' if DAZZLE else 'v5'
MOVES = {'ad14': "['S', 'S', 'S', 'R', 'S', 'S', 'S', 'R', 'S', 'S', 'R', 'S', 'S', 'R', 'S']",
         'ad15': "['S', 'S', 'R', 'S', 'S', 'S', 'R', 'S', 'S', 'R', 'S', 'S', 'R']"}
s = open(f'src/{key}/Ad{N}.tsx').read()
def cut(s, a, b, new):
    i = s.index(a); j = s.index(b, i); return s[:i] + new + s[j:]
s = cut(s, '/* the stages are laid out', 'const KT = KEYS', f"const MOVE: ('S' | 'R')[] = {MOVES[key]};\n" + open('tools/adgen4/camera.ts').read())
s = cut(s, f'/* ---------------------------------------------------------------- AD {N} scenes', 'const SCENES = SC.map', open(f'tools/adgen3/scenes{N}.ts').read())
old = "curX = XS[i]; curK = KS[i]; s(g, {...c, z: c.z - ZST[i]}, t, "
assert s.count(old) == 2
s = s.replace(old + "P);", "curX = XS[i]; curK = KS[i]; const sa = sceneA(t, i); if (sa > 0.003) { g.globalAlpha = sa; s(g, {...c, z: c.z - ZST[i]}, t, P); g.globalAlpha = 1; }")
s = s.replace(old + "'R');", "curX = XS[i]; curK = KS[i]; const sa = sceneA(t, i); if (sa > 0.003) { g.globalAlpha = sa; s(g, {...c, z: c.z - ZST[i]}, t, 'R'); g.globalAlpha = 1; }")
old2 = "const SCENES = SC.map((f, i) => (g: G, c: Cam, t: number, P: Pass) => { if (win(t, i)) f(g, c, t, P); });"
assert old2 in s
if DAZZLE: s = s.replace(old2, open(f'tools/adgen4/ev{N}.ts').read() + open('tools/adgen4/dazzle.ts').read() + "const SCENES = SC.map((f, i) => (g: G, c: Cam, t: number, P: Pass) => { if (win(t, i)) { f(g, c, t, P); dazzle(g, c, t, P, i); } });")
s = s.replace(f'export const Ad{N}:', f'export const Ad{N}{VER}:').replace(f'AD{N}_SECONDS', f'AD{N}{VER.upper()}_SECONDS')
open(f'src/{key}/Ad{N}{VER}.tsx', 'w').write(s); print('wrote', key)
