// Accounts: email + password sign-up, login, email verification, forgot/reset password, change password,
// sessions that last across app restarts, logout (this device or everywhere).
// Passwords are hashed with PBKDF2-SHA256 (100,000 rounds, per-user random salt) and never stored or returned.
// Verification and reset links carry a random one-time token; only its SHA-256 hash is stored, and it expires.

const enc = new TextEncoder();
const hex = buf => [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
export const rand = n => hex(crypto.getRandomValues(new Uint8Array(n)));
export const sha = async s => hex(await crypto.subtle.digest('SHA-256', enc.encode(s)));
export async function hashPass(pw, salt) {
  const key = await crypto.subtle.importKey('raw', enc.encode(pw), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode(salt), iterations: 100000 }, key, 256);
  return hex(bits);
}
export function safeEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  let r = 0; for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}

export const SESSION_DAYS = 180;          // a session lasts this long after the last time it was used
const VERIFY_HOURS = 48, RESET_MINUTES = 60;
const EMAIL = /^[^\s@"(),:;<>[\]\\]{1,64}@(?:[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?\.)+[A-Za-z]{2,24}$/;
const NAME = /^[\p{L}\p{M}][\p{L}\p{M} .'’-]{0,79}$/u;
const COMMON = new Set(['password', 'password1', 'password12', 'password123', 'password1234', '123456789', '1234567890', 'qwertyuiop', 'qwerty123', 'iloveyou1', 'abc123456', '11111111', '1q2w3e4r5t', 'letmein123', 'welcome123', 'football1', 'baseball1', 'monkey123', 'dragon123', 'sunshine1', 'princess1', 'passw0rd', 'p@ssword1', 'trustno1', 'starwars1', 'master123', 'shadow123', 'qwerty1234', 'zaq12wsx', 'millionaire1', 'proof12345']);

export const normEmail = e => typeof e === 'string' ? e.trim().toLowerCase() : '';
export const validEmail = e => e.length <= 254 && EMAIL.test(e);
export const validName = n => typeof n === 'string' && NAME.test(n.trim().replace(/\s+/g, ' '));
// returns an error code, or '' when the password is acceptable
export function passwordProblem(pw, email = '', name = '') {
  if (typeof pw !== 'string' || pw.length < 10) return 'password_short';
  if (pw.length > 128) return 'password_long';
  if (!(pw.length >= 16 || (/[A-Za-z]/.test(pw) && /[0-9\W_]/.test(pw)))) return 'password_simple';
  const low = pw.toLowerCase();
  if (COMMON.has(low) || /^(.)\1+$/.test(pw) || /^(0123456789|1234567890|abcdefghij)/.test(low)) return 'password_common';
  const local = email.split('@')[0];
  if (local.length >= 4 && low.includes(local)) return 'password_personal';
  if (name && name.split(/\s+/).some(w => w.length >= 4 && low.includes(w.toLowerCase()))) return 'password_personal';
  return '';
}

// ---------- rate limits (per key, fixed window), stored in D1 so they hold across worker instances
export async function limited(env, key, max, windowMs) {
  const now = Date.now();
  const r = await env.DB.prepare(`INSERT INTO auth_limits (k, n, reset_at) VALUES (?, 1, ?)
    ON CONFLICT(k) DO UPDATE SET n = CASE WHEN auth_limits.reset_at < ? THEN 1 ELSE auth_limits.n + 1 END,
    reset_at = CASE WHEN auth_limits.reset_at < ? THEN excluded.reset_at ELSE auth_limits.reset_at END RETURNING n`)
    .bind(key, now + windowMs, now, now).first();
  return r && r.n > max;
}
const ipOf = req => req.headers.get('cf-connecting-ip') || 'local';

// ---------- one-time tokens for email verification and password reset
async function newToken(env, userId, kind, ms) {
  const t = rand(32);
  await env.DB.batch([
    env.DB.prepare('DELETE FROM auth_tokens WHERE user_id = ? AND kind = ?').bind(userId, kind),
    env.DB.prepare('INSERT INTO auth_tokens (token_hash, user_id, kind, expires_at, created_at) VALUES (?, ?, ?, ?, ?)').bind(await sha(t), userId, kind, Date.now() + ms, Date.now())
  ]);
  return t;
}
async function useToken(env, t, kind) {
  if (typeof t !== 'string' || !/^[0-9a-f]{64}$/.test(t)) return null;
  const h = await sha(t);
  const r = await env.DB.prepare('DELETE FROM auth_tokens WHERE token_hash = ? AND kind = ? RETURNING user_id, expires_at').bind(h, kind).first();
  if (!r || r.expires_at < Date.now()) return null;
  return r.user_id;
}

// ---------- email (Resend, Brevo or Mailjet, chosen by EMAIL_PROVIDER; key in the EMAIL_API_KEY secret)
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function mailHtml(title, lines, button, link, foot) {
  return `<!doctype html><html><body style="margin:0;background:#090B10;font-family:Inter,Helvetica,Arial,sans-serif;color:#E9EEF6">
<table width="100%" cellpadding="0" cellspacing="0" style="background:#090B10;padding:40px 16px"><tr><td align="center">
<table width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;background:#0B0E14;border:1px solid #171D29;border-radius:18px;padding:36px 30px">
<tr><td style="font-size:12px;letter-spacing:3px;color:#8DB5FF;font-weight:600">PROOF · MILLIONAIRE HABITS OS</td></tr>
<tr><td style="padding-top:22px;font-size:24px;font-weight:600;color:#ffffff">${esc(title)}</td></tr>
${lines.map(l => `<tr><td style="padding-top:14px;font-size:15px;line-height:1.6;color:#C9D1DE">${esc(l)}</td></tr>`).join('')}
<tr><td style="padding-top:26px"><a href="${esc(link)}" style="display:inline-block;background:#397DFF;color:#ffffff;text-decoration:none;font-weight:600;font-size:15px;padding:14px 26px;border-radius:12px">${esc(button)}</a></td></tr>
<tr><td style="padding-top:22px;font-size:12px;line-height:1.6;color:#4A5670">${esc(foot)}<br>If the button doesn't work, paste this link into your browser:<br><span style="color:#8DB5FF;word-break:break-all">${esc(link)}</span></td></tr>
</table></td></tr></table></body></html>`;
}
export async function sendMail(env, to, subject, html, text) {
  const key = env.EMAIL_API_KEY, from = env.EMAIL_FROM || '', provider = (env.EMAIL_PROVIDER || '').toLowerCase();
  if (!key || !from || !provider) {
    if (env.DEV_EMAIL_LOG === '1') { console.log(`[dev email] to=${to} subject=${subject}\n${text}`); return true; }
    return false;
  }
  try {
    let res;
    if (provider === 'resend') {
      res = await fetch('https://api.resend.com/emails', { method: 'POST', headers: { authorization: 'Bearer ' + key, 'content-type': 'application/json' },
        body: JSON.stringify({ from, to: [to], subject, html, text }) });
    } else if (provider === 'brevo') {
      const m = from.match(/^(.*)<(.+)>$/), sender = m ? { name: m[1].trim(), email: m[2].trim() } : { email: from };
      res = await fetch('https://api.brevo.com/v3/smtp/email', { method: 'POST', headers: { 'api-key': key, 'content-type': 'application/json', accept: 'application/json' },
        body: JSON.stringify({ sender, to: [{ email: to }], subject, htmlContent: html, textContent: text }) });
    } else if (provider === 'mailjet') {
      // EMAIL_API_KEY holds "apiKey:secretKey"
      const m = from.match(/^(.*)<(.+)>$/), sender = m ? { Name: m[1].trim(), Email: m[2].trim() } : { Email: from };
      res = await fetch('https://api.mailjet.com/v3.1/send', { method: 'POST', headers: { authorization: 'Basic ' + btoa(key), 'content-type': 'application/json' },
        body: JSON.stringify({ Messages: [{ From: sender, To: [{ Email: to }], Subject: subject, HTMLPart: html, TextPart: text }] }) });
    } else return false;
    if (!res.ok) console.error('email', provider, res.status, (await res.text()).slice(0, 300));
    return res.ok;
  } catch (e) { console.error('email', e && e.message); return false; }
}
const appUrl = (env, url) => (env.APP_URL || url.origin).replace(/\/$/, '');
async function sendVerify(env, url, u) {
  const t = await newToken(env, u.id, 'verify', VERIFY_HOURS * 36e5), link = `${appUrl(env, url)}/#/verify?t=${t}`;
  const first = (u.full_name || '').split(' ')[0];
  return sendMail(env, u.email, 'Confirm your email for Proof',
    mailHtml(`Confirm your email${first ? ', ' + first : ''}`, ['Tap the button to confirm this is your email address. It keeps your account, your story and your progress safe.'], 'Confirm my email', link, `This link works once and expires in ${VERIFY_HOURS} hours. If you didn't create a Proof account, you can ignore this email.`),
    `Confirm your email for Proof: ${link}\n\nThis link works once and expires in ${VERIFY_HOURS} hours. If you didn't create a Proof account, ignore this email.`);
}
async function sendReset(env, url, u) {
  const t = await newToken(env, u.id, 'reset', RESET_MINUTES * 6e4), link = `${appUrl(env, url)}/#/reset?t=${t}`;
  return sendMail(env, u.email, 'Reset your Proof password',
    mailHtml('Reset your password', ['Someone (hopefully you) asked to reset the password for your Proof account. Tap the button to choose a new one.'], 'Choose a new password', link, `This link works once and expires in ${RESET_MINUTES} minutes. If you didn't ask for this, ignore this email; your password stays the same.`),
    `Reset your Proof password: ${link}\n\nThis link works once and expires in ${RESET_MINUTES} minutes. If you didn't ask for this, ignore this email.`);
}

// a public handle for leagues and chat, from the first name and last initial (e.g. Tariro_M); never the email
async function handleFor(env, name) {
  const parts = name.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z ]/g, '').trim().split(/\s+/).filter(Boolean);
  let base = (parts[0] || 'Member').slice(0, 14);
  if (parts.length > 1) base += '_' + parts[parts.length - 1][0].toUpperCase();
  if (base.length < 3) base = (base + 'member').slice(0, 6);
  for (let i = 0; i < 8; i++) {
    const h = i === 0 ? base : `${base.slice(0, 15)}${Math.floor(10 + Math.random() * (i < 4 ? 90 : 9990))}`;
    if (!(await env.DB.prepare('SELECT 1 FROM users WHERE username = ?').bind(h).first())) return h;
  }
  return 'Member' + rand(4);
}

const DUMMY_SALT = 'f3c1a9b0e27d4c55a1b2c3d4e5f60718';
export async function authRoutes(req, env, url, p, M, { json, err, body, newSession, userFrom, weekKey }) {
  const ip = ipOf(req);

  if (p === '/api/auth/signup' && M === 'POST') {
    const b = await body(req);
    const name = typeof b.name === 'string' ? b.name.trim().replace(/\s+/g, ' ') : '', email = normEmail(b.email), pw = b.password;
    if (!validName(name)) return err('bad_name_full');
    if (!validEmail(email)) return err('bad_email');
    if (typeof b.confirm === 'string' && b.confirm !== pw) return err('password_mismatch');
    const pp = passwordProblem(pw, email, name); if (pp) return err(pp);
    if (await limited(env, 'signup:' + ip, 8, 36e5)) return err('too_many_attempts', 429);
    if (await env.DB.prepare('SELECT 1 FROM users WHERE email = ?').bind(email).first()) return err('email_taken', 409);
    const salt = rand(16), handle = await handleFor(env, name);
    const u = await env.DB.prepare(`INSERT INTO users (username, email, full_name, pass_hash, salt, created_at, league_week, email_verified, pass_changed_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, 0, ?) ON CONFLICT DO NOTHING RETURNING *`)
      .bind(handle, email, name.slice(0, 80), await hashPass(pw, salt), salt, Date.now(), weekKey(), Date.now()).first();
    if (!u) return err('email_taken', 409);
    const sent = await sendVerify(env, url, u);
    return json({ ...(await newSession(env, u)), emailSent: sent });
  }

  // public settings the sign-in screen needs (the Google client ID is public by design)
  if (p === '/api/auth/config' && M === 'GET') return json({ google: env.GOOGLE_CLIENT_ID || '' });

  // Continue with Google: the phone gets a signed ID token from Google; Google checks its signature for us,
  // we check it was issued for this app, then log in the matching account or create one.
  if (p === '/api/auth/google' && M === 'POST') {
    if (!env.GOOGLE_CLIENT_ID) return err('google_off', 503);
    if (await limited(env, 'google:' + ip, 40, 36e5)) return err('too_many_attempts', 429);
    const b = await body(req), cred = typeof b.credential === 'string' ? b.credential : '';
    if (!cred || cred.length > 4096) return err('google_failed', 401);
    let t = null;
    try { const r = await fetch('https://oauth2.googleapis.com/tokeninfo?id_token=' + encodeURIComponent(cred)); if (r.ok) t = await r.json(); } catch {}
    if (!t || t.aud !== env.GOOGLE_CLIENT_ID || !['accounts.google.com', 'https://accounts.google.com'].includes(t.iss)
      || !t.sub || Number(t.exp) * 1000 < Date.now()) return err('google_failed', 401);
    const email = normEmail(t.email || ''), gverified = t.email_verified === true || t.email_verified === 'true';
    if (!validEmail(email) || !gverified) return err('google_unverified', 401);
    let u = await env.DB.prepare('SELECT * FROM users WHERE google_sub = ?').bind(t.sub).first();
    let created = false;
    if (!u) {
      u = await env.DB.prepare('SELECT * FROM users WHERE email = ?').bind(email).first();
      if (u) {   // same email Google has verified: link Google to the existing account
        if (u.google_sub && u.google_sub !== t.sub) return err('google_failed', 401);
        await env.DB.prepare('UPDATE users SET google_sub = ?, email_verified = 1 WHERE id = ?').bind(t.sub, u.id).run();
        u = { ...u, google_sub: t.sub, email_verified: 1 };
      } else {
        let name = typeof t.name === 'string' ? t.name.trim().replace(/\s+/g, ' ').slice(0, 80) : '';
        if (!validName(name)) name = (typeof t.given_name === 'string' && validName(t.given_name.trim())) ? t.given_name.trim() : 'Member';
        // no password yet: a random one nobody knows; "Forgot password" sets a real one if they ever want it
        const salt = rand(16), handle = await handleFor(env, name);
        u = await env.DB.prepare(`INSERT INTO users (username, email, full_name, pass_hash, salt, created_at, league_week, email_verified, pass_changed_at, google_sub)
          VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?, ?) ON CONFLICT DO NOTHING RETURNING *`)
          .bind(handle, email, name, await hashPass(rand(32), salt), salt, Date.now(), weekKey(), Date.now(), t.sub).first();
        if (!u) return err('google_failed', 409);
        created = true;
      }
    }
    if (u.banned) return err('banned', 403);
    return json({ ...(await newSession(env, u)), created });
  }

  if (p === '/api/auth/login' && M === 'POST') {
    const b = await body(req), id = typeof b.email === 'string' ? b.email.trim() : '', pw = typeof b.password === 'string' ? b.password : '';
    if (!id || !pw) return err('wrong_login', 401);
    if (await limited(env, 'login-ip:' + ip, 60, 36e5) || await limited(env, 'login:' + id.toLowerCase(), 10, 15 * 6e4)) return err('too_many_attempts', 429);
    // email, or the username of an account made before emails were added
    const u = id.includes('@') ? await env.DB.prepare('SELECT * FROM users WHERE email = ?').bind(normEmail(id)).first()
      : await env.DB.prepare('SELECT * FROM users WHERE username = ?').bind(id).first();
    const h = await hashPass(pw, u ? u.salt : DUMMY_SALT);   // hash even when there's no such account, so timing doesn't reveal it
    if (!u || !safeEqual(h, u.pass_hash)) return err('wrong_login', 401);
    if (u.banned) return err('banned', 403);
    return json(await newSession(env, u));
  }

  if (p === '/api/auth/forgot' && M === 'POST') {
    const email = normEmail((await body(req)).email);
    if (!validEmail(email)) return err('bad_email');
    if (await limited(env, 'forgot-ip:' + ip, 10, 36e5) || await limited(env, 'forgot:' + email, 3, 36e5)) return err('too_many_attempts', 429);
    const u = await env.DB.prepare('SELECT * FROM users WHERE email = ? AND banned = 0').bind(email).first();
    let sent = true;
    if (u) sent = await sendReset(env, url, u);
    if (!sent) return err('email_not_configured', 503);
    return json({ ok: true });   // the same answer whether or not the account exists
  }

  if (p === '/api/auth/reset' && M === 'POST') {
    const b = await body(req);
    if (await limited(env, 'reset-ip:' + ip, 20, 36e5)) return err('too_many_attempts', 429);
    if (typeof b.confirm === 'string' && b.confirm !== b.password) return err('password_mismatch');
    const peek = typeof b.token === 'string' && /^[0-9a-f]{64}$/.test(b.token) ? await env.DB.prepare('SELECT u.email, u.full_name FROM auth_tokens t JOIN users u ON u.id = t.user_id WHERE t.token_hash = ? AND t.kind = ?').bind(await sha(b.token), 'reset').first() : null;
    if (!peek) return err('bad_link', 400);
    const pp = passwordProblem(b.password, peek.email || '', peek.full_name || ''); if (pp) return err(pp);
    const id = await useToken(env, b.token, 'reset');
    if (!id) return err('bad_link', 400);
    const salt = rand(16);
    // a reset also proves the person owns the email, and signs out every other device
    await env.DB.batch([
      env.DB.prepare('UPDATE users SET pass_hash = ?, salt = ?, pass_changed_at = ?, email_verified = 1 WHERE id = ?').bind(await hashPass(b.password, salt), salt, Date.now(), id),
      env.DB.prepare('DELETE FROM sessions WHERE user_id = ?').bind(id),
      env.DB.prepare('DELETE FROM auth_tokens WHERE user_id = ? AND kind = ?').bind(id, 'reset')
    ]);
    const u = await env.DB.prepare('SELECT * FROM users WHERE id = ?').bind(id).first();
    if (!u || u.banned) return err('banned', 403);
    return json(await newSession(env, u));
  }

  if (p === '/api/auth/verify' && M === 'POST') {
    if (await limited(env, 'verify-ip:' + ip, 30, 36e5)) return err('too_many_attempts', 429);
    const id = await useToken(env, (await body(req)).token, 'verify');
    if (!id) return err('bad_link', 400);
    await env.DB.prepare('UPDATE users SET email_verified = 1 WHERE id = ?').bind(id).run();
    return json({ ok: true });
  }

  // ---------- signed in
  if (!p.startsWith('/api/auth/')) return null;
  const u = await userFrom(req, env);
  if (!u) return err('auth', 401);
  const tok = (req.headers.get('authorization') || '').slice(7);

  if (p === '/api/auth/logout' && M === 'POST') {
    if (tok) await env.DB.prepare('DELETE FROM sessions WHERE token_hash = ?').bind(await sha(tok)).run();
    return json({ ok: true });
  }
  if (p === '/api/auth/logout-all' && M === 'POST') {
    await env.DB.prepare('DELETE FROM sessions WHERE user_id = ?').bind(u.id).run();
    return json({ ok: true });
  }
  if (p === '/api/auth/resend' && M === 'POST') {
    if (u.email_verified) return json({ ok: true, verified: true });
    if (!u.email) return err('no_email');
    if (await limited(env, 'resend:' + u.id, 4, 36e5)) return err('too_many_attempts', 429);
    if (!(await sendVerify(env, url, u))) return err('email_not_configured', 503);
    return json({ ok: true });
  }
  if (p === '/api/auth/password' && M === 'POST') {
    const b = await body(req);
    if (await limited(env, 'chpw:' + u.id, 10, 36e5)) return err('too_many_attempts', 429);
    if (!safeEqual(await hashPass(typeof b.current === 'string' ? b.current : '', u.salt), u.pass_hash)) return err('wrong_password', 401);
    if (typeof b.confirm === 'string' && b.confirm !== b.password) return err('password_mismatch');
    const pp = passwordProblem(b.password, u.email || '', u.full_name || ''); if (pp) return err(pp);
    const salt = rand(16);
    await env.DB.batch([
      env.DB.prepare('UPDATE users SET pass_hash = ?, salt = ?, pass_changed_at = ? WHERE id = ?').bind(await hashPass(b.password, salt), salt, Date.now(), u.id),
      env.DB.prepare('DELETE FROM sessions WHERE user_id = ? AND token_hash != ?').bind(u.id, await sha(tok))
    ]);
    return json({ ok: true });
  }
  // accounts made before emails existed: add name + email (needs the current password)
  if (p === '/api/auth/email' && M === 'POST') {
    const b = await body(req), email = normEmail(b.email), name = typeof b.name === 'string' ? b.name.trim().replace(/\s+/g, ' ') : (u.full_name || '');
    if (await limited(env, 'chemail:' + u.id, 6, 36e5)) return err('too_many_attempts', 429);
    if (!safeEqual(await hashPass(typeof b.password === 'string' ? b.password : '', u.salt), u.pass_hash)) return err('wrong_password', 401);
    if (!validEmail(email)) return err('bad_email');
    if (name && !validName(name)) return err('bad_name_full');
    if (await env.DB.prepare('SELECT 1 FROM users WHERE email = ? AND id != ?').bind(email, u.id).first()) return err('email_taken', 409);
    await env.DB.prepare('UPDATE users SET email = ?, full_name = ?, email_verified = CASE WHEN email = ? THEN email_verified ELSE 0 END WHERE id = ?').bind(email, name.slice(0, 80) || null, email, u.id).run();
    const fresh = await env.DB.prepare('SELECT * FROM users WHERE id = ?').bind(u.id).first();
    const sent = fresh.email_verified ? true : await sendVerify(env, url, fresh);
    return json({ ok: true, emailSent: sent });
  }
  return null;
}
