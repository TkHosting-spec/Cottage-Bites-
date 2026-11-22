"""Writes subtitles (SRT) and a timed narration cue sheet from the documentary timeline."""
import json, re, sys
TL = json.load(open(sys.argv[1])); out = sys.argv[2]
def ts(t):
    h = int(t // 3600); m = int(t % 3600 // 60); s = t % 60
    return f"{h:02d}:{m:02d}:{int(s):02d},{int(round((s - int(s)) * 1000)):03d}".replace(",1000", ",999")
def chunks(text, maxc=84):
    words, cur, out_ = text.split(), "", []
    for w in words:
        if len(cur) + len(w) + 1 > maxc and cur:
            out_.append(cur); cur = w
        else:
            cur = (cur + " " + w).strip()
        if re.search(r"[.?!]$", w) and len(cur) > maxc * 0.55:
            out_.append(cur); cur = ""
    if cur: out_.append(cur)
    return out_
def two_lines(c, width=42):
    if len(c) <= width: return c
    mid = len(c) // 2
    left = c.rfind(" ", 0, mid + 6); left = left if left > 0 else mid
    return c[:left].strip() + "\n" + c[left:].strip()
srt, cue, n = [], ["# The Psychology of Wealth — Narration Cue Sheet", "", "Timecodes are for the picture lock (17:54). Read at roughly 150 words per minute; each paragraph should start at its IN time and finish by its OUT time.", ""], 1
for b in TL["beats"]:
    if b["kind"] == "chapter":
        cue += [f"## Chapter {b['params']['num']} — {b['params']['name']}  ({ts(b['t0'])[:8]})", ""]
    if not b.get("narr"): continue
    a, z = b["narr"]; parts = chunks(b["text"]); total = sum(len(p) for p in parts); t = a
    for p in parts:
        d = (z - a) * len(p) / total
        srt += [str(n), f"{ts(t)} --> {ts(t + d - 0.05)}", two_lines(p), ""]; n += 1; t += d
    cue += [f"**{b['id']}**  IN {ts(a)[:11]}  ·  OUT {ts(z)[:11]}  ·  {len(b['text'].split())} words", "", b["text"], ""]
open(out + "/the-psychology-of-wealth.en.srt", "w").write("\n".join(srt))
open(out + "/NARRATION_CUE_SHEET.md", "w").write("\n".join(cue))
print(f"{n - 1} subtitles written")
