// Private video album: /<key>/ lists the folders, /<key>/f/<folder> lists its videos,
// /<key>/v/<folder>/<slug>.mp4 streams the original MP4 rebuilt from 24 MiB pieces (Range supported),
// add ?dl=1 to download it. Anything else is a 404. The key exists only in the asset paths.
const CH = 24 * 1024 * 1024;
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const mb = (n) => (n / 1048576).toFixed(0) + ' MB';
const mmss = (d) => `${Math.floor(d / 60)}:${String(Math.round(d % 60)).padStart(2, '0')}`;
const nf = () => new Response('Not found', {status: 404, headers: {'x-robots-tag': 'noindex'}});

const CSS = `:root{--bg:#090B10;--navy:#0B0E14;--deep:#171D29;--blue:#397DFF;--glow:#8DB5FF;--card:#E9EEF6;--line:#C9D1DE;--grey:#4A5670;--dim:#2A3448}
*{box-sizing:border-box;margin:0}body{background:radial-gradient(120% 70% at 50% 0%,#121a2b 0%,var(--bg) 60%) fixed;background-color:var(--bg);color:var(--card);font-family:'Inter Tight',system-ui,sans-serif;min-height:100vh;padding:28px 16px 60px}
.wrap{max-width:720px;margin:0 auto}h1{font-weight:600;font-size:26px;letter-spacing:-.01em}.sub{color:var(--line);opacity:.7;font-size:14px;margin-top:6px}
.crumb{display:inline-block;color:var(--glow);text-decoration:none;font-size:14px;margin-bottom:18px}
.folders{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-top:24px}
.folder{display:block;text-decoration:none;color:inherit;background:linear-gradient(180deg,var(--deep),var(--navy));border:1px solid rgba(201,209,222,.14);border-radius:20px;padding:22px 18px}
.folder:active{transform:scale(.98)}.ic{width:44px;height:34px;border-radius:7px;background:var(--blue);position:relative;margin-bottom:16px;box-shadow:0 0 24px rgba(57,125,255,.45)}
.ic:before{content:'';position:absolute;left:0;top:-7px;width:20px;height:9px;border-radius:5px 5px 0 0;background:var(--blue)}
.folder b{display:block;font-size:18px;font-weight:600}.folder span{color:var(--line);opacity:.65;font-size:13px}
.list{margin-top:22px;display:flex;flex-direction:column;gap:12px}
.vid{background:linear-gradient(180deg,var(--deep),var(--navy));border:1px solid rgba(201,209,222,.12);border-radius:18px;padding:14px;display:flex;gap:14px;align-items:center}
.vid video{width:84px;border-radius:10px;background:#000;flex:none}.vid.wide video{width:132px}
.meta{flex:1;min-width:0}.meta b{display:block;font-weight:600;font-size:15px;line-height:1.3}.meta span{display:block;color:var(--line);opacity:.6;font-size:12px;margin-top:4px}
.dl{flex:none;background:var(--blue);color:#fff;text-decoration:none;font-weight:600;font-size:14px;padding:11px 16px;border-radius:12px;box-shadow:0 0 18px rgba(57,125,255,.35)}
.dl:active{transform:scale(.97)}.empty{color:var(--line);opacity:.6;margin-top:24px}
@media (max-width:420px){.vid{flex-wrap:wrap}.vid video,.vid.wide video{width:100%}.dl{width:100%;text-align:center}}`;

const page = (title, body) => new Response(`<!doctype html><html lang=en><head><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><meta name=robots content="noindex,nofollow"><title>${esc(title)}</title><link rel=preconnect href=https://fonts.googleapis.com><link href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;600&display=swap" rel=stylesheet><style>${CSS}</style></head><body><div class=wrap>${body}</div></body></html>`,
  {headers: {'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'x-robots-tag': 'noindex', 'referrer-policy': 'no-referrer'}});

async function manifest(env, req, key) {
  const r = await env.ASSETS.fetch(new Request(new URL(`/${key}/manifest.json`, req.url)));
  return r.ok ? r.json() : null;
}

async function stream(env, req, key, folder, v) {
  const size = v.size, dl = new URL(req.url).searchParams.has('dl');
  let a = 0, b = size - 1, status = 200;
  const m = /bytes=(\d*)-(\d*)/.exec(req.headers.get('range') || '');
  if (m) {
    if (m[1] === '') { a = Math.max(0, size - Number(m[2])); } else { a = Number(m[1]); if (m[2] !== '') b = Math.min(size - 1, Number(m[2])); }
    if (a > b || a >= size) return new Response(null, {status: 416, headers: {'content-range': `bytes */${size}`}});
    status = 206;
  }
  const first = Math.floor(a / CH), last = Math.floor(b / CH);
  let i = first, reader = null;
  const body = new ReadableStream({
    async pull(ctl) {
      for (;;) {
        if (!reader) {
          if (i > last) { ctl.close(); return; }
          const s = Math.max(a, i * CH) - i * CH, e = Math.min(b, (i + 1) * CH - 1) - i * CH;
          const u = new URL(`/${key}/${folder}/${v.slug}/p${String(i).padStart(3, '0')}`, req.url);
          const r = await env.ASSETS.fetch(new Request(u, {headers: {range: `bytes=${s}-${e}`}}));
          if (r.status === 206 || (s === 0 && e === CH - 1) || (s === 0 && r.ok && Number(r.headers.get('content-length')) === e + 1)) reader = r.body.getReader();
          else { const buf = new Uint8Array(await r.arrayBuffer()); ctl.enqueue(buf.subarray(s, e + 1)); i++; return; }
          i++;
        }
        const {done, value} = await reader.read();
        if (done) { reader = null; continue; }
        ctl.enqueue(value); return;
      }
    },
  });
  const h = {'content-type': 'video/mp4', 'accept-ranges': 'bytes', 'content-length': String(b - a + 1), 'cache-control': 'private, max-age=3600', 'x-robots-tag': 'noindex'};
  if (status === 206) h['content-range'] = `bytes ${a}-${b}/${size}`;
  if (dl) h['content-disposition'] = `attachment; filename="${v.slug}.mp4"`;
  return new Response(body, {status, headers: h});
}

export default {
  async fetch(req, env) {
    const p = new URL(req.url).pathname.split('/').filter(Boolean);
    if (!p.length || !/^[A-Za-z0-9]{8,}$/.test(p[0])) return nf();
    const key = p[0], man = await manifest(env, req, key);
    if (!man) return nf();
    if (p.length === 1) {
      return page('Videos', `<h1>Videos</h1><p class=sub>Tap a folder, then Download. Videos save to your phone's Downloads and show up in Gallery.</p><div class=folders>${man.folders.map((f) => `<a class=folder href="/${key}/f/${esc(f.id)}"><div class=ic></div><b>${esc(f.title)}</b><span>${f.videos.length} video${f.videos.length === 1 ? '' : 's'}</span></a>`).join('')}</div>`);
    }
    const f = man.folders.find((x) => x.id === p[2]);
    if (!f) return nf();
    if (p[1] === 'f' && p.length === 3) {
      const rows = f.videos.map((v) => {
        const src = `/${key}/v/${f.id}/${encodeURIComponent(v.slug)}.mp4`;
        return `<div class="vid${v.w > v.h ? ' wide' : ''}"><video src="${src}#t=0.5" preload=metadata controls playsinline></video><div class=meta><b>${esc(v.title)}</b><span>${mmss(v.dur)} · ${v.w}×${v.h} · ${mb(v.size)}</span></div><a class=dl href="${src}?dl=1" download="${esc(v.slug)}.mp4">Download</a></div>`;
      }).join('');
      return page(f.title, `<a class=crumb href="/${key}/">‹ All folders</a><h1>${esc(f.title)}</h1><p class=sub>${f.videos.length} videos, newest first. Full quality, exactly as delivered.</p>${rows ? `<div class=list>${rows}</div>` : '<p class=empty>No videos yet.</p>'}`);
    }
    if (p[1] === 'v' && p.length === 4) {
      const v = f.videos.find((x) => `${x.slug}.mp4` === decodeURIComponent(p[3]));
      return v ? stream(env, req, key, f.id, v) : nf();
    }
    return nf();
  },
};
