"""Fetch a finished voiceover from the Manus "Claude voices" chat (S9TM5WvgkuMXdCFC3uy7wb).
usage:
  python3 tools/manus/voice.py timings <name> <outdir>   # parse the 'ready' reply: <outdir>/raw.json (line spans), words-raw.json
  python3 tools/manus/voice.py audio <name> <out.mp3>     # ask Manus to upload /home/ubuntu/<name>.mp3 via a presigned S3 link, then download it
"""
import base64, json, re, subprocess, sys, time
TASK = 'S9TM5WvgkuMXdCFC3uy7wb'
H = ['-H', 'x-manus-api-key: dummy', '-H', 'content-type: application/json']


def api(method, path, body=None):
    cmd = ['curl', '-sS', '-m', '60', '-X', method, 'https://api.manus.ai/v2/' + path, *H]
    if body is not None:
        cmd += ['-d', json.dumps(body)]
    return json.loads(subprocess.run(cmd, capture_output=True, text=True).stdout)


def messages(n=60):
    return api('GET', f'task.listMessages?task_id={TASK}&limit={n}&order=desc').get('messages', [])


def timings(name, outdir):
    for m in messages():
        a = m.get('assistant_message') or {}
        c = a.get('content') or ''
        if f'{name}.wav' not in c or '[[' not in c:
            continue
        # a reply can hold several voices: keep only this one's '### <name>.wav' section
        secs = [mm.start() for mm in re.finditer(r'^###', c, re.M)]
        mine = [i for i in secs if c.startswith(f'### {name}.wav', i)]
        if mine:
            nxt = [i for i in secs if i > mine[0]]
            c = c[mine[0]: nxt[0] if nxt else len(c)]
        lists = []
        for mm in re.finditer(r'\[\s*\[', c):
            depth, j = 0, mm.start()
            for k in range(j, len(c)):
                depth += c[k] == '['
                depth -= c[k] == ']'
                if depth == 0:
                    try:
                        lists.append(json.loads(c[j:k + 1]))
                    except Exception:
                        pass
                    break
        spans = next((l for l in lists if l and all(isinstance(x, list) and len(x) == 2 and all(isinstance(v, (int, float)) for v in x) for x in l)), None)
        words = next((l for l in lists if l and isinstance(l[0], list) and len(l[0]) == 3 and isinstance(l[0][0], str)), None)
        if spans and words:
            json.dump(spans, open(f'{outdir}/raw.json', 'w'))
            json.dump(words, open(f'{outdir}/words-raw.json', 'w'))
            print(name, len(spans), 'lines', len(words), 'words', 'end', spans[-1][1])
            return
    sys.exit(f'no complete timings reply for {name} yet')


def audio(name, out):
    r = api('POST', 'file.upload', {'filename': f'{name}.mp3'})
    b64 = base64.b64encode(r['upload_url'].encode()).decode()
    msg = (f"FIRST ACTION (link expires in 3 minutes): convert /home/ubuntu/{name}.wav to MP3 (libmp3lame 256 kbps, 48 kHz mono, no changes) "
           f"as /home/ubuntu/{name}.mp3 and upload it:\ncurl -sS -o /dev/null -w '%{{http_code}}\\n' -X PUT --upload-file /home/ubuntu/{name}.mp3 \"$(echo '{b64}' | base64 -d)\"\n"
           "Then reply only with the HTTP status, and carry on with the remaining voiceovers.")
    api('POST', 'task.sendMessage', {'task_id': TASK, 'message': {'content': msg}})
    fid = r['file']['id']
    for _ in range(60):
        time.sleep(6)
        d = api('GET', f'file.detail?file_id={fid}')
        if d.get('file', {}).get('status') == 'uploaded':
            subprocess.run(['curl', '-sS', '-m', '120', '-o', out, d['download_url']], check=True)
            print('downloaded', out, d['file']['bytes'])
            return
    sys.exit('upload did not arrive in time')


if __name__ == '__main__':
    {'timings': timings, 'audio': audio}[sys.argv[1]](*sys.argv[2:])
