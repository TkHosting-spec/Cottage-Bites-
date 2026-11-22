"""
Static-hold audit: flags stretches where the picture barely develops.
For every frame (sampled at 30 fps), compares it with the frame `gap` seconds earlier. A long run of
near-identical pairs means a composition is being held without meaningful change.
usage: python3 tools/qc_holds.py video.mp4 [gap_s=2.0] [threshold=2.0]
"""
import subprocess
import sys

import numpy as np

v = sys.argv[1]
gap = float(sys.argv[2]) if len(sys.argv) > 2 else 2.0
thr = float(sys.argv[3]) if len(sys.argv) > 3 else 2.0
w, h, fps = 135, 240, 30
p = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', v, '-map', '0:v', '-vf', f'fps={fps},scale={w}:{h}', '-f', 'rawvideo', '-pix_fmt', 'gray', '-'], stdout=subprocess.PIPE)
frames = []
while True:
    b = p.stdout.read(w * h)
    if len(b) < w * h:
        break
    frames.append(np.frombuffer(b, np.uint8).astype(np.int16))
F = np.array(frames)
k = int(gap * fps)
d = np.abs(F[k:] - F[:-k]).mean(axis=1)
print(f"frames {len(F)} | {gap:.1f}s-apart difference: min {d.min():.2f}, median {np.median(d):.2f}")
low = d < thr
runs, i = [], 0
while i < len(low):
    if low[i]:
        j = i
        while j < len(low) and low[j]:
            j += 1
        runs.append(((i) / fps, (j + k) / fps))
        i = j
    else:
        i += 1
print(f"stretches where the picture changes by < {thr} luma over {gap:.1f}s:")
for a, b in runs:
    print(f"  {a:6.2f}s – {b:6.2f}s ({b - a:.2f}s)")
if not runs:
    print("  none")
