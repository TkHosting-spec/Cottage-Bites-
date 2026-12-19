"""Upload the album to Cloudflare KV and deploy the Worker (see worker.js).
Each video is split into 24 MiB pieces (KV values max 25 MiB), uploaded with wrangler, and the temp pieces removed.
Already-uploaded videos (same size) are skipped. The secret path key lives only in out/album/key.txt.
usage (from studio/): python3 tools/album/upload.py"""
import json, os, secrets, shutil, subprocess, sys, tempfile
CH = 24 * 1024 * 1024
NS = 'd31eddb2a78a411980bf5aa978176263'
OUT = 'out/album'
APP = '/home/user/Cottage-Bites-/app'
ENV = dict(os.environ, CLOUDFLARE_API_TOKEN='dummy', CLOUDFLARE_ACCOUNT_ID='0a2c5d616bf23f730601f402e5a043f9', WRANGLER_SEND_METRICS='false')
W = ['npx', '--prefix', APP, 'wrangler']
os.makedirs(OUT, exist_ok=True)
kp = f'{OUT}/key.txt'
key = open(kp).read().strip() if os.path.exists(kp) else secrets.token_urlsafe(9).replace('-', 'x').replace('_', 'y')
open(kp, 'w').write(key)
sp = f'{OUT}/uploaded.json'
done = json.load(open(sp)) if os.path.exists(sp) else {}

def put(k, path):
    for n in range(4):
        r = subprocess.run(W + ['kv', 'key', 'put', '--remote', f'--namespace-id={NS}', k, f'--path={path}'], env=ENV, capture_output=True, text=True)
        if r.returncode == 0:
            return
        print('retry', k, r.stderr[-300:], flush=True)
    sys.exit(f'upload failed: {k}')

cfg = json.load(open('tools/album/album.json'))
man = {'folders': []}
for fid, f in cfg.items():
    vids = []
    for path, title in f['videos']:
        if not os.path.exists(path):
            continue
        slug = os.path.splitext(os.path.basename(path))[0]
        size = os.path.getsize(path)
        pr = json.loads(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration:stream=width,height', '-of', 'json', path], capture_output=True, text=True).stdout)
        st = next(s for s in pr['streams'] if 'width' in s)
        dk = f'{fid}/{slug}'
        if done.get(dk) != size:
            tmp = tempfile.mkdtemp(dir=OUT)
            subprocess.run(['split', '-b', str(CH), '-d', '-a', '3', path, f'{tmp}/p'], check=True)
            for pn in sorted(os.listdir(tmp)):
                put(f'{key}/{fid}/{slug}/{pn}', f'{tmp}/{pn}')
                os.remove(f'{tmp}/{pn}')
            shutil.rmtree(tmp)
            done[dk] = size
            json.dump(done, open(sp, 'w'))
            print('uploaded', title, flush=True)
        vids.append({'slug': slug, 'title': title, 'size': size, 'dur': round(float(pr['format']['duration']), 1), 'w': st['width'], 'h': st['height']})
    man['folders'].append({'id': fid, 'title': f['title'], 'videos': vids})
mp = f'{OUT}/manifest.json'
json.dump(man, open(mp, 'w'))
put(f'{key}/manifest.json', mp)
shutil.copy('tools/album/worker.js', f'{OUT}/worker.js')
json.dump({'name': 'mhos-album', 'main': 'worker.js', 'compatibility_date': '2026-12-01', 'workers_dev': True,
           'kv_namespaces': [{'binding': 'V', 'id': NS}]}, open(f'{OUT}/wrangler.json', 'w'), indent=1)
r = subprocess.run(W + ['deploy', '-c', f'{OUT}/wrangler.json'], env=ENV, capture_output=True, text=True)
print(r.stdout[-600:], r.stderr[-600:])
print('ALBUM-DONE')
