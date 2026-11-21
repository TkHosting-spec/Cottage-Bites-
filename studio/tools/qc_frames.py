"""
Frame-uniqueness QC: decodes every frame and proves the file carries genuinely distinct frames.
- exact duplicates: consecutive decoded frames with identical MD5 (full resolution)
- motion: mean absolute difference between consecutive frames (downscaled luma)
- cadence check: a 30 fps source upsampled to 120 fps would show a repeating 1-of-4 pattern
usage: python3 tools/qc_frames.py video.mp4
"""
import hashlib, subprocess, sys
import numpy as np

v = sys.argv[1]
probe = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-count_frames', '-show_entries',
                        'stream=r_frame_rate,avg_frame_rate,nb_read_frames,width,height,codec_name,profile,level,pix_fmt',
                        '-show_entries', 'format=duration', '-of', 'default=nw=1', v], capture_output=True, text=True).stdout
print(probe.strip())
# full-res exact duplicate test
p = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', v, '-map', '0:v', '-f', 'rawvideo', '-pix_fmt', 'yuv420p', '-'], stdout=subprocess.PIPE)
fs = 1080 * 1920 * 3 // 2
hashes = []
while True:
    b = p.stdout.read(fs)
    if len(b) < fs: break
    hashes.append(hashlib.md5(b).hexdigest())
dups = sum(1 for i in range(1, len(hashes)) if hashes[i] == hashes[i - 1])
print(f"decoded frames: {len(hashes)} | unique hashes: {len(set(hashes))} | consecutive exact duplicates: {dups}")
# motion between consecutive frames (luma, 270x480)
p = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', v, '-map', '0:v', '-vf', 'scale=270:480', '-f', 'rawvideo', '-pix_fmt', 'gray', '-'], stdout=subprocess.PIPE)
prev, diffs = None, []
while True:
    b = p.stdout.read(270 * 480)
    if len(b) < 270 * 480: break
    a = np.frombuffer(b, np.uint8).astype(np.int16)
    if prev is not None: diffs.append(np.abs(a - prev).mean())
    prev = a
d = np.array(diffs)
print(f"inter-frame difference (mean |Δluma|): min {d.min():.4f}, median {np.median(d):.4f}, frames with Δ<0.01: {int((d < 0.01).sum())}")
# cadence: compare differences by position mod 4 (30→120 duplication would make 3 of 4 near zero)
by = [np.median(d[i::4]) for i in range(4)]
print("median Δ by frame position mod 4:", ' '.join(f"{x:.4f}" for x in by), "(uniform ⇒ native 120 fps motion)")
