"""assemble src/<proj>/<Name>.tsx from the LookBroke chassis + src/<proj>/scenes.part + a config module, and register it in Root."""
import importlib.util, sys
proj, Name, cfgp = sys.argv[1], sys.argv[2], sys.argv[3]
spec = importlib.util.spec_from_file_location('cfg', cfgp); cfg = importlib.util.module_from_spec(spec); spec.loader.exec_module(cfg)
src = open('src/lookbroke/LookBroke.tsx').read().split('\n')
s = '\n'.join(src[:164]) + '\n' + open(f'src/{proj}/scenes.part').read() + '\n' + '\n'.join(src[346:])
i = s.index('import React'); s = cfg.HEADER + s[i:]
s = s.replace("import * as O from '../ordinary/draw6';", "import * as O from '../ordinary/draw6';\nimport * as E from '../monday/draw4';\nimport * as M from '../multitask/draw5';")
s = s.replace("const {clamp, mix, hsh} = D;", "const {clamp, mix, hsh} = D;\nconst BRW = {tabs: [0], active: 0, content: 1, cursor: 0};")
a = s.index('export const LOOKBROKE_SECONDS'); b = s.index('const sm = (t')
s = s[:a] + f'export const {proj.upper()}_SECONDS = AT + SHUT.end;\nexport const T = {{\n{cfg.T}\n}};\n' + s[b:]
s = s.replace("the far layer: out-of-focus coins drifting in the dark", "the far layer: " + cfg.FAR_NAME)
s = s.replace("""    // far coins drifting in the dark
    g.globalAlpha = (d.blue ? 0.3 : 0.2) * fa; D.coin(g, 0, 0, w * 0.32, w * 0.07, 0.7, d.blue ? 0.7 : 0.15); g.globalAlpha = 1;""", cfg.FAR)
a = s.index('const CAPS: Cap[] = ['); b = s.index('];', a)
s = s[:a] + 'const CAPS: Cap[] = [\n' + cfg.CAPS + '\n' + s[b:]
s = s.replace('export const LookBroke: React.FC', f'export const {Name}: React.FC').replace('id="lookbroke"', f'id="{proj}"')
s = s.replace("const s = proj(cam(FLY0), X9 + 60, -660, 140);", f"const s = proj(cam(FLY0), {cfg.FLY}, 140);")
for o, n in getattr(cfg, 'EXTRA', []): s = s.replace(o, n)
open(f'src/{proj}/{Name}.tsx', 'w').write(s)
r = open('src/Root.tsx').read()
if f"'./{proj}/{Name}'" not in r:
    imp = "import {LookBroke, LOOKBROKE_SECONDS} from './lookbroke/LookBroke';"
    r = r.replace(imp, imp + f"\nimport {{{Name}, {proj.upper()}_SECONDS}} from './{proj}/{Name}';")
    a = '    <Composition id="LookBroke" component={LookBroke} durationInFrames={Math.round(LOOKBROKE_SECONDS * 60)} fps={60} width={1080} height={1920} defaultProps={{audio: undefined as string | undefined}} />'
    r = r.replace(a, a + '\n' + a.replace('"LookBroke"', f'"{Name}"').replace('{LookBroke}', '{' + Name + '}').replace('LOOKBROKE', proj.upper()))
    open('src/Root.tsx', 'w').write(r)
print('ok', proj, Name)
