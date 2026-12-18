// Millionaire Habits OS: API + chat. Static app is served by Workers Assets.
export { ChatRoom } from './chat.js';

const LEAGUES = ['Iron', 'Bronze', 'Silver', 'Gold', 'Platinum', 'Sapphire', 'Crown'];
const COHORT = 30, PROMOTE = 7, DEMOTE = 5, MAX_WEEK_STARS = 3000;
const enc = new TextEncoder();

const json = (data, status = 200) => new Response(JSON.stringify(data), {
  status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' }
});
const err = (code, status = 400) => json({ error: code }, status);
const hex = buf => [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
const rand = n => hex(crypto.getRandomValues(new Uint8Array(n)));
const sha = async s => hex(await crypto.subtle.digest('SHA-256', enc.encode(s)));

async function hashPass(pw, salt) {
  const key = await crypto.subtle.importKey('raw', enc.encode(pw), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode(salt), iterations: 100000 }, key, 256);
  return hex(bits);
}
function safeEqual(a, b) {
  if (a.length !== b.length) return false;
  let r = 0; for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}

// ISO week key in UTC, e.g. 2026-W51
export function weekKey(t = Date.now()) {
  const d = new Date(t); d.setUTCHours(0, 0, 0, 0);
  const day = (d.getUTCDay() + 6) % 7; d.setUTCDate(d.getUTCDate() - day + 3);
  const y = d.getUTCFullYear(); const jan4 = new Date(Date.UTC(y, 0, 4));
  const w = 1 + Math.round(((d - jan4) / 864e5 - 3 + ((jan4.getUTCDay() + 6) % 7)) / 7);
  return `${y}-W${String(w).padStart(2, '0')}`;
}
const prevWeek = () => weekKey(Date.now() - 7 * 864e5);

async function userFrom(req, env) {
  const h = req.headers.get('authorization') || '';
  const tok = h.startsWith('Bearer ') ? h.slice(7) : new URL(req.url).searchParams.get('token');
  if (!tok || tok.length > 128) return null;
  const s = await env.DB.prepare('SELECT u.* FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token_hash = ?').bind(await sha(tok)).first();
  if (!s || s.banned) return null;
  return s;
}
const isPro = u => u.pro_until > Date.now();
const pub = u => ({ id: u.id, name: u.username, league: u.league, leagueName: LEAGUES[u.league], streak: u.streak, best: u.best_streak, integrity: u.integrity, pro: isPro(u) });

// Settle last week's promotion / demotion lazily, the first time a user is seen in a new week.
async function settle(env, u) {
  const wk = weekKey();
  if (u.league_week === wk) return u;
  const last = await env.DB.prepare('SELECT cohort_id, stars FROM scores WHERE user_id = ? AND week = ?').bind(u.id, prevWeek()).first();
  let league = u.league, move = 0;
  if (last && last.stars > 0) {
    const c = await env.DB.prepare('SELECT size FROM cohorts WHERE id = ?').bind(last.cohort_id).first();
    const above = await env.DB.prepare('SELECT COUNT(*) n FROM scores WHERE cohort_id = ? AND stars > ?').bind(last.cohort_id, last.stars).first();
    const rank = above.n + 1, size = c ? c.size : 1;
    if (rank <= PROMOTE && league < LEAGUES.length - 1) move = 1;
    else if (size >= 10 && rank > size - DEMOTE && league > 0) move = -1;
  }
  league += move;
  await env.DB.prepare('UPDATE users SET league = ?, league_week = ? WHERE id = ?').bind(league, wk, u.id).run();
  return { ...u, league, league_week: wk, lastMove: move };
}

async function cohortFor(env, u, wk) {
  const row = await env.DB.prepare('SELECT cohort_id FROM scores WHERE user_id = ? AND week = ?').bind(u.id, wk).first();
  if (row) return row.cohort_id;
  let c = await env.DB.prepare('SELECT id FROM cohorts WHERE week = ? AND league = ? AND size < ? ORDER BY id LIMIT 1').bind(wk, u.league, COHORT).first();
  if (!c) c = await env.DB.prepare('INSERT INTO cohorts (week, league, size) VALUES (?, ?, 0) RETURNING id').bind(wk, u.league).first();
  await env.DB.batch([
    env.DB.prepare('UPDATE cohorts SET size = size + 1 WHERE id = ?').bind(c.id),
    env.DB.prepare('INSERT INTO scores (user_id, week, cohort_id, league, stars, updated_at) VALUES (?, ?, ?, ?, 0, ?)').bind(u.id, wk, c.id, u.league, Date.now())
  ]);
  return c.id;
}

const USERNAME = /^[A-Za-z0-9_]{3,20}$/;
const ROOMS = ['world', ...LEAGUES.map((_, i) => `league-${i}`)];

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    const p = url.pathname;
    if (!p.startsWith('/api/')) return env.ASSETS.fetch(req);
    try {
      return await route(req, env, url, p);
    } catch (e) {
      console.error(e);
      return err('server_error', 500);
    }
  }
};

async function body(req) { try { return await req.json(); } catch { return {}; } }

async function route(req, env, url, p) {
  const M = req.method;

  if (p === '/api/health') return json({ ok: true, week: weekKey() });

  // ---------- admin (testing + support). Needs the ADMIN_KEY secret.
  if (p.startsWith('/api/admin/')) {
    const k = req.headers.get('x-admin-key') || '';
    if (!env.ADMIN_KEY || env.ADMIN_KEY.length < 16 || !safeEqual(await sha(k), await sha(env.ADMIN_KEY))) return err('forbidden', 403);
    const b = await body(req);
    const x = b.username ? await env.DB.prepare('SELECT * FROM users WHERE username = ?').bind(b.username).first() : null;
    if (p === '/api/admin/grant' && x) {
      const days = Math.max(0, Math.min(3660, +b.days || 0));
      const until = days ? Math.max(Date.now(), x.pro_until) + days * 864e5 : 0;
      await env.DB.prepare('UPDATE users SET pro_until = ? WHERE id = ?').bind(until, x.id).run();
      return json({ ok: true, pro_until: until });
    }
    if (p === '/api/admin/ban' && x) {
      await env.DB.batch([env.DB.prepare('UPDATE users SET banned = ? WHERE id = ?').bind(b.banned === false ? 0 : 1, x.id), env.DB.prepare('DELETE FROM sessions WHERE user_id = ?').bind(x.id)]);
      return json({ ok: true });
    }
    if (p === '/api/admin/hide' && ROOMS.includes(b.room)) {
      await env.CHAT.get(env.CHAT.idFromName(b.room)).fetch('https://chat/hide', { method: 'POST', body: JSON.stringify({ id: b.id }) });
      return json({ ok: true });
    }
    return err('bad_request');
  }

  // ---------- accounts
  if (p === '/api/auth/signup' && M === 'POST') {
    const { username = '', password = '' } = await body(req);
    if (!USERNAME.test(username)) return err('bad_username');
    if (password.length < 8 || password.length > 200) return err('bad_password');
    const salt = rand(16);
    const r = await env.DB.prepare('INSERT INTO users (username, pass_hash, salt, created_at, league_week) VALUES (?, ?, ?, ?, ?) ON CONFLICT(username) DO NOTHING RETURNING *')
      .bind(username, await hashPass(password, salt), salt, Date.now(), weekKey()).first();
    if (!r) return err('username_taken', 409);
    return json(await newSession(env, r));
  }
  if (p === '/api/auth/login' && M === 'POST') {
    const { username = '', password = '' } = await body(req);
    const u = await env.DB.prepare('SELECT * FROM users WHERE username = ?').bind(username).first();
    if (!u || u.banned || !safeEqual(await hashPass(password, u.salt), u.pass_hash)) return err('wrong_login', 401);
    return json(await newSession(env, u));
  }

  let u = await userFrom(req, env);
  if (p === '/api/auth/logout' && M === 'POST') {
    const tok = (req.headers.get('authorization') || '').slice(7);
    if (tok) await env.DB.prepare('DELETE FROM sessions WHERE token_hash = ?').bind(await sha(tok)).run();
    return json({ ok: true });
  }

  // Chat websocket (auth via ?token=)
  const ws = p.match(/^\/api\/chat\/([a-z0-9-]+)\/ws$/);
  if (ws) {
    if (!u) return err('auth', 401);
    if (!ROOMS.includes(ws[1])) return err('no_room', 404);
    u = await settle(env, u);
    const canPost = ws[1] === 'world' || ws[1] === `league-${u.league}`;
    const stub = env.CHAT.get(env.CHAT.idFromName(ws[1]));
    const h = new Headers(req.headers);
    h.set('x-user', JSON.stringify({ ...pub(u), canPost }));
    return stub.fetch(new Request('https://chat/ws', { headers: h }));
  }

  if (!u) return err('auth', 401);

  if (p === '/api/me' && M === 'GET') {
    u = await settle(env, u);
    return json({ user: pub(u), lastMove: u.lastMove || 0, week: weekKey(), leagues: LEAGUES, billing: !!env.BILLING_PROVIDER });
  }

  if (p === '/api/account' && M === 'DELETE') {
    await env.DB.batch([
      env.DB.prepare('DELETE FROM sessions WHERE user_id = ?').bind(u.id),
      env.DB.prepare('DELETE FROM scores WHERE user_id = ?').bind(u.id),
      env.DB.prepare('DELETE FROM sync WHERE user_id = ?').bind(u.id),
      env.DB.prepare('UPDATE users SET partner_id = NULL WHERE partner_id = ?').bind(u.id),
      env.DB.prepare('DELETE FROM users WHERE id = ?').bind(u.id)
    ]);
    return json({ ok: true });
  }

  // ---------- leagues
  if (p === '/api/score' && M === 'POST') {
    u = await settle(env, u);
    const b = await body(req);
    const stars = Math.max(0, Math.min(MAX_WEEK_STARS, Math.floor(+b.stars || 0)));
    const streak = Math.max(0, Math.min(10000, Math.floor(+b.streak || 0)));
    const integrity = Math.max(0, Math.min(100, Math.round(+b.integrity || 0)));
    const today = typeof b.today === 'object' && b.today ? JSON.stringify(b.today).slice(0, 2000) : null;
    const wk = weekKey();
    await cohortFor(env, u, wk);
    await env.DB.batch([
      env.DB.prepare('UPDATE scores SET stars = MAX(stars, ?), updated_at = ? WHERE user_id = ? AND week = ?').bind(stars, Date.now(), u.id, wk),
      env.DB.prepare('UPDATE users SET streak = ?, best_streak = MAX(best_streak, ?), integrity = ?, today_json = COALESCE(?, today_json) WHERE id = ?').bind(streak, streak, integrity, today, u.id)
    ]);
    return json({ ok: true });
  }
  if (p === '/api/league' && M === 'GET') {
    u = await settle(env, u);
    const wk = weekKey();
    const cid = await cohortFor(env, u, wk);
    const rows = await env.DB.prepare(`SELECT u.id, u.username name, u.league, u.streak, u.integrity, u.pro_until > ? pro, s.stars
      FROM scores s JOIN users u ON u.id = s.user_id WHERE s.cohort_id = ? AND u.banned = 0 ORDER BY s.stars DESC, s.updated_at ASC`).bind(Date.now(), cid).all();
    return json({ league: u.league, leagueName: LEAGUES[u.league], week: wk, promote: u.league < LEAGUES.length - 1 ? PROMOTE : 0, demote: u.league > 0 ? DEMOTE : 0, endsAt: weekEnd(), rows: rows.results, me: u.id });
  }
  if (p === '/api/leaders' && M === 'GET') {
    const wk = weekKey();
    const out = [];
    for (let l = LEAGUES.length - 1; l >= 0; l--) {
      const r = await env.DB.prepare(`SELECT u.id, u.username name, u.league, u.streak, u.integrity, u.pro_until > ? pro, s.stars
        FROM scores s JOIN users u ON u.id = s.user_id WHERE s.week = ? AND u.league = ? AND u.banned = 0 ORDER BY s.stars DESC LIMIT 5`).bind(Date.now(), wk, l).all();
      const n = await env.DB.prepare('SELECT COUNT(*) n FROM users WHERE league = ? AND banned = 0').bind(l).first();
      out.push({ league: l, name: LEAGUES[l], members: n.n, top: r.results });
    }
    return json({ week: wk, leagues: out });
  }
  const prof = p.match(/^\/api\/profile\/(\d+)$/);
  if (prof) {
    const x = await env.DB.prepare('SELECT * FROM users WHERE id = ? AND banned = 0').bind(+prof[1]).first();
    if (!x) return err('not_found', 404);
    const s = await env.DB.prepare('SELECT stars FROM scores WHERE user_id = ? AND week = ?').bind(x.id, weekKey()).first();
    return json({ ...pub(x), weekStars: s ? s.stars : 0, since: x.created_at });
  }

  // ---------- chat history + reports
  const hist = p.match(/^\/api\/chat\/([a-z0-9-]+)$/);
  if (hist && M === 'GET') {
    if (!ROOMS.includes(hist[1])) return err('no_room', 404);
    return env.CHAT.get(env.CHAT.idFromName(hist[1])).fetch('https://chat/history');
  }
  if (p === '/api/chat/report' && M === 'POST') {
    const { room, id } = await body(req);
    if (!ROOMS.includes(room) || typeof id !== 'string') return err('bad_request');
    await env.DB.prepare('INSERT OR IGNORE INTO reports (room, msg_id, reporter_id, created_at) VALUES (?, ?, ?, ?)').bind(room, id, u.id, Date.now()).run();
    const n = await env.DB.prepare('SELECT COUNT(*) n FROM reports WHERE room = ? AND msg_id = ?').bind(room, id).first();
    if (n.n >= 3) await env.CHAT.get(env.CHAT.idFromName(room)).fetch('https://chat/hide', { method: 'POST', body: JSON.stringify({ id }) });
    return json({ ok: true });
  }

  // ---------- Pro: billing (provider plugs in here)
  if (p === '/api/billing/checkout' && M === 'POST') {
    const { plan } = await body(req);
    if (!['month', 'year'].includes(plan)) return err('bad_plan');
    if (!env.BILLING_PROVIDER) return err('payments_not_configured', 501);
    return err('provider_not_implemented', 501);
  }
  if (p === '/api/billing/webhook') return err('payments_not_configured', 501);

  // ---------- Pro: sync
  if (p === '/api/sync') {
    if (!isPro(u)) return err('pro_required', 402);
    if (M === 'GET') {
      const r = await env.DB.prepare('SELECT data, updated_at FROM sync WHERE user_id = ?').bind(u.id).first();
      return json(r ? { data: JSON.parse(r.data), updatedAt: r.updated_at } : { data: null, updatedAt: 0 });
    }
    if (M === 'PUT') {
      const raw = await req.text();
      if (raw.length > 900000) return err('too_large', 413);
      const b = JSON.parse(raw);
      const at = Math.floor(+b.updatedAt || Date.now());
      await env.DB.prepare('INSERT INTO sync (user_id, data, updated_at) VALUES (?, ?, ?) ON CONFLICT(user_id) DO UPDATE SET data = excluded.data, updated_at = excluded.updated_at WHERE excluded.updated_at >= sync.updated_at')
        .bind(u.id, JSON.stringify(b.data), at).run();
      return json({ ok: true, updatedAt: at });
    }
  }

  // ---------- Pro: accountability partner
  if (p.startsWith('/api/partner')) {
    if (!isPro(u)) return err('pro_required', 402);
    if (p === '/api/partner' && M === 'GET') {
      if (!u.partner_id) return json({ partner: null, code: u.invite_code });
      const x = await env.DB.prepare('SELECT * FROM users WHERE id = ?').bind(u.partner_id).first();
      if (!x) return json({ partner: null });
      return json({ partner: { ...pub(x), today: x.today_json ? JSON.parse(x.today_json) : null } });
    }
    if (p === '/api/partner/invite' && M === 'POST') {
      const code = rand(4).toUpperCase();
      await env.DB.prepare('UPDATE users SET invite_code = ? WHERE id = ?').bind(code, u.id).run();
      return json({ code });
    }
    if (p === '/api/partner/join' && M === 'POST') {
      const { code = '' } = await body(req);
      const x = await env.DB.prepare('SELECT * FROM users WHERE invite_code = ? AND id != ?').bind(String(code).toUpperCase().slice(0, 16), u.id).first();
      if (!x) return err('bad_code', 404);
      await env.DB.batch([
        env.DB.prepare('UPDATE users SET partner_id = ?, invite_code = NULL WHERE id = ?').bind(u.id, x.id),
        env.DB.prepare('UPDATE users SET partner_id = ? WHERE id = ?').bind(x.id, u.id)
      ]);
      return json({ ok: true });
    }
    if (p === '/api/partner' && M === 'DELETE') {
      await env.DB.batch([
        env.DB.prepare('UPDATE users SET partner_id = NULL WHERE id = ? OR partner_id = ?').bind(u.id, u.id)
      ]);
      return json({ ok: true });
    }
  }

  return err('not_found', 404);
}

function weekEnd() {
  const d = new Date(); d.setUTCHours(0, 0, 0, 0);
  const day = (d.getUTCDay() + 6) % 7; d.setUTCDate(d.getUTCDate() + (7 - day));
  return d.getTime();
}

async function newSession(env, u) {
  const token = rand(32);
  await env.DB.prepare('INSERT INTO sessions (token_hash, user_id, created_at) VALUES (?, ?, ?)').bind(await sha(token), u.id, Date.now()).run();
  return { token, user: pub(u) };
}
