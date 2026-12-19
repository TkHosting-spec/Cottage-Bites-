"""Build the private video album (Cloudflare Worker + static assets) into out/album.
Each video is split into 24 MiB pieces (Workers static assets allow 25 MiB per file);
the Worker joins them back into the original, byte-identical MP4 (Range requests supported).
The secret path key lives only in out/album/key.txt (never committed).
usage: python3 tools/album/build.py   (from studio/), then deploy from out/album with wrangler."""
import json, os, secrets, shutil, subprocess
CH = 24 * 1024 * 1024
OUT = 'out/album'
cfg = json.load(open('tools/album/album.json'))
os.makedirs(OUT, exist_ok=True)
kp = f'{OUT}/key.txt'
key = open(kp).read().strip() if os.path.exists(kp) else secrets.token_urlsafe(9).replace('-', 'x').replace('_', 'y')
open(kp, 'w').write(key)
A = f'{OUT}/assets'
shutil.rmtree(A, ignore_errors=True)
man = {'folders': []}
for fid, f in cfg.items():
    vids = []
    for path, title in f['videos']:
        if not os.path.exists(path):
            continue
        slug = os.path.splitext(os.path.basename(path))[0]
        d = f'{A}/{key}/{fid}/{slug}'
        os.makedirs(d)
        subprocess.run(['split', '-b', str(CH), '-d', '-a', '3', path, f'{d}/p'], check=True)
        pr = json.loads(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration:stream=width,height', '-of', 'json', path], capture_output=True, text=True).stdout)
        st = next(s for s in pr['streams'] if 'width' in s)
        vids.append({'slug': slug, 'title': title, 'size': os.path.getsize(path), 'parts': len(os.listdir(d)),
                     'dur': round(float(pr['format']['duration']), 1), 'w': st['width'], 'h': st['height']})
    man['folders'].append({'id': fid, 'title': f['title'], 'videos': vids})
json.dump(man, open(f'{A}/{key}/manifest.json', 'w'))
shutil.copy('tools/album/worker.js', f'{OUT}/worker.js')
json.dump({'name': 'mhos-album', 'main': 'worker.js', 'compatibility_date': '2026-12-01',
           'assets': {'directory': 'assets', 'binding': 'ASSETS', 'run_worker_first': True}}, open(f'{OUT}/wrangler.json', 'w'), indent=1)
print('built', sum(len(f['videos']) for f in man['folders']), 'videos; key in', kp)
