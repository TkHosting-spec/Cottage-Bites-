"""Your Brain Hates Doing Nothing, ~30 s cut: lifts whole lines from the already-paced full-length read (same voice, same
house pace), rejoined with the house gaps (0.25 s lead, 0.24 s joins, 0.7 s before the turn).
usage: python3 tools/boredom30_cut.py"""
import json, subprocess, tempfile, os
KEEP = [0, 1, 3, 6, 9, 13]
TURN = 6
src, P = 'audio/boredom/boredom-paced.wav', json.load(open('audio/boredom/boredom-paced.json'))
L = json.load(open('src/boredom/lines.json'))
tmp = tempfile.mkdtemp(); SR = 48000
def run(*a): subprocess.run(a, check=True, capture_output=True)
def sil(t, out): run('ffmpeg', '-y', '-loglevel', 'error', '-f', 'lavfi', '-i', f'anullsrc=r={SR}:cl=mono', '-t', f'{t}', out)
parts, times, t = [], [], 0.25
p0 = os.path.join(tmp, 'lead.wav'); sil(0.25, p0); parts.append(p0)
for n, i in enumerate(KEEP):
    if n:
        g = 0.7 if i == TURN else 0.24
        gp = os.path.join(tmp, f'g{n}.wav'); sil(g, gp); parts.append(gp); t += g
    a, b = P[i]; pp = os.path.join(tmp, f'p{n}.wav')
    run('ffmpeg', '-y', '-loglevel', 'error', '-ss', f'{a}', '-to', f'{b}', '-i', src, '-ar', str(SR), '-ac', '1', pp)
    times.append([round(t, 3), round(t + b - a, 3)]); t += b - a; parts.append(pp)
lst = os.path.join(tmp, 'l.txt'); open(lst, 'w').write(''.join(f"file '{p}'\n" for p in parts))
run('ffmpeg', '-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', lst, '-c', 'pcm_s16le', 'audio/boredom30/boredom30-paced.wav')
json.dump(times, open('audio/boredom30/boredom30-paced.json', 'w'))
json.dump([L[i] for i in KEEP], open('src/boredom30/lines.json', 'w'), indent=1, ensure_ascii=False)
print(f'cut {t:.2f}s')
