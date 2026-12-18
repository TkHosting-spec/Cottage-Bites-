# Deploy helper for cloud sessions whose proxy rewrites the Authorization header
# (breaks Workers Assets upload, 401). Bundles dist/ into the Worker instead.
# Usage: npm run build && python3 tools/inline_deploy.py . && npx wrangler deploy -c .wrangler/inline/wrangler.json
import base64, json, os, re, sys
app = sys.argv[1]; dist = os.path.join(app, 'dist'); out = os.path.join(app, '.wrangler', 'inline')
CT = {'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8',
      '.png':'image/png','.woff2':'font/woff2','.txt':'text/plain; charset=utf-8','.webmanifest':'application/manifest+json','.json':'application/json','.svg':'image/svg+xml','.ico':'image/x-icon','.jpg':'image/jpeg'}
files = {}
for root, _, names in os.walk(dist):
    for n in names:
        fp = os.path.join(root, n); rel = '/' + os.path.relpath(fp, dist).replace(os.sep, '/')
        files[rel] = [CT.get(os.path.splitext(n)[1], 'application/octet-stream'), base64.b64encode(open(fp,'rb').read()).decode()]
js = f"""import real from '../../worker/index.js';
export {{ ChatRoom }} from '../../worker/chat.js';
const F = {json.dumps(files)};
const cache = new Map();
function bytes(k) {{ if (!cache.has(k)) {{ const b = atob(F[k][1]); const u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); cache.set(k, u); }} return cache.get(k); }}
const ASSETS = {{ async fetch(req) {{
  const url = new URL(req.url); let p = decodeURIComponent(url.pathname);
  if (p.endsWith('/')) p += 'index.html';
  if (!F[p]) p = '/index.html';
  const h = {{ 'content-type': F[p][0], 'cache-control': p.startsWith('/assets/') || p.startsWith('/fonts/') ? 'public, max-age=31536000, immutable' : 'no-cache' }};
  return new Response(req.method === 'HEAD' ? null : bytes(p), {{ headers: h }});
}} }};
export default {{ fetch(req, env, ctx) {{ return real.fetch(req, {{ ...env, ASSETS }}, ctx); }} }};
"""
os.makedirs(out, exist_ok=True)
open(os.path.join(out, 'entry.js'), 'w').write(js)
cfg = open(os.path.join(app, 'wrangler.jsonc')).read()
cfg = re.sub(r'^\s*//.*$', '', cfg, flags=re.M)
c = json.loads(cfg); c.pop('assets'); c['main'] = 'entry.js'
json.dump(c, open(os.path.join(out, 'wrangler.json'), 'w'), indent=1)
print(len(files), 'files')
