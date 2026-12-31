"""v3 of the call ads: the original house version (src/adNN/AdNN.tsx) with a camera that never keeps sliding one way,
a slow move during every line, and two or three object beats per long line.  python3 tools/adgen3/gen.py ad14|ad15"""
import sys, re
key = sys.argv[1]; N = key[2:]
MOVES = {'ad14': "['FR', 'UP', 'L', 'FL', 'LOW', 'R', 'FR', 'UP', 'FL', 'L', 'LOW', 'FR', 'R', 'UP', 'FL']",
         'ad15': "['FL', 'LOW', 'R', 'FR', 'UP', 'L', 'FL', 'LOW', 'FR', 'R', 'UP', 'FL', 'L']"}
s = open(f'src/{key}/Ad{N}.tsx').read()
def cut(s, a, b, new, incl_b=False):
    i = s.index(a); j = s.index(b, i) + (len(b) if incl_b else 0)
    return s[:i] + new + s[j:]
cam = open('tools/adgen3/camera.ts').read()
s = cut(s, '/* the stages are laid out', 'const KT = KEYS', f"const MOVE: ('FR' | 'FL' | 'UP' | 'LOW' | 'R' | 'L')[] = {MOVES[key]};\n" + cam)
scenes = open(f'tools/adgen3/scenes{N}.ts').read()
s = cut(s, f'/* ---------------------------------------------------------------- AD {N} scenes', 'const SCENES = SC.map', scenes)
s = s.replace(f'export const Ad{N}:', f'export const Ad{N}v3:').replace(f'AD{N}_SECONDS', f'AD{N}V3_SECONDS')
s = s.replace('one big lit object per line', 'two or three lit objects per long line', 1)
open(f'src/{key}/Ad{N}v3.tsx', 'w').write(s)
print('wrote', f'src/{key}/Ad{N}v3.tsx')
