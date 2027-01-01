"""Design Your Life Like a System v2: the approved call-ad engine (src/ad14/Ad14.tsx, v5 treatment: fixed stage,
objects swap in place, a few moves right, a new beat every ~2 s, no sparkle) with the System voice, headlines and objects."""
import re
s = open('src/ad14/Ad14.tsx').read()
old = open('src/system/System.tsx').read()
def cut(s, a, b, new):
    i = s.index(a); j = s.index(b, i); return s[:i] + new + s[j:]
s = cut(s, '/* AD 14', 'import React', "/* DESIGN YOUR LIFE LIKE A SYSTEM v2 (@themhos short). The house stage: lit objects on one glossy floor, banner stars,\n * the camera holds one position while objects swap in place and moves right only a few times; a new object beat\n * every ~2 s; headlines written by the light; the house voice and score. Objects only. */\n")
T = old[old.index('export const T = {'):old.index('};', old.index('export const T = {')) + 2]
s = cut(s, 'const NL = 16;', '\nconst sm =', "const NL = 10;\nconst AT = LE(NL - 1) + 0.95;\nexport const SYSTEM2_SECONDS = AT + SHUT.end;\n" + T)
s = cut(s, '/* the stages are laid out', 'const KT = KEYS', "const MOVE: ('S' | 'R')[] = ['S', 'S', 'R', 'S', 'S', 'R', 'S', 'S', 'R'];\n" + open('tools/adgen4/camera.ts').read())
s = cut(s, '/* ---------------------------------------------------------------- AD 14 scenes', 'const SCENES = SC.map', open('tools/adgen4/scenes_system.ts').read())
o = "curX = XS[i]; curK = KS[i]; s(g, {...c, z: c.z - ZST[i]}, t, "
assert s.count(o) == 2
s = s.replace(o + "P);", "curX = XS[i]; curK = KS[i]; const sa = sceneA(t, i); if (sa > 0.003) { g.globalAlpha = sa; s(g, {...c, z: c.z - ZST[i]}, t, P); g.globalAlpha = 1; }")
s = s.replace(o + "'R');", "curX = XS[i]; curK = KS[i]; const sa = sceneA(t, i); if (sa > 0.003) { g.globalAlpha = sa; s(g, {...c, z: c.z - ZST[i]}, t, 'R'); g.globalAlpha = 1; }")
caps = old[old.index('const CAPS: Cap[] = [\n'):old.index('];\nconst FONT', old.index('const CAPS: Cap[] = [\n'))]
s = cut(s, 'const CAPS: Cap[] = [\n', '];\nconst FONT', caps)
s = s.replace('export const Ad14:', 'export const SystemV2:').replace('AD14_SECONDS', 'SYSTEM2_SECONDS').replace('id="ad14"', 'id="system2"')
open('src/system/SystemV2.tsx', 'w').write(s); print('wrote src/system/SystemV2.tsx')
