import { track } from './telemetry.js';
// Online layer. The app never depends on it: when offline, calls fail quietly and the phone keeps working.
import { useEffect, useState } from 'preact/hooks';
import { getState, update, onChange, resetAll, streaks, weekPoints, keptPct, dayDone, replaceState, dk } from './store.js';

const SKEY = 'mhos.session';
let session = (() => { try { return JSON.parse(localStorage.getItem(SKEY)) || null; } catch { return null; } })();
const subs = new Set();
function setSession(s) { session = s; try { s ? localStorage.setItem(SKEY, JSON.stringify(s)) : localStorage.removeItem(SKEY); } catch {} subs.forEach(f => f(session)); }
export const getSession = () => session;
export function useSession() {
  const [s, set] = useState(session);
  useEffect(() => { subs.add(set); return () => subs.delete(set); }, []);
  return s;
}
export const isPro = () => !!(session && session.user && session.user.pro);

export class ApiError extends Error { constructor(code, status) { super(code); this.code = code; this.status = status; } }

// ---------- server health: a failed request or a 5xx marks our server as having trouble; any good answer clears it
let health = { down: false, since: 0 };
const hsubs = new Set();
function setDown(d) { if (health.down === d) return; health = { down: d, since: d ? Date.now() : 0 }; hsubs.forEach(f => f(health)); }
export const getHealth = () => health;
export function useHealth() {
  const [h, set] = useState(health);
  useEffect(() => { hsubs.add(set); set(health); return () => hsubs.delete(set); }, []);
  return h;
}
export async function pingServer() {
  try { const r = await fetch('/api/auth/config', { cache: 'no-store' }); setDown(r.status >= 500); return r.ok; }
  catch { setDown(true); return false; }
}
async function call(path, { method = 'GET', body, auth = true, timeout = 20000 } = {}) {
  const headers = { 'content-type': 'application/json' };
  if (auth && session) headers.authorization = 'Bearer ' + session.token;
  const ac = new AbortController(), timer = setTimeout(() => ac.abort(), timeout);
  let res;
  try { res = await fetch('/api' + path, { method, headers, body: body === undefined ? undefined : JSON.stringify(body), signal: ac.signal }); }
  catch (e) {
    if (ac.signal.aborted) throw new ApiError('timeout', 0);
    setDown(true); throw new ApiError(navigator.onLine === false ? 'offline' : 'network', 0);
  } finally { clearTimeout(timer); }
  const data = await res.json().catch(() => ({}));
  // an answer from our server with a known reason (e.g. the AI service failed) means the server itself is fine
  setDown(res.status >= 500 && !data.error);
  if (res.status === 401 && auth && session) setSession(null);
  if (!res.ok) { const e = new ApiError(data.error || 'error', res.status); e.data = data; throw e; }
  return data;
}

// ---------- accounts: email + password, verification, reset; the session token persists on this phone
// Each account owns its data: on sign-in the phone takes the account's saved copy; local data made before any
// account is adopted by the first account, but another person's data is never carried into a different account.
async function adopt(r, created) {
  setSession({ token: r.token, user: r.user });
  const local = getState();
  let remote = null; try { remote = await call('/sync'); } catch {}
  if (remote && remote.data) replaceState({ ...remote.data, owner: r.user.id });
  else { if (local.owner && local.owner !== r.user.id) resetAll(); update(d => { d.owner = r.user.id; }); await pushNow(); }
  pushScore(true); refreshMe();
  return r;
}
export async function signup(name, email, password, confirm) { const r = await call('/auth/signup', { method: 'POST', body: { name, email, password, confirm }, auth: false }); track('signup'); return adopt(r, true); }
export async function googleConfig() { try { return (await call('/auth/config', { auth: false })).google || ''; } catch { return ''; } }
export async function googleLogin(credential) { const r = await call('/auth/google', { method: 'POST', body: { credential }, auth: false }); await adopt(r, r.created); return r; }
export async function login(email, password) { const r = await call('/auth/login', { method: 'POST', body: { email, password }, auth: false }); track('login'); return adopt(r, false); }
export const forgotPassword = email => call('/auth/forgot', { method: 'POST', body: { email }, auth: false });
export const verifyEmail = token => call('/auth/verify', { method: 'POST', body: { token }, auth: false });
export async function resetPassword(token, password, confirm) { const r = await call('/auth/reset', { method: 'POST', body: { token, password, confirm }, auth: false }); return adopt(r, false); }
export const resendVerify = () => call('/auth/resend', { method: 'POST' });
export const changePassword = (current, password, confirm) => call('/auth/password', { method: 'POST', body: { current, password, confirm } });
export const addEmail = (name, email, password) => call('/auth/email', { method: 'POST', body: { name, email, password } });
// logging out saves everything to the account first, then removes it from this phone
export async function logout(everywhere = false) {
  try { await pushNow(); } catch {}
  try { await call(everywhere ? '/auth/logout-all' : '/auth/logout', { method: 'POST' }); } catch {}
  setSession(null); resetAll();
  try { localStorage.removeItem('proof.discovery'); } catch {}
}
export async function deleteAccount() { await call('/account', { method: 'DELETE' }); setSession(null); resetAll(); try { localStorage.removeItem('proof.discovery'); } catch {} }
export async function refreshMe() {
  if (!session) return null;
  try { const r = await call('/me'); setSession({ ...session, user: r.user, lastMove: r.lastMove, billing: r.billing, checkedAt: Date.now() }); return r; }
  catch (e) { return null; }
}
// client-side password check, the same rules the server applies (the server is the one that decides)
export function passwordIssue(pw, email = '', name = '') {
  if (pw.length < 10) return 'At least 10 characters';
  if (pw.length > 128) return 'At most 128 characters';
  if (!(pw.length >= 16 || (/[A-Za-z]/.test(pw) && /[0-9\W_]/.test(pw)))) return 'Mix letters with a number or symbol';
  const low = pw.toLowerCase(), local = email.split('@')[0].toLowerCase();
  if (/^(.)\1+$/.test(pw) || /^(password|qwerty|123456|abc123|letmein|welcome)/.test(low)) return 'Too common';
  if (local.length >= 4 && low.includes(local)) return 'Don’t use your email in it';
  if (name && name.split(/\s+/).some(w => w.length >= 4 && low.includes(w.toLowerCase()))) return 'Don’t use your name in it';
  return '';
}
export const emailOk = e => /^[^\s@"(),:;<>[\]\\]{1,64}@(?:[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?\.)+[A-Za-z]{2,24}$/.test(e.trim()) && e.trim().length <= 254;

// ---------- the account's private copy of everything: story, plan, record, conversations, achievements
let syncTimer, pushing = null;
export async function pushNow() {
  if (!session) return;
  const s = getState();
  pushing = call('/sync', { method: 'PUT', body: { data: s, updatedAt: s.updatedAt || Date.now() } }).then(() => update(d => { d.syncedAt = Date.now(); }, { touch: false })).catch(e => { if (navigator.onLine) track('sync_fail'); });
  return pushing;
}
export function startAutoSync() {
  // after any change, save to the account a few seconds later (and when the app goes to the background)
  let last = getState().updatedAt;
  onChange(st => { if (!session || st.updatedAt === last) return; last = st.updatedAt; clearTimeout(syncTimer); syncTimer = setTimeout(pushNow, 4000); });
  addEventListener('visibilitychange', () => { if (document.hidden && session) { clearTimeout(syncTimer); pushNow(); } });
  addEventListener('online', () => session && pushNow());
  // on open, take the account's copy if another device saved something newer
  if (session) call('/sync').then(r => { if (r.resetAt && r.resetAt > (getState().resetSeen || 0)) { try { localStorage.removeItem('proof.discovery'); } catch {} replaceState({ ...(r.data || {}), owner: session.user.id, resetSeen: r.resetAt }); location.hash = '#/'; return; } if (r.data && r.updatedAt > (getState().updatedAt || 0)) replaceState({ ...r.data, owner: session.user.id }); else if (!r.data || r.updatedAt < (getState().updatedAt || 0)) pushNow(); }).catch(() => {});
}

let scoreTimer;
export function pushScore(now = false) {
  if (!session) return;
  clearTimeout(scoreTimer);
  scoreTimer = setTimeout(async () => {
    const s = getState(), k = dk(), dd = dayDone(s, k);
    const today = { date: k, done: dd.done, total: dd.total };
    try { await call('/score', { method: 'POST', body: { stars: weekPoints(s), streak: streaks(s).current, integrity: keptPct(s) || 0, today } }); } catch {}
  }, now ? 0 : 4000);
}

export const league = () => call('/league');
export const leaders = () => call('/leaders');
export const profile = id => call('/profile/' + id);
export const chatHistory = room => call('/chat/' + room);
export const report = (room, id) => call('/chat/report', { method: 'POST', body: { room, id } });
export const checkout = plan => call('/billing/checkout', { method: 'POST', body: { plan } });
export const partner = () => call('/partner');
export const saveMe = b => call('/me', { method: 'PUT', body: b });
export const checkUsername = u => call('/username/check?u=' + encodeURIComponent(u));
export const changeUsername = username => call('/username', { method: 'PUT', body: { username } });
export const fetchLesson = b => call('/drill', { method: 'POST', body: b, timeout: 60000 });
export const fetchBrief = b => call('/lesson-brief', { method: 'POST', body: b, timeout: 60000 });
export const approvedFigures = () => call('/figures', { auth: false });
export const myFigureRequests = () => call('/figure-requests');
export const requestFigure = name => call('/figure-requests', { method: 'POST', body: { name } });
export const interview = (messages, known = {}, finish = false) => call('/interview', { method: 'POST', body: { messages, known, finish, turns: messages.filter(m => m.role === 'user').length }, auth: false });
export const askMentor = (mentor, messages, context) => call('/mentor', { method: 'POST', body: { mentor, messages, context }, timeout: 60000 });
export const friends = () => call('/friends');
export const searchUsers = q => call('/users?q=' + encodeURIComponent(q));
export const inbox = () => call('/inbox');
export const activity = () => call('/activity');
export const sendLegal = b => call('/legal', { method: 'POST', body: b, auth: !!session }).then(r => { track('support_sent'); return r; });
export const myRequests = () => call('/legal/mine');
export const addFriend = b => call('/friends', { method: 'POST', body: b });
export const removeFriend = id => call('/friends/' + id, { method: 'DELETE' });
export const feed = scope => call('/feed?scope=' + scope);
export const postWin = text => call('/posts', { method: 'POST', body: { text } });
export const respect = id => call(`/posts/${id}/respect`, { method: 'POST' });
export const reportPost = id => call(`/posts/${id}/report`, { method: 'POST' });
export const deletePost = id => call('/posts/' + id, { method: 'DELETE' });
export const dmRoom = (a, b) => `dm-${Math.min(a, b)}-${Math.max(a, b)}`;
export const partnerInvite = () => call('/partner/invite', { method: 'POST' });
export const partnerJoin = code => call('/partner/join', { method: 'POST', body: { code } });
export const partnerLeave = () => call('/partner', { method: 'DELETE' });

export function chatSocket(room) {
  const proto = location.protocol === 'https:' ? 'wss' : 'ws';
  return new WebSocket(`${proto}://${location.host}/api/chat/${room}/ws?token=${encodeURIComponent(session.token)}`);
}

// Pro sync: newest copy wins.
export async function syncNow() {
  const local = getState();
  const remote = await call('/sync');
  if (remote.data && remote.updatedAt > local.updatedAt) { replaceState({ ...remote.data, owner: session.user.id }); return 'pulled'; }
  await pushNow();
  return 'pushed';
}

export const ERR = {
  username_taken: 'That username is taken. Try another one.',
  username_cooldown: 'You can change your username once every 2 weeks.',
  bad_username: 'Usernames are 3 to 20 letters, numbers or underscores.',
  avatar_locked: 'Pass more lessons to unlock that picture.',
  avatar_pro: 'That picture or finish is part of Pro.',
  offline: 'You’re offline. Everything on your phone still works.',
  bad_email: 'That email address doesn’t look right. Check it and try again.',
  bad_name_full: 'Type your name using letters (spaces, hyphens and apostrophes are fine).',
  email_taken: 'There’s already an account with that email. Log in instead, or reset your password.',
  password_short: 'Your password needs at least 10 characters.',
  password_long: 'Your password can be at most 128 characters.',
  password_simple: 'Mix letters with at least one number or symbol (or use 16+ characters).',
  password_common: 'That password is too common. Choose something harder to guess.',
  password_personal: 'Don’t use your name or email in your password.',
  password_mismatch: 'The two passwords don’t match.',
  wrong_login: 'That email and password don’t match an account.',
  wrong_password: 'Your current password is wrong.',
  too_many_attempts: 'Too many attempts. Wait a few minutes and try again.',
  bad_report: 'Add a few more details so we can act on it.',
  need_contact: 'Add an email address so we can reply to you about the claim.',
  google_off: 'Google sign-in isn’t switched on yet. Use your email for now.',
  google_failed: 'Google sign-in didn’t work. Try again, or use your email.',
  google_unverified: 'That Google account has no confirmed email. Use your email instead.',
  bad_link: 'This link has expired or has already been used. Ask for a new one.',
  email_not_configured: 'We couldn’t send the email right now. Please try again later.',
  verify_email: 'Confirm your email first. Check your inbox for the link.',
  banned: 'This account has been suspended.',
  no_email: 'Add an email to your account first.',
  slow_down: 'One message every few seconds.',
  no_links: 'Links aren’t allowed in chat.',
  too_long: 'Keep it under 400 characters.',
  read_only: 'You can read this lounge. Reach the league to post.',
  payments_not_configured: 'Payments open soon. Pro isn’t on sale yet.',
  pro_required: 'This needs Pro.',
  bad_code: 'That code didn’t work.',
  ai_not_configured: 'The AI mentor isn’t switched on yet. Your scoreboard still works.',
  photo_limit: 'That’s a lot of photos today. Try again tomorrow.',
  photo_too_big: 'That photo is too large. Try again.',
  ai_key_rejected: 'The AI mentor isn’t switched on yet. Your scoreboard still works.',
  ai_no_credit: 'The AI mentor isn’t switched on yet. Your scoreboard still works.',
  ai_busy: 'The AI is at capacity right now. Try again a little later (the daily allowance resets at midnight UTC).',
  ai_error: 'The mentor couldn’t answer. Try again.',
  timeout: 'That took too long. Check your connection and try again.',
  network: 'Couldn’t reach the server. Check your connection and try again.',
  empty: 'Type a message first.',
  ai_limit: 'That’s today’s 8 free mentor messages. Pro gives you 150 a day.',
  figure_pending: 'That request is still pending. They’ll appear in Learn from once they’re added.',
  bad_name: 'Type the person’s name as it’s usually written.',
  too_many_requests: 'You have 10 requests waiting already. We’ll get to them.',
  too_many: 'You already have 3 open challenges with this friend.',
  not_friends: 'You can only challenge friends.',
  already_today: 'Already checked in today. Come back tomorrow.',
  interview_limit: 'Too many interviews from this network today. Let’s keep going here.',
  lesson_limit: 'That’s today’s new lesson material (12 a day). Replay any section, or go Pro for 40 a day.',
  lesson_limit_pro: 'That’s today’s 40 pieces of new lesson material. Replay any section, or come back tomorrow.',
  ai_limit_pro: 'That’s today’s mentor limit. It resets at midnight UTC.',
  bad_mentor: 'Pick a mentor from the library.',
  no_user: 'No one has that username.',
  self: 'That’s you.',
  no_room: 'You can only message friends.',
  auth: 'Your session ended. Log in again.'
};
export const errText = e => ERR[e && e.code] || 'Something went wrong. Try again.';

// review page (signed-in admin account; the worker checks admin on every call)
export const adminPending = () => call('/admin/figure-requests', { method: 'POST', body: {} });
export const adminApprove = f => call('/admin/figure-approve', { method: 'POST', body: f });
export const adminDecline = slug => call('/admin/figure-decline', { method: 'POST', body: { slug } });
export const adminRemove = slug => call('/admin/figure-remove', { method: 'POST', body: { slug } });

// community pulse (public) and the shared daily challenge
export const pulse = () => call('/pulse', { auth: false });
export const challengeDoneApi = () => call('/challenge', { method: 'POST', body: {} });
export const verifyPhoto = (kind, image, goal) => call('/verify-photo', { method: 'POST', body: { kind, image, goal }, timeout: 45000 });

// ---------- challenges between friends
export const friendChallenges = () => call('/challenges');
export const sendChallenge = (to, title, days) => call('/challenges', { method: 'POST', body: { to, title, days } });
export const actChallenge = (id, action) => call('/challenges/' + id, { method: 'POST', body: { action, day: dk() } });
