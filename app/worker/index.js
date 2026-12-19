// Millionaire Habits OS: API + chat. Static app is served by Workers Assets.
export { ChatRoom } from './chat.js';
import { LINK, clean } from './chat.js';
import { mentorReply, drillSet, lessonBrief, interviewTurn } from './mentor.js';
import { verifyPhoto } from './verify.js';
import { authRoutes, SESSION_DAYS, validName } from './auth.js';

const LEAGUES = ['Iron', 'Bronze', 'Silver', 'Gold', 'Platinum', 'Sapphire', 'Diamond'];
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
  const th = await sha(tok);
  const s = await env.DB.prepare('SELECT u.*, s.last_seen s_seen, s.created_at s_created FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token_hash = ?').bind(th).first();
  if (!s) return null;
  const seen = s.s_seen || s.s_created, now = Date.now();
  if (now - seen > SESSION_DAYS * 864e5) { await env.DB.prepare('DELETE FROM sessions WHERE token_hash = ?').bind(th).run(); return null; }
  if (s.banned) return null;
  if (now - seen > 864e5) await env.DB.prepare('UPDATE sessions SET last_seen = ? WHERE token_hash = ?').bind(now, th).run();
  return s;
}
const isPro = u => u.pro_until > Date.now();
// usernames: 3-20 letters, numbers or underscores; changeable once every 14 days
const USERNAME = /^[A-Za-z0-9_]{3,20}$/, RENAME_MS = 14 * 864e5;
const RESERVED = /^(admin|administrator|support|proof|mhos|millionaire_?habits.*|moderator|mod|staff|official|system|help|null|undefined)$/i;
const AVATARS = ['flame', 'coins', 'book', 'mic', 'dumbbell', 'car', 'house', 'plane', 'trophy', 'rocket', 'diamond', 'crown'];
// the last four are earned in lessons: lessons passed needed (checked against the account's saved progress)
const AVATAR_LESSONS = { trophy: 1, rocket: 4, diamond: 12, crown: 20 };
// Pro pictures and colour finishes. Stored as 'object' or 'object:finish' ('initials:gold' for initials with a finish).
const PRO_AVATARS = ['bolt', 'globe', 'peak', 'king', 'key', 'watch', 'compass', 'laptop'];
const FINISHES = ['gold', 'rose', 'platinum', 'emerald', 'ruby', 'amethyst', 'obsidian', 'aurora', 'holo'];
const parseAv = v => { if (typeof v !== 'string') return null; const [o, f, x] = v.split(':'); if (x !== undefined) return null;
  const okObj = o === 'initials' || AVATARS.includes(o) || PRO_AVATARS.includes(o); if (!okObj || (f !== undefined && !FINISHES.includes(f)) || (o === 'initials' && !f)) return null;
  return { obj: o, fin: f || null, pro: !!f || PRO_AVATARS.includes(o) }; };
// what others see: Pro looks only while Pro lasts (then the plain object, or initials)
const avRows = rs => (rs || []).map(x => ({ ...x, avatar: avOut(x.avatar, !!x.pro) }));
const avOut = (v, pro) => { const a = parseAv(v); if (!a) return null; if (!a.pro || pro) return v; return a.obj === 'initials' || PRO_AVATARS.includes(a.obj) ? null : a.obj; };
const nextRename = u => (u.username_changed_at || 0) ? u.username_changed_at + RENAME_MS : 0;
const x0 = b => typeof b.username === 'string' && b.username.length > 0;
const NAME_OK = /^[\p{L}\p{M}][\p{L}\p{M} .'’&-]{1,59}$/u, FSLUG = /^[a-z0-9-]{2,40}$/;
const slugOf = n => n.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);
const THEME_IDS = ['night', 'steel', 'orbit', 'crown', 'warp', 'constellation', 'horizon', 'ascend', 'grid', 'silk'], FREE_THEME_IDS = ['night', 'steel'];
const OLD_THEMES = { electric: 'warp', aurora: 'silk', ice: 'horizon', dawn: 'horizon', glacier: 'silk', deep: 'grid' };
const themeOf = u => { const t = OLD_THEMES[u.theme] || u.theme || 'night'; return THEME_IDS.includes(t) && (FREE_THEME_IDS.includes(t) || isPro(u)) ? t : 'night'; };
const pub = u => ({ id: u.id, name: u.username, avatar: avOut(u.avatar, isPro(u)), league: u.league, leagueName: LEAGUES[u.league], streak: u.streak, best: u.best_streak, integrity: u.integrity, pro: isPro(u), goal: u.show_goal === 0 ? '' : (u.goal || ''), bio: u.bio || '', theme: themeOf(u) });
const FREE_AI = 8, PRO_AI = 150;
const pair = (x, y) => x < y ? [x, y] : [y, x];
const EVENTS = new Set(['app_open', 'signup', 'login', 'onboard_done', 'lesson_done', 'stone_done', 'goal_set', 'challenge_done', 'challenge_join', 'mentor_ok', 'mentor_fail', 'sync_fail', 'screen_error', 'share', 'calendar_add', 'support_sent', 'install']);
const today = () => new Date().toISOString().slice(0, 10);
async function friendsWith(env, a, b) { const [x, y] = pair(a, b); const r = await env.DB.prepare("SELECT status FROM friends WHERE a = ? AND b = ?").bind(x, y).first(); return r && r.status === 'friends'; }
async function canRoom(env, u, room) { if (ROOMS.includes(room)) return true; const m = room.match(/^dm-(\d+)-(\d+)$/); if (!m) return false; const a = +m[1], b = +m[2]; if (a >= b || (u.id !== a && u.id !== b)) return false; return friendsWith(env, a, b); }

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


// ---------- Pro bought on the Shopify store (one-time passes, no auto-renew)
const SHOP = 'mh-os-store.myshopify.com';
const PRO_VARIANTS = { month: '69852658598112', year: '69852658630880' };
const PRO_DAYS = { 'PROOF-PRO-1M': 31, 'PROOF-PRO-1Y': 366, '69852658598112': 31, '69852658630880': 366 };
async function addPro(env, uid, days) {
  const x = await env.DB.prepare('SELECT pro_until FROM users WHERE id = ?').bind(uid).first(); if (!x) return;
  await env.DB.prepare('UPDATE users SET pro_until = ? WHERE id = ?').bind(Math.max(Date.now(), x.pro_until || 0) + days * 864e5, uid).run();
}
// a paid order that arrived before its buyer had an account (or bought with the same email): claim it now
async function claimOrders(env, u) {
  if (!u.email) return u;
  const r = await env.DB.prepare('SELECT order_id, days FROM shop_orders WHERE email = ? AND user_id IS NULL').bind(u.email.toLowerCase()).all();
  if (!r.results.length) return u;
  for (const o of r.results) {
    const c = await env.DB.prepare('UPDATE shop_orders SET user_id = ?, claimed_at = ? WHERE order_id = ? AND user_id IS NULL').bind(u.id, Date.now(), o.order_id).run();
    if (c.meta.changes) await addPro(env, u.id, o.days);
  }
  return await env.DB.prepare('SELECT * FROM users WHERE id = ?').bind(u.id).first() || u;
}
async function shopPaid(req, env) {
  const o = await req.json().catch(() => null); if (!o || !o.id) return json({ ok: true });
  if (o.financial_status && !['paid', 'partially_refunded'].includes(o.financial_status)) return json({ ok: true, skipped: 'not_paid' });
  let days = 0;
  for (const li of o.line_items || []) days += (PRO_DAYS[li.sku] || PRO_DAYS[String(li.variant_id)] || 0) * Math.max(1, +li.quantity || 1);
  if (!days) return json({ ok: true, skipped: 'no_pro' });
  const email = String(o.email || o.contact_email || (o.customer && o.customer.email) || '').toLowerCase().trim();
  const attr = (o.note_attributes || []).find(a => a && a.name === 'proof_uid');
  let uid = attr && /^\d+$/.test(String(attr.value)) ? +attr.value : null;
  if (uid && !(await env.DB.prepare('SELECT id FROM users WHERE id = ?').bind(uid).first())) uid = null;
  if (!uid && email) { const x = await env.DB.prepare('SELECT id FROM users WHERE lower(email) = ?').bind(email).first(); if (x) uid = x.id; }
  const ins = await env.DB.prepare('INSERT OR IGNORE INTO shop_orders (order_id, email, user_id, days, created_at, claimed_at) VALUES (?, ?, ?, ?, ?, ?)')
    .bind(String(o.id), email || null, uid, days, Date.now(), uid ? Date.now() : null).run();
  if (ins.meta.changes && uid) await addPro(env, uid, days);
  return json({ ok: true });
}

async function route(req, env, url, p) {
  const M = req.method;

  if (p === '/api/health') return json({ ok: true, week: weekKey() });

  // Shopify "order paid" webhook. The secret token in the address is the lock; only Pro products add time.
  const sh = p.match(/^\/api\/shop\/paid\/([A-Za-z0-9_-]{20,})$/);
  if (sh && M === 'POST') {
    if (!env.SHOP_HOOK_TOKEN || !safeEqual(await sha(sh[1]), await sha(env.SHOP_HOOK_TOKEN))) return err('forbidden', 403);
    return shopPaid(req, env);
  }

  // ---------- admin (testing + support). Needs the ADMIN_KEY secret.
  if (p.startsWith('/api/admin/')) {
    // either the ADMIN_KEY secret, or a signed-in account marked as admin (the in-app review page)
    const k = req.headers.get('x-admin-key') || '';
    const keyOk = !!k && !!env.ADMIN_KEY && env.ADMIN_KEY.length >= 16 && safeEqual(await sha(k), await sha(env.ADMIN_KEY));
    const au = keyOk ? null : await userFrom(req, env);
    if (!keyOk && !(au && au.admin && !au.banned)) return err('forbidden', 403);
    const b = await body(req);
    if (p === '/api/admin/make-admin' && keyOk && x0(b)) {   // key only: an admin account can't create more admins
      const r = await env.DB.prepare('UPDATE users SET admin = ? WHERE username = ?').bind(b.admin === false ? 0 : 1, b.username).run();
      return json({ ok: r.meta.changes === 1 });
    }
    const x = b.username ? await env.DB.prepare('SELECT * FROM users WHERE username = ?').bind(b.username).first() : null;
    if (p === '/api/admin/legal-reports') {
      if (b.close) await env.DB.prepare("UPDATE legal_reports SET status = 'closed' WHERE id = ?").bind(+b.close).run();
      const r = await env.DB.prepare("SELECT id, kind, subject, details, contact, created_at, status FROM legal_reports WHERE status = 'open' ORDER BY id DESC LIMIT 200").all();
      return json({ reports: r.results });
    }
    if (p === '/api/admin/usage') {
      const since = new Date(Date.now() - 14 * 864e5).toISOString().slice(0, 10);
      const ev = await env.DB.prepare('SELECT day, name, n FROM usage_events WHERE day >= ? ORDER BY day DESC, n DESC').bind(since).all();
      const er = await env.DB.prepare('SELECT day, msg, src, n FROM client_errors WHERE day >= ? ORDER BY day DESC, n DESC LIMIT 100').bind(since).all();
      return json({ events: ev.results, errors: er.results });
    }
    if (p === '/api/admin/figure-requests') {
      const r = await env.DB.prepare(`SELECT slug, MIN(name) AS name, COUNT(*) AS votes, MIN(created_at) AS first FROM figure_requests WHERE status = 'pending' GROUP BY slug ORDER BY votes DESC, first LIMIT 200`).all();
      return json({ pending: r.results });
    }
    if (p === '/api/admin/figure-approve' && FSLUG.test(b.slug || '') && NAME_OK.test(String(b.name || '').trim())) {
      const cats = JSON.stringify((Array.isArray(b.cats) ? b.cats : []).filter(c => ['Business', 'Money', 'Creative', 'Sport', 'Mindset'].includes(c)));
      await env.DB.batch([
        env.DB.prepare('INSERT INTO figures (slug, name, known, cats, added_at) VALUES (?, ?, ?, ?, ?) ON CONFLICT(slug) DO UPDATE SET name = excluded.name, known = excluded.known, cats = excluded.cats').bind(b.slug, String(b.name).trim(), String(b.known || 'Their publicly known approach').slice(0, 80), cats, Date.now()),
        env.DB.prepare(`UPDATE figure_requests SET status = 'approved' WHERE slug = ?`).bind(b.slug)
      ]);
      return json({ ok: true });
    }
    if (p === '/api/admin/figure-remove' && FSLUG.test(b.slug || '')) {
      await env.DB.batch([env.DB.prepare('DELETE FROM figures WHERE slug = ?').bind(b.slug), env.DB.prepare(`UPDATE figure_requests SET status = 'declined' WHERE slug = ?`).bind(b.slug)]);
      return json({ ok: true });
    }
    if (p === '/api/admin/figure-decline' && FSLUG.test(b.slug || '')) {
      await env.DB.prepare(`UPDATE figure_requests SET status = 'declined' WHERE slug = ?`).bind(b.slug).run();
      return json({ ok: true });
    }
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

  // ---------- photo proof for "write it down" challenges (no account needed; 12 checks a day per IP, IP kept only as a daily salted hash)
  if (p === '/api/verify-photo' && M === 'POST') {
    const day = today(), ip = await sha('photo:' + day + ':' + (req.headers.get('cf-connecting-ip') || 'local'));
    const mine = await env.DB.prepare('SELECT n FROM ip_usage WHERE ip = ? AND day = ?').bind(ip, day).first();
    if (mine && mine.n >= 12) return err('photo_limit', 429);
    const r = await verifyPhoto(env, await body(req));
    if (r.error) return err(r.error, r.status);
    await env.DB.prepare('INSERT INTO ip_usage (ip, day, n) VALUES (?, ?, 1) ON CONFLICT(ip, day) DO UPDATE SET n = n + 1').bind(ip, day).run();
    return json(r);
  }

  // ---------- first conversation (no account needed; limited per IP, IP stored only as a daily salted hash)
  if (p === '/api/interview' && M === 'POST') {
    if (!env.ANTHROPIC_API_KEY && !env.AI) return err('ai_not_configured', 503);
    const day = today(), cap = +(env.AI_DAILY_CAP || 3000);
    const ip = await sha('ip:' + day + ':' + (req.headers.get('cf-connecting-ip') || 'local'));
    const mine = await env.DB.prepare('SELECT n FROM ip_usage WHERE ip = ? AND day = ?').bind(ip, day).first();
    const all = await env.DB.prepare('SELECT n FROM ai_usage WHERE user_id = 0 AND day = ?').bind(day).first();
    if (mine && mine.n >= 150) return err('interview_limit', 429);
    if (all && all.n >= cap) return err('ai_busy', 429);
    const r = await interviewTurn(env, await body(req));
    if (r.error) return err(r.error, r.status);
    await env.DB.batch([
      env.DB.prepare('INSERT INTO ip_usage (ip, day, n) VALUES (?, ?, 1) ON CONFLICT(ip, day) DO UPDATE SET n = n + 1').bind(ip, day),
      env.DB.prepare('INSERT INTO ai_usage (user_id, day, n) VALUES (0, ?, 1) ON CONFLICT(user_id, day) DO UPDATE SET n = n + 1').bind(day)
    ]);
    return json(r);
  }

  // ---------- accounts
  // ---------- accounts (worker/auth.js)
  if (p.startsWith('/api/auth/')) {
    const r = await authRoutes(req, env, url, p, M, { json, err, body, newSession, userFrom, weekKey });
    if (r) return r;
  }

  // ---------- people added to "Learn from" after a request was approved (public list)
  // ---------- community pulse: real, live counts and the latest public wins (public, so new phones never open to an empty room)
  if (p === '/api/pulse' && M === 'GET') {
    const day = today(), since = Date.now() - 864e5, d0 = Date.parse(day);
    const [members, active, joined, chal, wins, recent, top] = await Promise.all([
      env.DB.prepare('SELECT COUNT(*) n FROM users WHERE banned = 0').first(),
      env.DB.prepare('SELECT COUNT(DISTINCT user_id) n FROM scores WHERE updated_at > ?').bind(since).first(),
      env.DB.prepare('SELECT COUNT(*) n FROM users WHERE created_at >= ?').bind(d0).first(),
      env.DB.prepare('SELECT COUNT(*) n FROM challenge_done WHERE day = ?').bind(day).first(),
      env.DB.prepare('SELECT COUNT(*) n FROM posts WHERE created_at >= ? AND hidden = 0').bind(d0).first(),
      env.DB.prepare(`SELECT p.id, p.text, p.created_at ts, p.respects, u.username name, u.avatar, u.league, u.streak, u.pro_until > ? pro FROM posts p JOIN users u ON u.id = p.user_id
        WHERE p.hidden = 0 AND u.banned = 0 ORDER BY p.id DESC LIMIT 6`).bind(Date.now()).all(),
      env.DB.prepare('SELECT username name, streak, league FROM users WHERE banned = 0 AND streak > 0 ORDER BY streak DESC LIMIT 3').all()
    ]);
    return json({ day, members: members.n, active: active.n, joined: joined.n, challenge: chal.n, wins: wins.n, recent: avRows(recent.results), streaks: top.results, leagues: LEAGUES });
  }

  // ---------- legal: IP infringement, privacy requests, safety and general contact. Open to anyone (rights holders may not have accounts).
  // your own support requests and their status (never anyone else's)
  if (p === '/api/legal/mine' && M === 'GET') {
    const lu = await userFrom(req, env); if (!lu) return err('unauthorized', 401);
    const r = await env.DB.prepare('SELECT id, kind, subject, created_at, status FROM legal_reports WHERE user_id = ? ORDER BY id DESC LIMIT 30').bind(lu.id).all();
    return json({ items: r.results.map(x => ({ ref: 'PR-' + String(x.id).padStart(5, '0'), kind: x.kind, subject: x.subject, at: x.created_at, status: x.status })) });
  }
  // anonymous usage counts and crash reports: event names from a fixed list, counted per day; no user, IP or content kept
  if (p === '/api/events' && M === 'POST') {
    const b = await body(req), day = today();
    const ip = await sha('ev:' + day + ':' + (req.headers.get('cf-connecting-ip') || 'local'));
    const used = await env.DB.prepare('INSERT INTO ip_usage (ip, day, n) VALUES (?, ?, 1) ON CONFLICT(ip, day) DO UPDATE SET n = n + 1 RETURNING n').bind(ip, day).first();
    if (used && used.n > 200) return json({ ok: true });
    const st = [];
    for (const [k, v] of Object.entries(b.events || {}).slice(0, 30)) if (EVENTS.has(k)) st.push(env.DB.prepare('INSERT INTO usage_events (day, name, n) VALUES (?, ?, ?) ON CONFLICT(day, name) DO UPDATE SET n = n + excluded.n').bind(day, k, Math.max(1, Math.min(50, +v || 1))));
    for (const e of (Array.isArray(b.errors) ? b.errors : []).slice(0, 5)) {
      const msg = String(e.msg || '').replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, '[email]').slice(0, 300), src = String(e.src || '').replace(/\?.*/, '').slice(0, 200);
      if (msg) st.push(env.DB.prepare('INSERT INTO client_errors (day, sig, msg, src, n) VALUES (?, ?, ?, ?, 1) ON CONFLICT(day, sig) DO UPDATE SET n = n + 1').bind(day, (await sha(msg + src)).slice(0, 16), msg, src));
    }
    if (st.length) await env.DB.batch(st);
    return json({ ok: true });
  }
  if (p === '/api/legal' && M === 'POST') {
    const b = await body(req);
    const kind = ['ip', 'privacy', 'safety', 'contact', 'bug', 'feedback'].includes(b.kind) ? b.kind : null;
    const details = typeof b.details === 'string' ? b.details.trim().slice(0, 4000) : '';
    const subject = typeof b.subject === 'string' ? b.subject.trim().slice(0, 300) : '';
    const contact = typeof b.contact === 'string' ? b.contact.trim().slice(0, 254) : '';
    if (!kind || details.length < 10) return err('bad_report');
    if (kind === 'ip' && !contact) return err('need_contact');
    const day = today(), ip = await sha('legal:' + day + ':' + (req.headers.get('cf-connecting-ip') || 'local'));  // daily salted hash, never the raw address
    const used = await env.DB.prepare('INSERT INTO ip_usage (ip, day, n) VALUES (?, ?, 1) ON CONFLICT(ip, day) DO UPDATE SET n = n + 1 RETURNING n').bind(ip, day).first();
    if (used && used.n > 10) return err('too_many_attempts', 429);
    const lu = await userFrom(req, env);
    const r = await env.DB.prepare('INSERT INTO legal_reports (user_id, kind, subject, details, contact, created_at) VALUES (?, ?, ?, ?, ?, ?) RETURNING id')
      .bind(lu ? lu.id : null, kind, subject, details, contact, Date.now()).first();
    return json({ ok: true, ref: 'PR-' + String(r.id).padStart(5, '0') });
  }

  if (p === '/api/figures' && M === 'GET') {
    const r = await env.DB.prepare('SELECT slug, name, known, cats FROM figures ORDER BY name LIMIT 500').all();
    return json({ figures: r.results.map(x => ({ id: 'c-' + x.slug, name: x.name, known: x.known, cats: JSON.parse(x.cats || '[]'), custom: true })) });
  }

  let u = await userFrom(req, env);

  // Chat websocket (auth via ?token=)
  const ws = p.match(/^\/api\/chat\/([a-z0-9-]+)\/ws$/);
  if (ws) {
    if (!u) return err('auth', 401);
    if (!(await canRoom(env, u, ws[1]))) return err('no_room', 404);
    u = await settle(env, u);
    const canPost = !!u.email_verified && (ws[1] === 'world' || ws[1] === `league-${u.league}` || ws[1].startsWith('dm-'));
    const stub = env.CHAT.get(env.CHAT.idFromName(ws[1]));
    const h = new Headers(req.headers);
    h.set('x-user', JSON.stringify({ ...pub(u), canPost, room: ws[1] }));
    return stub.fetch(new Request('https://chat/ws', { headers: h }));
  }

  if (!u) return err('auth', 401);

  if (p === '/api/me' && M === 'GET') {
    u = await settle(env, u);
    u = await claimOrders(env, u);
    return json({ user: { ...pub(u), admin: !!u.admin, email: u.email || '', fullName: u.full_name || '', verified: !!u.email_verified, showGoal: u.show_goal !== 0, google: !!u.google_sub, renameAt: nextRename(u) }, lastMove: u.lastMove || 0, week: weekKey(), leagues: LEAGUES, billing: true });
  }

  if (p === '/api/account' && M === 'DELETE') {
    await env.DB.batch([
      env.DB.prepare('DELETE FROM sessions WHERE user_id = ?').bind(u.id),
      env.DB.prepare('DELETE FROM auth_tokens WHERE user_id = ?').bind(u.id),
      env.DB.prepare('DELETE FROM scores WHERE user_id = ?').bind(u.id),
      env.DB.prepare('DELETE FROM sync WHERE user_id = ?').bind(u.id),
      env.DB.prepare('DELETE FROM friends WHERE a = ? OR b = ?').bind(u.id, u.id),
      env.DB.prepare('DELETE FROM respects WHERE user_id = ?').bind(u.id),
      env.DB.prepare('DELETE FROM friend_challenges WHERE from_id = ? OR to_id = ?').bind(u.id, u.id),
      env.DB.prepare('DELETE FROM posts WHERE user_id = ?').bind(u.id),
      env.DB.prepare('DELETE FROM ai_usage WHERE user_id IN (?, ?)').bind(u.id, -u.id),
      env.DB.prepare('DELETE FROM figure_requests WHERE user_id = ?').bind(u.id),
      env.DB.prepare('DELETE FROM challenge_done WHERE user_id = ?').bind(u.id),
      env.DB.prepare('DELETE FROM dm_threads WHERE a = ? OR b = ?').bind(u.id, u.id),
      env.DB.prepare('UPDATE legal_reports SET user_id = NULL WHERE user_id = ?').bind(u.id),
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
    const rows = await env.DB.prepare(`SELECT u.id, u.username name, u.avatar, u.league, u.streak, u.integrity, u.pro_until > ? pro, s.stars
      FROM scores s JOIN users u ON u.id = s.user_id WHERE s.cohort_id = ? AND u.banned = 0 ORDER BY s.stars DESC, s.updated_at ASC`).bind(Date.now(), cid).all();
    return json({ league: u.league, leagueName: LEAGUES[u.league], week: wk, promote: u.league < LEAGUES.length - 1 ? PROMOTE : 0, demote: u.league > 0 ? DEMOTE : 0, endsAt: weekEnd(), rows: avRows(rows.results), me: u.id });
  }
  if (p === '/api/leaders' && M === 'GET') {
    const wk = weekKey();
    const out = [];
    for (let l = LEAGUES.length - 1; l >= 0; l--) {
      const r = await env.DB.prepare(`SELECT u.id, u.username name, u.avatar, u.league, u.streak, u.integrity, u.pro_until > ? pro, s.stars
        FROM scores s JOIN users u ON u.id = s.user_id WHERE s.week = ? AND u.league = ? AND u.banned = 0 ORDER BY s.stars DESC LIMIT 5`).bind(Date.now(), wk, l).all();
      const n = await env.DB.prepare('SELECT COUNT(*) n FROM users WHERE league = ? AND banned = 0').bind(l).first();
      out.push({ league: l, name: LEAGUES[l], members: n.n, top: avRows(r.results) });
    }
    return json({ week: wk, leagues: out });
  }
  const prof = p.match(/^\/api\/profile\/(\d+)$/);
  if (prof) {
    const x = await env.DB.prepare('SELECT * FROM users WHERE id = ? AND banned = 0').bind(+prof[1]).first();
    if (!x) return err('not_found', 404);
    const s = await env.DB.prepare('SELECT stars FROM scores WHERE user_id = ? AND week = ?').bind(x.id, weekKey()).first();
    const wins = await env.DB.prepare('SELECT id, text, created_at ts, respects FROM posts WHERE user_id = ? AND hidden = 0 ORDER BY id DESC LIMIT 6').bind(x.id).all();
    const cnt = await env.DB.prepare(`SELECT (SELECT COUNT(*) FROM friends WHERE (a = ?1 OR b = ?1) AND status = 'friends') friends,
      (SELECT COUNT(*) FROM posts WHERE user_id = ?1 AND hidden = 0) posts, (SELECT COALESCE(SUM(respects), 0) FROM posts WHERE user_id = ?1 AND hidden = 0) respects`).bind(x.id).first();
    let friend = 'none';
    if (x.id !== u.id) { const [a, b] = pair(u.id, x.id); const f = await env.DB.prepare('SELECT status, requester FROM friends WHERE a = ? AND b = ?').bind(a, b).first(); if (f) friend = f.status === 'friends' ? 'friends' : f.requester === u.id ? 'sent' : 'received'; }
    return json({ ...pub(x), weekStars: s ? s.stars : 0, since: x.created_at, wins: wins.results, friend, me: x.id === u.id, counts: cnt, verified: !!x.email_verified });
  }

  // ---------- chat history + reports
  const hist = p.match(/^\/api\/chat\/([a-z0-9-]+)$/);
  if (hist && M === 'GET') {
    if (!(await canRoom(env, u, hist[1]))) return err('no_room', 404);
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

  // ---------- username: check, then change (once every 14 days)
  if (p === '/api/username/check' && M === 'GET') {
    const n = String(url.searchParams.get('u') || '').trim();
    if (!USERNAME.test(n)) return json({ ok: false, reason: 'bad_username' });
    if (n.toLowerCase() === u.username.toLowerCase()) return json({ ok: true, same: true });
    if (RESERVED.test(n) || clean(n) !== n) return json({ ok: false, reason: 'username_taken' });
    const t = await env.DB.prepare('SELECT 1 FROM users WHERE username = ? AND id != ?').bind(n, u.id).first();
    return json({ ok: !t, reason: t ? 'username_taken' : null });
  }
  if (p === '/api/username' && M === 'PUT') {
    const n = String((await body(req)).username || '').trim();
    if (!USERNAME.test(n)) return err('bad_username');
    if (n === u.username) return json({ ok: true, username: n, renameAt: nextRename(u) });
    const next = nextRename(u);
    if (next > Date.now()) return json({ error: 'username_cooldown', renameAt: next }, 429);
    if (RESERVED.test(n) || clean(n) !== n) return err('username_taken', 409);
    if (await env.DB.prepare('SELECT 1 FROM users WHERE username = ? AND id != ?').bind(n, u.id).first()) return err('username_taken', 409);
    const now = Date.now();
    try { await env.DB.prepare('UPDATE users SET username = ?, username_changed_at = ? WHERE id = ?').bind(n, now, u.id).run(); }
    catch { return err('username_taken', 409); }   // someone took it a moment ago (unique index)
    return json({ ok: true, username: n, renameAt: now + RENAME_MS });
  }

  // ---------- profile details
  if (p === '/api/me' && M === 'PUT') {
    const b = await body(req);
    const goal = typeof b.goal === 'string' ? clean(b.goal.replace(/\s+/g, ' ').trim()).slice(0, 120) : null;
    const theme = typeof b.theme === 'string' && THEME_IDS.includes(b.theme) && (FREE_THEME_IDS.includes(b.theme) || isPro(u)) ? b.theme : null;
    const bio = typeof b.bio === 'string' ? clean(b.bio.replace(/\s+/g, ' ').trim()).slice(0, 160) : null;
    if (bio && LINK.test(bio)) return err('no_links');
    const sg = typeof b.showGoal === 'boolean' ? (b.showGoal ? 1 : 0) : null;
    // your name (private, used for greetings and emails): change it as often as you like
    const av = b.avatar === null ? null : parseAv(b.avatar), avatar = b.avatar === null ? '' : (av ? b.avatar : null);   // '' clears it
    if (av && av.pro && !isPro(u)) return err('avatar_pro', 403);
    if (av && AVATAR_LESSONS[av.obj]) {
      const r = await env.DB.prepare('SELECT data FROM sync WHERE user_id = ?').bind(u.id).first();
      let passed = 0; try { passed = Object.values((JSON.parse(r.data) || {}).lessons || {}).filter(x => x && x.passed).length; } catch {}
      if (passed < AVATAR_LESSONS[av.obj]) return err('avatar_locked', 403);
    }
    let fullName = null;
    if (typeof b.fullName === 'string') { fullName = b.fullName.trim().replace(/\s+/g, ' ').slice(0, 80); if (!validName(fullName)) return err('bad_name_full'); }
    await env.DB.prepare(`UPDATE users SET goal = COALESCE(?, goal), theme = COALESCE(?, theme), bio = COALESCE(?, bio), show_goal = COALESCE(?, show_goal), full_name = COALESCE(?, full_name), avatar = CASE WHEN ? IS NULL THEN avatar WHEN ? = '' THEN NULL ELSE ? END WHERE id = ?`).bind(goal, theme, bio, sg, fullName, avatar, avatar, avatar, u.id).run();
    return json({ ok: true });
  }

  // ---------- AI mentor
  if (p === '/api/mentor' && M === 'POST') {
    if (!env.ANTHROPIC_API_KEY && !env.AI) return err('ai_not_configured', 503);
    const day = today(), limit = isPro(u) ? PRO_AI : FREE_AI, cap = +(env.AI_DAILY_CAP || 3000);
    const used = await env.DB.prepare('SELECT user_id, n FROM ai_usage WHERE day = ? AND user_id IN (?, 0)').bind(day, u.id).all();
    const mine = (used.results.find(r => r.user_id === u.id) || { n: 0 }).n, all = (used.results.find(r => r.user_id === 0) || { n: 0 }).n;
    if (mine >= limit) return err(isPro(u) ? 'ai_limit_pro' : 'ai_limit', 429);
    if (all >= cap) return err('ai_busy', 429);
    const mb = await body(req);
    if (mb.mentor && String(mb.mentor.id || '').startsWith('c-')) {   // requested people only once approved
      const f = await env.DB.prepare('SELECT name FROM figures WHERE slug = ?').bind(String(mb.mentor.id).slice(2)).first();
      if (!f) return err('figure_pending', 403);
      mb.mentor.name = f.name;
    }
    const r = await mentorReply(env, mb);
    if (r.error) return err(r.error, r.status);
    await env.DB.batch([
      env.DB.prepare('INSERT INTO ai_usage (user_id, day, n) VALUES (?, ?, 1) ON CONFLICT(user_id, day) DO UPDATE SET n = n + 1').bind(u.id, day),
      env.DB.prepare('INSERT INTO ai_usage (user_id, day, n) VALUES (0, ?, 1) ON CONFLICT(user_id, day) DO UPDATE SET n = n + 1').bind(day)
    ]);
    return json({ text: r.text, left: limit - mine - 1 });
  }

  // ---------- lesson sections (Free 8 new sections a day, Pro 32; counted against the shared AI cap)
  if ((p === '/api/drill' || p === '/api/lesson-brief') && M === 'POST') {
    if (!env.ANTHROPIC_API_KEY && !env.AI) return err('ai_not_configured', 503);
    const day = today(), key = -u.id, cap = +(env.AI_DAILY_CAP || 3000);
    const used = await env.DB.prepare('SELECT user_id, n FROM ai_usage WHERE day = ? AND user_id IN (?, 0)').bind(day, key).all();
    const mine = (used.results.find(r => r.user_id === key) || { n: 0 }).n, all = (used.results.find(r => r.user_id === 0) || { n: 0 }).n;
    if (mine >= (isPro(u) ? 40 : 12)) return err(isPro(u) ? 'lesson_limit_pro' : 'lesson_limit', 429);
    if (all >= cap) return err('ai_busy', 429);
    const r = p === '/api/drill' ? await drillSet(env, await body(req)) : await lessonBrief(env, await body(req));
    if (r.error) return err(r.error, r.status);
    await env.DB.batch([
      env.DB.prepare('INSERT INTO ai_usage (user_id, day, n) VALUES (?, ?, 1) ON CONFLICT(user_id, day) DO UPDATE SET n = n + 1').bind(key, day),
      env.DB.prepare('INSERT INTO ai_usage (user_id, day, n) VALUES (0, ?, 1) ON CONFLICT(user_id, day) DO UPDATE SET n = n + 1').bind(day)
    ]);
    return json(r);
  }

  // ---------- "Learn from" requests: ask for someone who isn't in the list; they appear for everyone once approved
  if (p === '/api/challenge' && M === 'POST') {
    const day = today();
    await env.DB.prepare('INSERT OR IGNORE INTO challenge_done (user_id, day, created_at) VALUES (?, ?, ?)').bind(u.id, day, Date.now()).run();
    const n = await env.DB.prepare('SELECT COUNT(*) n FROM challenge_done WHERE day = ?').bind(day).first();
    return json({ ok: true, count: n.n });
  }
  if (p === '/api/figure-requests' && M === 'GET') {
    const r = await env.DB.prepare('SELECT name, slug, status FROM figure_requests WHERE user_id = ? ORDER BY created_at DESC LIMIT 50').bind(u.id).all();
    return json({ requests: r.results });
  }
  if (p === '/api/figure-requests' && M === 'POST') {
    const name = String((await body(req)).name || '').trim().replace(/\s+/g, ' ');
    if (!NAME_OK.test(name)) return err('bad_name');
    const slug = slugOf(name);
    if (await env.DB.prepare('SELECT 1 FROM figures WHERE slug = ?').bind(slug).first()) return json({ name, slug, status: 'approved' });
    const n = await env.DB.prepare(`SELECT COUNT(*) AS n FROM figure_requests WHERE user_id = ? AND status = 'pending'`).bind(u.id).first();
    if (n.n >= 10) return err('too_many_requests', 429);
    await env.DB.prepare(`INSERT INTO figure_requests (user_id, slug, name, status, created_at) VALUES (?, ?, ?, 'pending', ?) ON CONFLICT(user_id, slug) DO NOTHING`).bind(u.id, slug, name, Date.now()).run();
    return json({ name, slug, status: 'pending' });
  }

  // ---------- people search (by public username)
  if (p === '/api/users' && M === 'GET') {
    const q = (url.searchParams.get('q') || '').trim().slice(0, 20);
    if (q.length < 2) return json({ users: [] });
    const like = q.replace(/[\\%_]/g, c => '\\' + c) + '%';   // usernames contain underscores: escape LIKE wildcards instead of dropping them
    const r = await env.DB.prepare(`SELECT * FROM users WHERE banned = 0 AND id != ? AND username LIKE ? ESCAPE '\\' ORDER BY (username = ?) DESC, streak DESC LIMIT 20`).bind(u.id, like, q).all();
    return json({ users: r.results.map(pub) });
  }

  // ---------- inbox: every private conversation with its last message, plus friends you haven't messaged yet
  if (p === '/api/inbox' && M === 'GET') {
    const t = await env.DB.prepare(`SELECT d.room, d.last_text, d.last_uid, d.last_ts, x.* FROM dm_threads d JOIN users x ON x.id = CASE WHEN d.a = ?1 THEN d.b ELSE d.a END
      WHERE (d.a = ?1 OR d.b = ?1) AND x.banned = 0 ORDER BY d.last_ts DESC LIMIT 100`).bind(u.id).all();
    return json({ threads: t.results.map(x => ({ room: x.room, last: x.last_text, lastMine: x.last_uid === u.id, ts: x.last_ts, user: pub(x) })), league: u.league });
  }

  // ---------- activity: what happened to you while you were away (real events only)
  if (p === '/api/activity' && M === 'GET') {
    const since = Date.now() - 14 * 864e5;
    const [reqs, resp, msgs] = await Promise.all([
      env.DB.prepare(`SELECT f.created_at ts, x.* FROM friends f JOIN users x ON x.id = f.requester WHERE (f.a = ?1 OR f.b = ?1) AND f.status = 'pending' AND f.requester != ?1 AND x.banned = 0 ORDER BY f.created_at DESC LIMIT 30`).bind(u.id).all(),
      env.DB.prepare(`SELECT r.created_at ts, p.id post, p.text, x.* FROM respects r JOIN posts p ON p.id = r.post_id JOIN users x ON x.id = r.user_id
        WHERE p.user_id = ?1 AND r.user_id != ?1 AND r.created_at > ?2 AND x.banned = 0 ORDER BY r.created_at DESC LIMIT 30`).bind(u.id, since).all(),
      env.DB.prepare(`SELECT d.room, d.last_text, d.last_ts ts, x.* FROM dm_threads d JOIN users x ON x.id = d.last_uid
        WHERE (d.a = ?1 OR d.b = ?1) AND d.last_uid != ?1 AND d.last_ts > ?2 ORDER BY d.last_ts DESC LIMIT 30`).bind(u.id, since).all()
    ]);
    const items = [
      ...reqs.results.map(x => ({ kind: 'request', ts: x.ts, user: pub(x) })),
      ...resp.results.map(x => ({ kind: 'respect', ts: x.ts, post: x.post, text: x.text, user: pub(x) })),
      ...msgs.results.map(x => ({ kind: 'message', ts: x.ts, room: x.room, text: x.last_text, user: pub(x) }))
    ].sort((a, b) => b.ts - a.ts).slice(0, 50);
    return json({ items });
  }

  // ---------- friends
  // ---------- challenges between friends
  if (p === '/api/challenges' && M === 'GET') {
    const r = await env.DB.prepare(`SELECT c.*, x.* , c.id AS cid, c.created_at AS c_at FROM friend_challenges c JOIN users x ON x.id = CASE WHEN c.from_id = ?1 THEN c.to_id ELSE c.from_id END
      WHERE (c.from_id = ?1 OR c.to_id = ?1) AND c.status != 'declined' AND x.banned = 0 ORDER BY c.created_at DESC LIMIT 60`).bind(u.id).all();
    const out = { incoming: [], outgoing: [] };
    for (const x of r.results) (x.to_id === u.id ? out.incoming : out.outgoing).push({ id: x.cid, title: x.title, days: x.days, status: x.status, progress: x.progress, lastDay: x.last_day, at: x.c_at, doneAt: x.done_at, user: pub(x) });
    return json(out);
  }
  if (p === '/api/challenges' && M === 'POST') {
    if (!u.email_verified) return err('verify_email', 403);
    const b = await body(req), to = +b.to, title = String(b.title || '').trim().slice(0, 90), days = Math.max(1, Math.min(30, +b.days || 7));
    if (!title) return err('title');
    if (/https?:|www\.|\.[a-z]{2,}\//i.test(title)) return err('no_links');
    const [a, c] = pair(u.id, to);
    const f = await env.DB.prepare("SELECT 1 FROM friends WHERE a = ? AND b = ? AND status = 'friends'").bind(a, c).first();
    if (!f) return err('not_friends', 403);
    const open = await env.DB.prepare("SELECT COUNT(*) n FROM friend_challenges WHERE from_id = ? AND to_id = ? AND status IN ('sent','active')").bind(u.id, to).first();
    if (open.n >= 3) return err('too_many', 429);
    const r = await env.DB.prepare('INSERT INTO friend_challenges (from_id, to_id, title, days, created_at) VALUES (?, ?, ?, ?, ?) RETURNING id').bind(u.id, to, title, days, Date.now()).first();
    return json({ id: r.id });
  }
  const fc = p.match(/^\/api\/challenges\/(\d+)$/);
  if (fc && M === 'POST') {
    const c = await env.DB.prepare('SELECT * FROM friend_challenges WHERE id = ? AND to_id = ?').bind(+fc[1], u.id).first();
    if (!c) return err('not_found', 404);
    const b = await body(req), day = String(b.day || '').slice(0, 10);
    if (b.action === 'accept' && c.status === 'sent') await env.DB.prepare("UPDATE friend_challenges SET status = 'active' WHERE id = ?").bind(c.id).run();
    else if (b.action === 'decline' && c.status === 'sent') await env.DB.prepare("UPDATE friend_challenges SET status = 'declined' WHERE id = ?").bind(c.id).run();
    else if (b.action === 'checkin' && c.status === 'active') {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return err('day');
      if (c.last_day === day) return err('already_today', 409);
      const n = c.progress + 1, done = n >= c.days;
      await env.DB.prepare(`UPDATE friend_challenges SET progress = ?, last_day = ?, status = ?, done_at = ? WHERE id = ?`).bind(n, day, done ? 'done' : 'active', done ? Date.now() : null, c.id).run();
    } else return err('bad_action');
    return json({ ok: true });
  }

  if (p === '/api/friends' && M === 'GET') {
    const r = await env.DB.prepare(`SELECT f.status, f.requester, u.* FROM friends f JOIN users u ON u.id = CASE WHEN f.a = ? THEN f.b ELSE f.a END
      WHERE (f.a = ? OR f.b = ?) AND u.banned = 0 ORDER BY f.created_at DESC LIMIT 300`).bind(u.id, u.id, u.id).all();
    const out = { friends: [], incoming: [], outgoing: [] };
    for (const x of r.results) (x.status === 'friends' ? out.friends : x.requester === u.id ? out.outgoing : out.incoming).push(pub(x));
    return json(out);
  }
  if (p === '/api/friends' && M === 'POST') {
    if (!u.email_verified) return err('verify_email', 403);
    const b = await body(req);
    const x = b.id ? await env.DB.prepare('SELECT * FROM users WHERE id = ? AND banned = 0').bind(+b.id).first()
      : await env.DB.prepare('SELECT * FROM users WHERE username = ? AND banned = 0').bind(String(b.username || '').trim()).first();
    if (!x) return err('no_user', 404);
    if (x.id === u.id) return err('self');
    const [a, c] = pair(u.id, x.id);
    const f = await env.DB.prepare('SELECT * FROM friends WHERE a = ? AND b = ?').bind(a, c).first();
    if (!f) { await env.DB.prepare("INSERT INTO friends (a, b, status, requester, created_at) VALUES (?, ?, 'pending', ?, ?)").bind(a, c, u.id, Date.now()).run(); return json({ status: 'sent' }); }
    if (f.status === 'pending' && f.requester !== u.id) { await env.DB.prepare("UPDATE friends SET status = 'friends' WHERE a = ? AND b = ?").bind(a, c).run(); return json({ status: 'friends' }); }
    return json({ status: f.status === 'friends' ? 'friends' : 'sent' });
  }
  const fr = p.match(/^\/api\/friends\/(\d+)$/);
  if (fr && M === 'DELETE') {
    const [a, c] = pair(u.id, +fr[1]);
    await env.DB.prepare('DELETE FROM friends WHERE a = ? AND b = ?').bind(a, c).run();
    return json({ ok: true });
  }

  // ---------- feed: shared wins
  if (p === '/api/feed' && M === 'GET') {
    const scope = url.searchParams.get('scope') === 'friends' ? 'friends' : 'world';
    const where = scope === 'friends' ? `AND (p.user_id = ?1 OR p.user_id IN (SELECT CASE WHEN a = ?1 THEN b ELSE a END FROM friends WHERE (a = ?1 OR b = ?1) AND status = 'friends'))` : '';
    const r = await env.DB.prepare(`SELECT p.id, p.text, p.created_at ts, p.respects, p.user_id uid, u.username name, u.avatar, u.league, u.streak, u.pro_until > ?2 pro,
      EXISTS(SELECT 1 FROM respects r WHERE r.post_id = p.id AND r.user_id = ?1) mine
      FROM posts p JOIN users u ON u.id = p.user_id WHERE p.hidden = 0 AND u.banned = 0 ${where} ORDER BY p.id DESC LIMIT 40`).bind(u.id, Date.now()).all();
    return json({ posts: avRows(r.results) });
  }
  if (p === '/api/posts' && M === 'POST') {
    if (!u.email_verified) return err('verify_email', 403);
    const b = await body(req);
    const text = String(b.text || '').replace(/\s+/g, ' ').trim();
    if (!text) return err('bad_request');
    if (text.length > 280) return err('too_long');
    if (LINK.test(text)) return err('no_links');
    const last = await env.DB.prepare('SELECT created_at FROM posts WHERE user_id = ? ORDER BY id DESC LIMIT 1').bind(u.id).first();
    if (last && Date.now() - last.created_at < 60000) return err('slow_down', 429);
    const r = await env.DB.prepare('INSERT INTO posts (user_id, text, created_at) VALUES (?, ?, ?) RETURNING id').bind(u.id, clean(text), Date.now()).first();
    return json({ id: r.id });
  }
  const po = p.match(/^\/api\/posts\/(\d+)\/(respect|report)$/);
  if (po && M === 'POST') {
    const id = +po[1];
    if (po[2] === 'respect') {
      const had = await env.DB.prepare('DELETE FROM respects WHERE post_id = ? AND user_id = ? RETURNING post_id').bind(id, u.id).first();
      if (!had) await env.DB.prepare('INSERT OR IGNORE INTO respects (post_id, user_id, created_at) VALUES (?, ?, ?)').bind(id, u.id, Date.now()).run();
      await env.DB.prepare('UPDATE posts SET respects = (SELECT COUNT(*) FROM respects WHERE post_id = ?) WHERE id = ?').bind(id, id).run();
      return json({ mine: !had });
    }
    await env.DB.prepare('INSERT OR IGNORE INTO reports (room, msg_id, reporter_id, created_at) VALUES (?, ?, ?, ?)').bind('feed', String(id), u.id, Date.now()).run();
    const n = await env.DB.prepare("SELECT COUNT(*) n FROM reports WHERE room = 'feed' AND msg_id = ?").bind(String(id)).first();
    if (n.n >= 3) await env.DB.prepare('UPDATE posts SET hidden = 1 WHERE id = ?').bind(id).run();
    return json({ ok: true });
  }
  const pd = p.match(/^\/api\/posts\/(\d+)$/);
  if (pd && M === 'DELETE') { await env.DB.prepare('DELETE FROM posts WHERE id = ? AND user_id = ?').bind(+pd[1], u.id).run(); return json({ ok: true }); }

  // ---------- Pro: billing (provider plugs in here)
  if (p === '/api/billing/checkout' && M === 'POST') {
    const { plan } = await body(req);
    if (!['month', 'year'].includes(plan)) return err('bad_plan');
    // Shopify checkout for a one-time pass, tied to this account (and its email as a backup)
    const q = new URLSearchParams();
    if (u.email) q.set('checkout[email]', u.email);
    q.set('attributes[proof_uid]', String(u.id));
    q.set('attributes[proof_user]', u.username);
    return json({ url: `https://${SHOP}/cart/${PRO_VARIANTS[plan]}:1?${q}` });
  }

  // ---------- Pro: sync
  // every account keeps its own private copy of the app's data (story, plan, record, conversations, achievements)
  if (p === '/api/sync') {
    if (M === 'GET') {
      const r = await env.DB.prepare('SELECT data, updated_at FROM sync WHERE user_id = ?').bind(u.id).first();
      const resetAt = u.reset_at || 0;   // an account reset: every device starts over from the saved copy
      return json(r ? { data: JSON.parse(r.data), updatedAt: r.updated_at, resetAt } : { data: null, updatedAt: 0, resetAt });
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
  await env.DB.prepare('INSERT INTO sessions (token_hash, user_id, created_at, last_seen) VALUES (?, ?, ?, ?)').bind(await sha(token), u.id, Date.now(), Date.now()).run();
  return { token, user: { ...pub(u), admin: !!u.admin, email: u.email || '', fullName: u.full_name || '', verified: !!u.email_verified } };
}
