"""Patch Notes #001 pace: one uniform atempo 1.15x; this read came in brisker than usual, so internal pauses are only trimmed past 0.6 s (kept at 0.5 s) to keep the purposeful beats.
House pace for MILLIONS ARE MADE IN THE MIDDLE (same rules as overload: tightened pauses, atempo 1.15x, 0.24 s joins).
Per paragraph: trim only over-long internal pauses (>0.6 s to 0.5 s; long paragraphs already flow faster than short lines), one uniform pitch-preserving atempo 1.15x, join with 0.5 s breaths between paragraphs (client: sound human, give it time to breathe).
Breaks of 2.6 s at the end of each part, before the chapter card (room for the chapter card). Final line: split at its sentence pause,
first sentence paced, 0.65 s pause, second sentence at 1.0x (house ending rule). 0.25 s lead-in.
Usage: python3 tools/repeat_pace.py <raw.mp3> <lines.json> <out.wav> <out_lines.json>
"""
import json, subprocess, sys, tempfile, os
raw, lines_p, out_wav, out_json = sys.argv[1:5]
L = json.load(open(lines_p))
CH = {1: 0.6, 2: 0.45, 3: 0.6, 4: 0.45, 5: 0.5, 6: 0.75, 7: 0.55, 8: 0.65, 9: 0.55, 10: 0.75}  # breathing pauses (line index: gap before it)
BREATH = set()
SR = 48000
PACE = 'silenceremove=start_periods=1:start_threshold=-45dB:stop_periods=-1:stop_duration=0.6:stop_threshold=-42dB:stop_silence=0.5'
tmp = tempfile.mkdtemp()
def run(*a): subprocess.run(a, check=True, capture_output=True)
def dur(f): return float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]))
def seg(s, e, out, tempo=1.15, pace=True):
    af = (PACE + ',' if pace else '') + f'atempo={tempo}' + ',areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB'
    run('ffmpeg', '-y', '-loglevel', 'error', '-ss', f'{s}', '-to', f'{e}', '-i', raw, '-af', af, '-ar', str(SR), '-ac', '1', out)
    return dur(out)
def sil(t, out): run('ffmpeg', '-y', '-loglevel', 'error', '-f', 'lavfi', '-i', f'anullsrc=r={SR}:cl=mono', '-t', f'{t}', out)
parts, times, t = [], [], 0.25
p0 = os.path.join(tmp, 'lead.wav'); sil(0.25, p0); parts.append(p0)
for i, (s, e) in enumerate(L):
    if i > 0:
        g = CH.get(i, 0.35)
        gp = os.path.join(tmp, f'g{i}.wav'); sil(g, gp); parts.append(gp); t += g
    if i == len(L) - 1:  # house ending rule: split at the sentence pause, second part at natural pace
        # find the sentence pause inside the last paragraph
        o = subprocess.run(['ffmpeg', '-ss', f'{s}', '-to', f'{e}', '-i', raw, '-af', 'silencedetect=n=-40dB:d=0.25', '-f', 'null', '-'], capture_output=True, text=True).stderr
        import re
        st = [float(x) for x in re.findall(r'silence_start: ([\d.]+)', o)]
        en = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', o)]
        mid = (e - s) / 2
        k = min(j for j in range(len(st)) if st[j] > 0.4)  # split after 'Patch installed.' (the first sentence pause)
        a_end, b_st = s + st[k], s + en[k]
        pa = os.path.join(tmp, 'la.wav'); da = seg(s, a_end + 0.05, pa)
        pb = os.path.join(tmp, 'lb.wav'); db = seg(b_st - 0.05, e, pb)  # same uniform house pace (CLAUDE.md: one atempo for everything)
        gp = os.path.join(tmp, 'gend.wav'); sil(0.65, gp)
        parts += [pa, gp, pb]; json.dump({'split': round(t + da + 0.65, 3)}, open(out_json.replace('.json', '-split.json'), 'w')); times.append([round(t, 3), round(t + da + 0.65 + db, 3)]); t += da + 0.65 + db
        print('last split at', round(st[k], 2), round(en[k], 2))
    else:
        pp = os.path.join(tmp, f'p{i}.wav'); dd = seg(s, e, pp); parts.append(pp); times.append([round(t, 3), round(t + dd, 3)]); t += dd
lst = os.path.join(tmp, 'l.txt'); open(lst, 'w').write(''.join(f"file '{p}'\n" for p in parts))
run('ffmpeg', '-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', lst, '-c', 'pcm_s16le', out_wav)
json.dump(times, open(out_json, 'w'))
w = sum(len(x.split()) for x in json.load(open('src/patch1/lines.json')))
print(f'paced {t:.2f}s, file {dur(out_wav):.2f}s, {w / (t / 60):.0f} wpm')
