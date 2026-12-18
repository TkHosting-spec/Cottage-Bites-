// Online layer. The app never depends on it: when offline, calls fail quietly and the phone keeps working.
import { useEffect, useState } from 'preact/hooks';
import { getState, streaks, weekPoints, keptPct, dayDone, replaceState, dk } from './store.js';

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
async function call(path, { method = 'GET', body, auth = true } = {}) {
  const headers = { 'content-type': 'application/json' };
  if (auth && session) headers.authorization = 'Bearer ' + session.token;
  let res;
  try { res = await fetch('/api' + path, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) }); }
  catch { throw new ApiError('offline', 0); }
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && auth && session) setSession(null);
  if (!res.ok) throw new ApiError(data.error || 'error', res.status);
  return data;
}

export async function signup(username, password) { const r = await call('/auth/signup', { method: 'POST', body: { username, password }, auth: false }); setSession({ token: r.token, user: r.user }); pushScore(true); return r; }
export async function login(username, password) { const r = await call('/auth/login', { method: 'POST', body: { username, password }, auth: false }); setSession({ token: r.token, user: r.user }); await refreshMe(); pushScore(true); return r; }
export async function logout() { try { await call('/auth/logout', { method: 'POST' }); } catch {} setSession(null); }
export async function deleteAccount() { await call('/account', { method: 'DELETE' }); setSession(null); }
export async function refreshMe() {
  if (!session) return null;
  try { const r = await call('/me'); setSession({ ...session, user: r.user, lastMove: r.lastMove, billing: r.billing, checkedAt: Date.now() }); return r; }
  catch (e) { return null; }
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
export const fetchLesson = b => call('/drill', { method: 'POST', body: b });
export const approvedFigures = () => call('/figures', { auth: false });
export const myFigureRequests = () => call('/figure-requests');
export const requestFigure = name => call('/figure-requests', { method: 'POST', body: { name } });
export const interview = messages => call('/interview', { method: 'POST', body: { messages }, auth: false });
export const askMentor = (mentor, messages, context) => call('/mentor', { method: 'POST', body: { mentor, messages, context } });
export const friends = () => call('/friends');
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
  if (remote.data && remote.updatedAt > local.updatedAt) { replaceState(remote.data); return 'pulled'; }
  await call('/sync', { method: 'PUT', body: { data: getState(), updatedAt: getState().updatedAt } });
  return 'pushed';
}

export const ERR = {
  offline: 'You’re offline. Everything on your phone still works.',
  bad_username: 'Usernames are 3–20 letters, numbers or _.',
  bad_password: 'Use at least 8 characters.',
  username_taken: 'That username is taken.',
  wrong_login: 'Username or password is wrong.',
  slow_down: 'One message every few seconds.',
  no_links: 'Links aren’t allowed in chat.',
  too_long: 'Keep it under 400 characters.',
  read_only: 'You can read this lounge. Reach the league to post.',
  payments_not_configured: 'Payments open soon. Pro isn’t on sale yet.',
  pro_required: 'This needs Pro.',
  bad_code: 'That code didn’t work.',
  ai_not_configured: 'The AI mentor isn’t switched on yet. Your scoreboard still works.',
  ai_busy: 'The mentor is busy right now. Try again in a minute.',
  ai_error: 'The mentor couldn’t answer. Try again.',
  ai_limit: 'That’s today’s 8 free mentor messages. Pro gives you 150 a day.',
  figure_pending: 'That request is still pending. They’ll appear in Learn from once they’re added.',
  bad_name: 'Type the person’s name as it’s usually written.',
  too_many_requests: 'You have 10 requests waiting already. We’ll get to them.',
  interview_limit: 'Too many interviews from this network today. Let’s keep going here.',
  lesson_limit: 'That’s today’s 3 new lessons. Replay any lesson, or go Pro for 15 a day.',
  lesson_limit_pro: 'That’s 15 new lessons today. Replay any lesson, or come back tomorrow.',
  ai_limit_pro: 'That’s today’s mentor limit. It resets at midnight UTC.',
  bad_mentor: 'Pick a mentor from the library.',
  no_user: 'No one has that username.',
  self: 'That’s you.',
  no_room: 'You can only message friends.',
  auth: 'Log in first.'
};
export const errText = e => ERR[e && e.code] || 'Something went wrong. Try again.';

// review page (signed-in admin account; the worker checks admin on every call)
export const adminPending = () => call('/admin/figure-requests', { method: 'POST', body: {} });
export const adminApprove = f => call('/admin/figure-approve', { method: 'POST', body: f });
export const adminDecline = slug => call('/admin/figure-decline', { method: 'POST', body: { slug } });
export const adminRemove = slug => call('/admin/figure-remove', { method: 'POST', body: { slug } });
