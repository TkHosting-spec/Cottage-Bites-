// Stand-in for the Messages API used only by the local mentor test: records each request and answers by mode.
const http = require('http');
let mode = 'ok', reqs = [];
http.createServer((q, r) => {
  let b = ''; q.on('data', c => b += c); q.on('end', () => {
    const u = new URL(q.url, 'http://x');
    if (u.pathname === '/_mode') { mode = u.searchParams.get('m'); reqs = u.searchParams.get('reset') ? [] : reqs; r.end('ok'); return; }
    if (u.pathname === '/_reqs') { r.setHeader('content-type', 'application/json'); r.end(JSON.stringify(reqs)); return; }
    const body = JSON.parse(b || '{}'); reqs.push({ path: u.pathname, body, headers: q.headers });
    const last = (body.messages || []).at(-1), n = reqs.length;
    const send = () => {
      if (mode === 'error') { r.statusCode = 500; r.setHeader('content-type', 'application/json'); r.end(JSON.stringify({ type: 'error', error: { type: 'api_error', message: 'boom' } })); return; }
      if (mode === 'auth') { r.statusCode = 401; r.setHeader('content-type', 'application/json'); r.end(JSON.stringify({ type: 'error', error: { type: 'authentication_error', message: 'bad key' } })); return; }
      r.setHeader('content-type', 'application/json');
      r.end(JSON.stringify({ id: 'msg_' + n, type: 'message', role: 'assistant', model: body.model, stop_reason: 'end_turn',
        content: [{ type: 'text', text: `Reply ${n} to: ${String(last && last.content).slice(0, 60)}` }], usage: { input_tokens: 1, output_tokens: 1 } }));
    };
    setTimeout(send, mode === 'slow' ? 2500 : 300);
  });
}).listen(8791, '127.0.0.1', () => console.log('stub on 8791'));
