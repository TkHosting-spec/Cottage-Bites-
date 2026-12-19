// One Durable Object per chat room. WebSocket hibernation keeps idle rooms free.
const KEEP = 120, MAX_LEN = 400, GAP_MS = 3000;
export const LINK = /(https?:\/\/|www\.|\b[a-z0-9-]+\.(com|net|org|io|co|me|ly|gg|xyz|app|link|shop|store)\b)/i;
const BAD = ['fuck', 'shit', 'cunt', 'nigg', 'faggot', 'retard', 'whore', 'slut', 'bitch'];
export const clean = t => BAD.reduce((s, w) => s.replace(new RegExp(w + '\\w*', 'gi'), m => m[0] + '•'.repeat(m.length - 1)), t);

export class ChatRoom {
  constructor(state, env) {
    this.state = state; this.env = env;
    this.last = new Map();
  }
  async history() { return (await this.state.storage.get('msgs')) || []; }

  async fetch(req) {
    const url = new URL(req.url);
    if (url.pathname === '/history') {
      return new Response(JSON.stringify({ messages: (await this.history()).filter(m => !m.hidden) }), { headers: { 'content-type': 'application/json' } });
    }
    if (url.pathname === '/hide' && req.method === 'POST') {
      const { id } = await req.json();
      const msgs = await this.history();
      const m = msgs.find(x => x.id === id);
      if (m) { m.hidden = true; await this.state.storage.put('msgs', msgs); this.broadcast({ type: 'hide', id }); }
      return new Response('ok');
    }
    if (url.pathname === '/ws') {
      if (req.headers.get('upgrade') !== 'websocket') return new Response('expected websocket', { status: 426 });
      const user = JSON.parse(req.headers.get('x-user'));
      const pair = new WebSocketPair();
      this.state.acceptWebSocket(pair[1]);
      pair[1].serializeAttachment(user);
      pair[1].send(JSON.stringify({ type: 'hello', canPost: user.canPost, online: this.state.getWebSockets().length }));
      this.broadcast({ type: 'online', online: this.state.getWebSockets().length });
      return new Response(null, { status: 101, webSocket: pair[0] });
    }
    return new Response('not found', { status: 404 });
  }

  broadcast(obj) {
    const s = JSON.stringify(obj);
    for (const ws of this.state.getWebSockets()) { try { ws.send(s); } catch {} }
  }

  async webSocketMessage(ws, raw) {
    const user = ws.deserializeAttachment();
    let m; try { m = JSON.parse(raw); } catch { return; }
    if (m.type !== 'say') return;
    const send = (o) => ws.send(JSON.stringify({ ...o, cid: typeof m.cid === 'string' ? m.cid.slice(0, 40) : undefined }));
    if (!user.canPost) return send({ type: 'error', error: 'read_only' });
    let text = String(m.text || '').replace(/\s+/g, ' ').trim();
    if (!text) return;
    if (text.length > MAX_LEN) return send({ type: 'error', error: 'too_long' });
    if (LINK.test(text)) return send({ type: 'error', error: 'no_links' });
    const now = Date.now(), prev = this.last.get(user.id) || 0;
    if (now - prev < GAP_MS) return send({ type: 'error', error: 'slow_down' });
    this.last.set(user.id, now);
    const msg = { id: crypto.randomUUID(), uid: user.id, name: user.name, league: user.league, streak: user.streak, pro: user.pro, text: clean(text), ts: now };
    const msgs = await this.history();
    msgs.push(msg);
    await this.state.storage.put('msgs', msgs.slice(-KEEP));
    this.broadcast({ type: 'msg', msg, cid: typeof m.cid === 'string' ? m.cid.slice(0, 40) : undefined });
    // private conversations feed the inbox: the last message and when it was sent
    const dm = /^dm-(\d+)-(\d+)$/.exec(user.room || '');
    if (dm && this.env && this.env.DB) {
      try { await this.env.DB.prepare(`INSERT INTO dm_threads (room, a, b, last_text, last_uid, last_ts) VALUES (?, ?, ?, ?, ?, ?)
        ON CONFLICT(room) DO UPDATE SET last_text = excluded.last_text, last_uid = excluded.last_uid, last_ts = excluded.last_ts`)
        .bind(user.room, +dm[1], +dm[2], msg.text.slice(0, 160), user.id, now).run(); } catch {}
    }
  }
  async webSocketClose(ws) { this.broadcast({ type: 'online', online: Math.max(0, this.state.getWebSockets().length - 1) }); }
  async webSocketError(ws) { try { ws.close(); } catch {} }
}
