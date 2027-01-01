"""The premium millionaire-lifestyle pass (client, 1 Jan 2027, "redo all 3 with the updates"): a world of its own behind each
film (far depth plane, parallax, floor reflection), elegant props in place of the cartoonish ones.
python3 tools/adgen4/luxify.py ad14 | system"""
import sys
key = sys.argv[1]
FX = open('tools/adgen4/fx.ts').read()
OLD = "const SCENES = SC.map((f, i) => (g: G, c: Cam, t: number, P: Pass) => { if (win(t, i)) f(g, c, t, P); });"
def world(s, evpath):
    assert OLD in s
    s = s.replace(OLD, FX + "const SCENES = SC.map((f, i) => (g: G, c: Cam, t: number, P: Pass) => { if (win(t, i)) { f(g, c, t, P); fx(g, c, t, P, i); } });")
    return s.replace("import WD from './words.json';\n", f"import WD from './words.json';\nimport EVJ from '{evpath}';\n", 1)
def swap(s, a, b):
    assert a in s, a[:60]
    return s.replace(a, b)
if key == 'ad14':
    s = open('src/ad14ny/Ad14ny.tsx').read()
    s = world(s, './events.json')
    # a fine watch on the desk beside the notebook, instead of the lamp
    s = swap(s, "R.lamp(g, XS[i] + 150, -150, 0.9, L, sm(t, T.frustrating - 0.3, T.frustrating));",
             "halo(g, XS[i] + 130, -230, 160, 0.3 * sm(t, T.frustrating - 0.3, T.frustrating) * L, BLUE); D.watch(g, XS[i] + 135, -150, 58, L, 6.2, sm(t, T.frustrating - 0.3, T.frustrating));")
    # the rocket becomes a portfolio chart: it stalls, then climbs when the part that stops you is fixed
    s = swap(s, "Pl.meter(g, XS[i] + 230, 0, 400, lv, L, 14); R.rocket(g, XS[i] - 90, -lift * 260, 1.15, L, 0.4 + 0.6 * lift, 0.4 + 0.6 * lift);",
             "halo(g, XS[i], -290, 380, 0.35 * lift * L, BLUE); Pl.chartCard(g, XS[i], -290, 640, 420, 0.5 * sm(t, LS(i) - 0.2, LS(i) + 1.4) + 0.5 * lift, L, t);")
    s = s.replace('export const Ad14ny:', 'export const Ad14lux:').replace('AD14NY_SECONDS', 'AD14LUX_SECONDS')
    open('src/ad14ny/Ad14lux.tsx', 'w').write(s); print('wrote src/ad14ny/Ad14lux.tsx')
if key == 'system':
    s = open('src/system/SystemV2.tsx').read()
    s = world(s, './events.json')
    # savings pay into a growing stack of coins, not a jar
    s = swap(s, "jarS(g, XS[i], 320, 440, 0.12 + 0.6 * fill, L);", "D.stack(g, XS[i], 0, 2 + Math.floor(11 * fill), 92, 20, L, 0.35);")
    s = s.replace('export const SystemV2:', 'export const SystemLux:').replace('SYSTEM2_SECONDS', 'SYSTEMLUX_SECONDS')
    open('src/system/SystemLux.tsx', 'w').write(s); print('wrote src/system/SystemLux.tsx')
