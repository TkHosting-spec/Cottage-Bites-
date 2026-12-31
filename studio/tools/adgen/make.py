"""Build src/<dir>/<Name>.tsx from the LookAway engine: new header, timings, camera keys, crowds+scenes and headlines."""
import sys, re
base = open('src/lookaway/LookAway.tsx').read()
d, name, title, scenes_f, keys, caps, seconds = sys.argv[1:8]
s = base
s = s[s.index('import React'):]
s = '/* ' + title + ' (voiced ad). Built in the dense reference style: a lit hero object under a spotlight, a sea of the same objects to the horizon,\n * small animated details (tags, dotted lines, ticks, counters), a calm camera that drifts, pushes in, pulls back and cranes. Objects only. */\n' + s
s = s.replace("import * as I from './icons';", "import * as I from '../lookaway/icons';").replace("import * as S from './sprites';", "import * as S from '../lookaway/sprites';")
s = s.replace('export const LOOKAWAY_SECONDS', 'export const ' + seconds)
i = s.index('const KEYS: number[][] = ['); j = s.index('];', i) + 2
s = s[:i] + open(keys).read().strip() + s[j:]
i = s.index('const CR_PHONE = crowd('); j = s.index('\n\n', i)
s = s[:i] + '/* crowds: see the scene file */' + s[j:]
i = s.index('const SC: Scene[] = ['); j = s.index('/* ---------------------------------------------------------------- render')
s = s[:i] + open(scenes_f).read() + '\n' + s[j:]
i = s.index('const CAPS: Cap[] = ['); j = s.index('];', i) + 2
s = s[:i] + open(caps).read().strip() + s[j:]
s = s.replace('export const LookAway: React.FC', 'export const ' + name + ': React.FC')
open(f'src/{d}/{name}.tsx', 'w').write(s)
print('wrote', f'src/{d}/{name}.tsx', len(s.splitlines()))
