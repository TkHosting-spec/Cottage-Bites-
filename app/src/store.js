// Local-first state. Everything works offline; the account only adds online features.
import { useEffect, useState } from 'preact/hooks';

const KEY = 'mhos.v1';
export const DAY = 864e5;
export const INTEREST = 0.05, INTEREST_CAP_DAYS = 14;
export const PTS = { keep: 10, urge: 5, shutdown: 15, rule: 5, win: 3 };
export const LEAGUES = ['Iron', 'Bronze', 'Silver', 'Gold', 'Platinum', 'Sapphire', 'Crown'];

export const pad = n => String(n).padStart(2, '0');
export const dk = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const parseDk = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
export const addDays = (k, n) => { const d = parseDk(k); d.setDate(d.getDate() + n); return dk(d); };
export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);

export function weekKey(t = Date.now()) {
  const d = new Date(t); d.setUTCHours(0, 0, 0, 0);
  const day = (d.getUTCDay() + 6) % 7; d.setUTCDate(d.getUTCDate() - day + 3);
  const y = d.getUTCFullYear(); const jan4 = new Date(Date.UTC(y, 0, 4));
  const w = 1 + Math.round(((d - jan4) / DAY - 3 + ((jan4.getUTCDay() + 6) % 7)) / 7);
  return `${y}-W${pad(w)}`;
}

const fresh = () => ({
  v: 1, createdAt: Date.now(), onboarded: false,
  promises: [],            // {id,title,time,days:[0-6],cost,createdAt,archived}
  log: {},                 // {date: {promiseId: 'kept'|'missed'}}
  bill: [],                // {id,date,title,minutes,remaining}
  payments: [],            // {id,ts,minutes}
  rules: [],               // {id,text,lockedAt,log:{date:'kept'|'broken'},unlockAt}
  bargains: [],            // {ruleId,ts}
  urges: [],               // {ts,outcome:'survived'|'gave_in'}
  shutdowns: {},           // {date:{kept,sent,firstHour,ts}}
  events: [],              // {ts,k,pts}
  firstHour: {},           // Pro {date:{owned:boolean,what}}
  subs: [],                // Pro {id,name,price,cycle:'month'|'year',keep}
  raise: { amount: 0, lifestyle: 30 },
  wins: [],                // Pro {id,ts,text}
  introDone: false,
  blocked: [],             // chat user ids hidden on this phone
  settledThrough: null,
  updatedAt: Date.now()
});

function load() {
  try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.v === 1) return { ...fresh(), ...s }; } catch {}
  return fresh();
}

let state = load();
const subs = new Set();
let saveTimer;
export const getState = () => state;
export function update(fn, { touch = true } = {}) {
  const next = structuredClone(state);
  fn(next);
  if (touch) next.updatedAt = Date.now();
  state = next;
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {} }, 60);
  subs.forEach(f => f(state));
}
export function replaceState(s) { update(d => { Object.keys(d).forEach(k => delete d[k]); Object.assign(d, fresh(), s); }, { touch: false }); }
export function resetAll() { replaceState(fresh()); }
export function useStore() {
  const [s, set] = useState(state);
  useEffect(() => { subs.add(set); return () => subs.delete(set); }, []);
  return s;
}

// ---------- promises & days
export const scheduledOn = (p, k) => !p.archived && p.days.includes(parseDk(k).getDay()) && p.createdAt < parseDk(k).getTime() + DAY;
export const todaysPromises = (s, k = dk()) => s.promises.filter(p => scheduledOn(p, k)).sort((a, b) => (a.time || '99').localeCompare(b.time || '99'));

function addEvent(d, k, pts) { d.events.push({ ts: Date.now(), k, pts }); d.events = d.events.filter(e => e.ts > Date.now() - 70 * DAY); }

export function toggleKept(pid, k = dk()) {
  update(d => {
    d.log[k] = d.log[k] || {};
    if (d.log[k][pid] === 'kept') { delete d.log[k][pid]; addEvent(d, 'unkeep', -PTS.keep); }
    else { d.log[k][pid] = 'kept'; addEvent(d, 'keep', PTS.keep); }
  });
}

function charge(d, k, p) {
  const minutes = p.cost || 30;
  d.bill.push({ id: uid(), date: k, title: `Skipped: ${p.title}`, minutes, remaining: minutes, ts: parseDk(k).getTime() + DAY - 1 });
}

// Days that ended without a promise being kept are charged to The Bill.
export function settleDays() {
  const s = state, today = dk(), yesterday = addDays(today, -1);
  let from = s.settledThrough ? addDays(s.settledThrough, 1) : dk(new Date(s.createdAt));
  if (from > yesterday) return;
  if (from < addDays(today, -30)) from = addDays(today, -30);
  update(d => {
    for (let k = from; k <= yesterday; k = addDays(k, 1)) {
      d.log[k] = d.log[k] || {};
      for (const p of d.promises) {
        if (!scheduledOn(p, k) || d.log[k][p.id]) continue;
        d.log[k][p.id] = 'missed'; charge(d, k, p);
      }
    }
    d.settledThrough = yesterday;
  }, { touch: false });
}

// ---------- The Bill: 5% a day on what's unpaid, capped at 14 days per charge
const factor = (ts, now = Date.now()) => Math.pow(1 + INTEREST, Math.min(INTEREST_CAP_DAYS, Math.max(0, Math.floor((now - ts) / DAY))));
export function billSummary(s) {
  let balance = 0, principal = 0;
  for (const it of s.bill) { if (it.remaining <= 0) continue; balance += it.remaining * factor(it.ts); principal += it.remaining; }
  const weekAgo = Date.now() - 7 * DAY;
  const addedWeek = s.bill.filter(i => i.ts > weekAgo).reduce((a, i) => a + i.minutes, 0);
  const paidWeek = s.payments.filter(p => p.ts > weekAgo).reduce((a, p) => a + p.minutes, 0);
  return { balance: Math.round(balance), interest: Math.round(balance - principal), addedWeek, paidWeek };
}
export function pay(minutes) {
  update(d => {
    let left = minutes;
    for (const it of d.bill.sort((a, b) => a.ts - b.ts)) {
      if (left <= 0) break;
      if (it.remaining <= 0) continue;
      const f = factor(it.ts), owed = it.remaining * f, take = Math.min(left, owed);
      it.remaining = Math.max(0, +(it.remaining - take / f).toFixed(3)); left -= take;
    }
    d.payments.push({ id: uid(), ts: Date.now(), minutes });
    addEvent(d, 'pay', Math.max(1, Math.round(minutes / 6)));
  });
}
export const fmtMin = m => { m = Math.max(0, Math.round(m)); const h = Math.floor(m / 60), r = m % 60; return h ? `${h}h ${pad(r)}m` : `${r}m`; };

// ---------- stats
export function integrity(s, days = 30) {
  let kept = 0, missed = 0; const today = dk();
  for (let i = 0; i < days; i++) {
    const k = addDays(today, -i), l = s.log[k]; if (!l) continue;
    for (const v of Object.values(l)) v === 'kept' ? kept++ : missed++;
  }
  return { kept, total: kept + missed, pct: kept + missed ? Math.round(100 * kept / (kept + missed)) : null };
}
export function integritySeries(s, days = 30) {
  const out = []; const today = dk();
  for (let i = days - 1; i >= 0; i--) {
    let kept = 0, total = 0;
    for (let j = 0; j < 14; j++) { const l = s.log[addDays(today, -i - j)]; if (!l) continue; for (const v of Object.values(l)) { total++; if (v === 'kept') kept++; } }
    out.push(total ? kept / total : null);
  }
  return out;
}
const keptDay = (s, k) => s.log[k] && Object.values(s.log[k]).includes('kept');
export function streaks(s) {
  const today = dk();
  let cur = 0, k = keptDay(s, today) ? today : addDays(today, -1);
  while (keptDay(s, k)) { cur++; k = addDays(k, -1); }
  let best = cur, run = 0;
  const days = Object.keys(s.log).sort();
  let prev = null;
  for (const d of days) {
    if (!keptDay(s, d)) { run = 0; prev = d; continue; }
    run = prev && addDays(prev, 1) === d && keptDay(s, prev) ? run + 1 : 1;
    best = Math.max(best, run); prev = d;
  }
  return { current: cur, best, keptToday: keptDay(s, today) };
}
export const MILESTONES = [3, 7, 14, 30, 60, 100, 365];
export function weekStars(s) {
  const wk = weekKey();
  return Math.max(0, s.events.filter(e => weekKey(e.ts) === wk).reduce((a, e) => a + e.pts, 0));
}
export function weakestHour(s) {
  const c = {}; s.urges.forEach(u => { const h = new Date(u.ts).getHours(); c[h] = (c[h] || 0) + 1; });
  const h = Object.entries(c).sort((a, b) => b[1] - a[1])[0];
  if (!h) return null;
  const n = +h[0]; return `${n % 12 || 12}${n < 12 ? 'am' : 'pm'}`;
}

// ---------- rules (Decide once)
export function ruleCheck(id, v, k = dk()) {
  update(d => {
    const r = d.rules.find(x => x.id === id); if (!r) return;
    const was = r.log[k]; r.log[k] = v;
    if (v === 'kept' && was !== 'kept') addEvent(d, 'rule', PTS.rule);
    if (v !== 'kept' && was === 'kept') addEvent(d, 'unrule', -PTS.rule);
  });
}
export function bargain(id) { update(d => { const r = d.rules.find(x => x.id === id); if (!r || r.unlockAt) return; r.unlockAt = Date.now() + DAY; d.bargains.push({ ruleId: id, ts: Date.now() }); }); }
export function keepRule(id) { update(d => { const r = d.rules.find(x => x.id === id); if (r) r.unlockAt = null; }); }

export function urge(outcome) { update(d => { d.urges.push({ ts: Date.now(), outcome }); if (outcome === 'survived') addEvent(d, 'urge', PTS.urge); }); }

export function closeDay({ sent, firstHour }) {
  const k = dk();
  update(d => {
    d.log[k] = d.log[k] || {};
    const kept = [], sentList = [];
    for (const p of todaysPromises(d, k)) {
      if (d.log[k][p.id] === 'kept') kept.push(p.title);
      else if (!d.log[k][p.id]) { d.log[k][p.id] = 'missed'; charge(d, k, p); sentList.push(p.title); }
    }
    const first = !d.shutdowns[k];
    d.shutdowns[k] = { kept: kept.join('. '), sent: sent || sentList.join('. '), firstHour: firstHour || '', ts: Date.now() };
    if (first) addEvent(d, 'shutdown', PTS.shutdown);
    d.settledThrough = k > (d.settledThrough || '') ? k : d.settledThrough;
  });
}

// ---------- Pro pattern report (computed on the phone)
export function patternReport(s) {
  const byDay = [0, 0, 0, 0, 0, 0, 0], byBucket = {};
  let misses = 0;
  const today = dk();
  for (let i = 0; i < 56; i++) {
    const k = addDays(today, -i), l = s.log[k]; if (!l) continue;
    for (const [pid, v] of Object.entries(l)) {
      if (v !== 'missed') continue;
      misses++;
      const wd = (parseDk(k).getDay() + 6) % 7; byDay[wd]++;
      const p = s.promises.find(x => x.id === pid);
      const h = p && p.time ? +p.time.slice(0, 2) : null;
      const b = h == null ? 'anytime' : h < 12 ? 'morning' : h < 17 ? 'afternoon' : h < 21 ? 'evening' : 'after 9pm';
      const key = wd + '|' + b; byBucket[key] = (byBucket[key] || 0) + 1;
    }
  }
  const top = Object.entries(byBucket).sort((a, b) => b[1] - a[1])[0];
  const names = ['Mondays', 'Tuesdays', 'Wednesdays', 'Thursdays', 'Fridays', 'Saturdays', 'Sundays'];
  const fh = Object.values(s.firstHour); const owned = fh.filter(x => x.owned).length;
  const subsMonthly = s.subs.filter(x => !x.keep).reduce((a, x) => a + (x.cycle === 'year' ? x.price / 12 : +x.price), 0);
  return {
    misses, byDay,
    worst: top ? { day: +top[0].split('|')[0], dayName: names[+top[0].split('|')[0]], bucket: top[0].split('|')[1], count: top[1] } : null,
    firstHourPct: fh.length ? Math.round(100 * owned / fh.length) : null,
    graveyard: Math.round(subsMonthly * 100) / 100,
    raise: s.raise, wins: s.wins.length
  };
}

// ---------- Pro modules
export function addWin(text) { update(d => { d.wins.unshift({ id: uid(), ts: Date.now(), text }); addEvent(d, 'win', PTS.win); }); }
export function delWin(id) { update(d => { d.wins = d.wins.filter(w => w.id !== id); }); }
export function setFirstHour(owned, what, k = dk()) { update(d => { d.firstHour[k] = { owned, what }; if (owned) addEvent(d, 'keep', PTS.keep); }); }
