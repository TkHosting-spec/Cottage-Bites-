import { track } from './telemetry.js';
// Local-first state for Proof. The scoreboard, plan and interview all work offline;
// the account adds the AI mentor, leagues and social.
import { useEffect, useState } from 'preact/hooks';

const KEY = 'proof.v1';
export const DAY = 864e5;
export const LEAGUES = ['Iron', 'Bronze', 'Silver', 'Gold', 'Platinum', 'Sapphire', 'Diamond'];
export const UNITS = { done: '', min: 'min', pages: 'pages', times: 'times', reps: 'reps', km: 'km', posts: 'posts', calls: 'calls' };
// profile banners: two defaults for everyone, the rest with Pro
export const THEMES = [
  { id: 'night', name: 'Night', free: true, bg: 'linear-gradient(180deg,#132449,#090B10)' },
  { id: 'steel', name: 'Steel', free: true, bg: 'linear-gradient(160deg,#4A5670,#171D29 60%,#090B10)' },
  { id: 'electric', name: 'Electric', bg: 'radial-gradient(80% 100% at 70% 0%,rgba(57,125,255,.75),transparent 70%),#0B0E14' },
  { id: 'aurora', name: 'Aurora', bg: 'radial-gradient(60% 90% at 20% 0%,rgba(141,181,255,.55),transparent 70%),radial-gradient(60% 90% at 90% 20%,rgba(57,125,255,.5),transparent 70%),#090B10' },
  { id: 'ice', name: 'Ice', bg: 'linear-gradient(180deg,#C9D1DE,#4A5670 55%,#090B10)' },
  { id: 'orbit', name: 'Orbit', bg: 'radial-gradient(circle at 50% 120%,transparent 38%,rgba(141,181,255,.35) 39%,transparent 40.5%,transparent 52%,rgba(141,181,255,.22) 53%,transparent 54.5%),radial-gradient(60% 80% at 50% 100%,rgba(57,125,255,.45),transparent 70%),#090B10' },
  { id: 'dawn', name: 'Dawn', bg: 'linear-gradient(180deg,#0B0E14,#171D29 45%,#2b4f9c 85%,#8DB5FF)' },
  { id: 'crown', name: 'Crown', bg: 'radial-gradient(30% 70% at 50% 0%,rgba(233,238,246,.55),transparent 70%),radial-gradient(70% 100% at 50% 0%,rgba(57,125,255,.45),transparent 75%),#090B10' },
  { id: 'deep', name: 'Deep sea', bg: 'linear-gradient(200deg,#0b2a55,#0B0E14 55%,#000)' },
  { id: 'glacier', name: 'Glacier', bg: 'linear-gradient(120deg,rgba(201,209,222,.35),transparent 40%),linear-gradient(300deg,rgba(57,125,255,.4),transparent 50%),#0B0E14' }
];
export const FREE_THEMES = THEMES.filter(t => t.free).map(t => t.id);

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
  v: 2, createdAt: Date.now(), onboarded: false,
  profile: { name: '', goal: '', why: '', doing: '', blocker: '', category: 'other' },
  milestones: [],    // {id,title,done,doneAt} stepping stones toward their 90-day target
  plan: [],          // {id,title,target,unit,days:[0-6],createdAt,archived}
  log: {},           // {date:{planId:number}}
  mentorId: 'founder',
  customMentor: null, // a requested "learn from" figure that has been approved
  extraFigures: [],   // people added to Learn from after approved requests
  figReqs: [],        // this user's requests: { name, slug, status: pending | approved | declined }
  threads: {},       // {mentorId:[{role,text,ts}]} the open conversation with each mentor
  recents: [],       // finished conversations: {id, mentorId, title, ts, msgs}
  wins: [],          // {id,ts,text,shared}
  drills: {},        // {date:{xp,correct,total}} one daily drill per day
  seen: [],          // question ids already answered (built-in set)
  lessons: {},       // {'money:0-1': {passed,best,total,ts}}
  sets: {},          // cached question sets per lesson
  theme: 'night',
  blocked: [],
  updatedAt: Date.now()
});

function load() {
  try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.v === 2) return { ...fresh(), ...s }; } catch {}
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
export const onChange = f => { subs.add(f); return () => subs.delete(f); };
export function resetAll() { replaceState(fresh()); }
export function useStore() {
  const [s, set] = useState(state);
  useEffect(() => { subs.add(set); return () => subs.delete(set); }, []);
  return s;
}

// ---------- plan
export const scheduledOn = (p, k) => !p.archived && p.days.includes(parseDk(k).getDay()) && p.createdAt < parseDk(k).getTime() + DAY;
export const planFor = (s, k = dk()) => s.plan.filter(p => scheduledOn(p, k));
export const fraction = (p, v) => Math.max(0, Math.min(1, (v || 0) / (p.target || 1)));
export function setActual(pid, value, k = dk()) {
  update(d => { d.log[k] = d.log[k] || {}; if (value > 0) d.log[k][pid] = value; else delete d.log[k][pid]; });
}
export const fmtAmount = (p, v) => p.unit === 'done' ? (v >= 1 ? 'Done' : 'Not yet') : p.unit === 'min' ? fmtMin(v || 0) : `${v || 0}${UNITS[p.unit] ? " " + UNITS[p.unit] : ""}`;
export const fmtTarget = p => p.unit === 'done' ? 'Once' : p.unit === 'min' ? fmtMin(p.target) : `${p.target}${UNITS[p.unit] ? " " + UNITS[p.unit] : ""}`;
export const fmtMin = m => { m = Math.max(0, Math.round(m)); const h = Math.floor(m / 60), r = m % 60; return h ? (r ? `${h}h ${r}m` : `${h}h`) : `${r}m`; };

// ---------- the score: how much of today's plan you actually did, 0–100
export function dayScore(s, k = dk()) {
  const items = planFor(s, k); if (!items.length) return null;
  const l = s.log[k] || {};
  return Math.round(100 * items.reduce((a, p) => a + fraction(p, l[p.id]), 0) / items.length);
}
export function dayDone(s, k = dk()) {
  const items = planFor(s, k), l = s.log[k] || {};
  return { done: items.filter(p => fraction(p, l[p.id]) >= 1).length, total: items.length };
}
export function monthSeries(s, y, m) {
  const n = new Date(y, m + 1, 0).getDate(), today = dk();
  return Array.from({ length: n }, (_, i) => { const k = dk(new Date(y, m, i + 1)); return k > today ? undefined : dayScore(s, k); });
}
export const avg = a => { const v = a.filter(x => x != null); return v.length ? Math.round(v.reduce((x, y) => x + y, 0) / v.length) : null; };
export function yearSeries(s, y) { return Array.from({ length: 12 }, (_, m) => avg(monthSeries(s, y, m))); }
export function rangeTotals(s, from, to) {
  // planned vs actual per plan item across a date range
  const out = {};
  for (let k = from; k <= to; k = addDays(k, 1)) for (const p of planFor(s, k)) {
    const o = out[p.id] = out[p.id] || { p, planned: 0, did: 0 };
    o.planned += p.target; o.did += Math.min((s.log[k] || {})[p.id] || 0, p.target * 3);
  }
  return Object.values(out);
}

// A streak day is a day of real progress: at least one daily action fully done, or a lesson passed.
// Opening the app doesn't count. Missing a day ends the run, but the record keeps every day you showed up.
// The streak is kept only by finishing a lesson (lessons need a connection). Daily actions count for the score, not the streak.
export const progressDay = (s, k) => !!(s.drills && s.drills[k] && (s.drills[k].lessons || 0) > 0);
// A streak counts lesson days. Up to 4 days in a row can be skipped without losing it; skip a 5th and it resets.
export const GRACE = 4;
const gap = (a, b) => Math.round((parseDk(b) - parseDk(a)) / 864e5);   // days from a to b
export function streaks(s) {
  const today = dk(), on = progressDay(s, today), days = Object.keys(s.drills || {}).filter(k => progressDay(s, k) && k <= today).sort();
  // runs: lesson days where each is at most GRACE+1 days after the one before
  const runs = []; for (const k of days) { const r = runs[runs.length - 1]; if (r && gap(r.last, k) <= GRACE + 1) { r.n++; r.last = k; } else runs.push({ n: 1, last: k }); }
  const r = runs[runs.length - 1], alive = r && gap(r.last, today) <= GRACE + 1;   // still alive while you're within the grace days
  const cur = alive ? r.n : 0, best = runs.reduce((m, x) => Math.max(m, x.n), 0), total = days.length;
  const missed = alive && !on ? gap(r.last, today) - 1 : 0, left = alive && !on ? GRACE - missed : GRACE;   // skipped days so far and how many more you can skip
  const lastRun = cur ? 0 : (r ? r.n : 0);
  return { current: cur, best, today: on, total, lastRun, missed, left };
}
// Weekly league points: the sum of this week's daily scores (Mon–Sun), up to 700.
export function weekPoints(s) {
  const t = new Date(); const wd = (t.getDay() + 6) % 7; let sum = 0;
  for (let i = 0; i <= wd; i++) { const k = addDays(dk(), -i); sum += (dayScore(s, k) || 0) + ((s.drills && s.drills[k] && s.drills[k].xp) || 0); }
  return sum;
}
export function keptPct(s, days = 30) { return avg(Array.from({ length: days }, (_, i) => dayScore(s, addDays(dk(), -i)))); }

// A short, honest note from the mentor, computed on the phone.
export function nudge(s) {
  const today = dk(), items = planFor(s, today);
  if (!items.length) return 'Add something to today’s plan. A plan with nothing in it can’t be kept.';
  let worst = null;
  for (const p of s.plan.filter(x => !x.archived)) {
    let miss = 0;
    for (let i = 1; i <= 3; i++) { const k = addDays(today, -i); if (scheduledOn(p, k) && fraction(p, (s.log[k] || {})[p.id]) < 0.5) miss++; }
    if (miss >= 2 && (!worst || miss > worst.miss)) worst = { p, miss };
  }
  if (worst) return `“${worst.p.title}” has slipped ${worst.miss} of the last 3 days. Make it smaller today, but do it.`;
  const sc = dayScore(s, today);
  if (sc >= 100) return 'Everything on today’s plan is done. That’s proof. Rest without guilt.';
  const left = items.filter(p => fraction(p, (s.log[today] || {})[p.id]) < 1);
  return sc > 0 ? `Good start. ${left.length} left: begin with “${left[0].title}”.` : `Nothing logged yet today. Start with the easiest one: “${left[0].title}”.`;
}

// ---------- mentor threads (kept on the phone)
export function addMsg(mid, role, text, extra = {}) {
  const id = uid();
  update(d => { const t = d.threads[mid] = d.threads[mid] || []; t.push({ id, role, text, ts: Date.now(), ...extra }); if (t.length > 200) t.splice(0, t.length - 200); });
  return id;
}
export function setMsg(mid, id, patch) {
  update(d => { const t = d.threads[mid] || []; const i = t.findIndex(x => x.id === id); if (i < 0) return;
    if (patch === null) t.splice(i, 1); else { Object.assign(t[i], patch); for (const k in patch) if (patch[k] == null) delete t[i][k]; } });
}
export function clearThread(mid) { update(d => { d.threads[mid] = []; }); }
// A finished conversation moves to Recents and the mentor starts fresh. Nothing is lost: it can be reopened.
const finished = t => t.filter(x => !x.status);
export function archiveThread(mid) {
  update(d => {
    const t = finished(d.threads[mid] || []), firstQ = t.find(x => x.role === 'user');
    if (firstQ) {
      const title = firstQ.text.replace(/\s+/g, ' ').trim();
      d.recents = [{ id: uid(), mentorId: mid, title: title.length > 70 ? title.slice(0, 69).trimEnd() + '…' : title, ts: t[t.length - 1].ts, msgs: t }, ...(d.recents || [])].slice(0, 40);
    }
    d.threads[mid] = [];
  });
}
export function openRecent(id) {
  const r = (getState().recents || []).find(x => x.id === id); if (!r) return;
  archiveThread(r.mentorId);
  update(d => { d.recents = d.recents.filter(x => x.id !== id); d.threads[r.mentorId] = r.msgs; d.mentorId = r.mentorId; });
}
export function deleteRecent(id) { update(d => { d.recents = (d.recents || []).filter(x => x.id !== id); }); }

// What lessons know about you: the parts of your story that let questions be set in your own world (no scores, no plan log).
export function learnerContext(s) {
  const p = s.profile || {};
  return [
    p.goal && `12-month goal: ${p.goal}`, p.target90 && `90-day target: ${p.target90}`, p.dream && `Dream: ${p.dream}`,
    p.doing && `What they do now: ${p.doing}`, p.work && `Work: ${p.work}`, p.money && `Money goal: ${p.money}`,
    p.interests && `Interests: ${p.interests}`, p.strengths && `Strengths: ${p.strengths}`, p.tried && `Tried before: ${p.tried}`,
    p.blocker && `What gets in the way: ${p.blocker}`, p.belief && `A belief they want to test: ${p.belief}`, p.time && `Time a day: ${p.time}`,
    p.priority && `Top priority: ${p.priority}`,
    (s.milestones || []).length && `Stepping stones: ${s.milestones.map(m => m.title).join('; ')}`,
    s.plan && s.plan.filter(x => !x.archived).length && `Daily actions: ${s.plan.filter(x => !x.archived).map(x => x.title).join('; ')}`
  ].filter(Boolean).join('\n').slice(0, 2000);
}

// What the mentor knows about you: goal, plan, last 7 days. Sent with each AI message.
export function mentorContext(s) {
  const today = dk(), p = s.profile;
  const days = Array.from({ length: 7 }, (_, i) => { const k = addDays(today, -i); const sc = dayScore(s, k); return sc == null ? null : `${i === 0 ? 'today' : i === 1 ? 'yesterday' : k}: ${sc}%`; }).filter(Boolean);
  const plan = s.plan.filter(x => !x.archived).map(x => `${x.title} (${fmtTarget(x)}; today: ${scheduledOn(x, today) ? fmtAmount(x, (s.log[today] || {})[x.id]) : 'not scheduled'})`);
  return [
    p.name && `Name: ${p.name}`, p.dream && `Their dream (5 years): ${p.dream}`, p.goal && `12-month goal: ${p.goal}`, p.target90 && `90-day target: ${p.target90}`,
    p.money && `Money goal: ${p.money}`, p.work && `Work goal: ${p.work}`, p.personal && `Personal goal: ${p.personal}`, p.lifestyle && `Ideal lifestyle: ${p.lifestyle}`,
    p.priority && `Top priority this month: ${p.priority}`, p.change && `What they want to change: ${p.change}`, p.doing && `What they do now: ${p.doing}`,
    p.tried && `Tried before: ${p.tried}`, p.routine && `Routine and responsibilities: ${p.routine}`, p.time && `Time available a day: ${p.time}`,
    p.blocker && `What gets in the way: ${p.blocker}`, p.fears && `Fears and doubts: ${p.fears}`, p.belief && `A belief they want to test: ${p.belief}`,
    p.strengths && `Strengths: ${p.strengths}`, p.interests && `Interests: ${p.interests}`, p.motivators && `What drives them: ${p.motivators}`,
    p.why && `Why it matters: ${p.why}`, p.sacrifice && `Willing to give up: ${p.sacrifice}`,
    p.stage && `How far along they are: ${p.stage}`, p.learn && `How they like to learn: ${p.learn}`, p.vision && `What would make them proud a year from now: ${p.vision}`,
    (s.milestones || []).length && `Stepping stones: ${s.milestones.map(m => (m.done ? '[done] ' : '') + m.title).join('; ')}`,
    plan.length && `Daily plan: ${plan.join('; ')}`, days.length && `Proof score last 7 days: ${days.join(', ')}`,
    `Current streak: ${streaks(s).current} days`
  ].filter(Boolean).join('\n').slice(0, 5000);
}

export function addWin(text, shared = false) { update(d => { d.wins.unshift({ id: uid(), ts: Date.now(), text, shared }); }); }
export function delWin(id) { update(d => { d.wins = d.wins.filter(w => w.id !== id); }); }

// Starting plans per goal type (the user keeps what fits)
export const STARTERS = {
  money: [['Work on my online business', 60, 'min'], ['Post one piece of content', 1, 'posts'], ['Learn: read or watch', 20, 'min'], ['Track today’s spending', 1, 'done']],
  business: [['Deep work on the business', 90, 'min'], ['Reach out to customers', 5, 'calls'], ['Post one piece of content', 1, 'posts'], ['Review the numbers', 1, 'done']],
  fitness: [['Train', 45, 'min'], ['Walk', 5, 'km'], ['Hit my protein', 1, 'done'], ['In bed by 11', 1, 'done']],
  skill: [['Practise the skill', 45, 'min'], ['Read', 20, 'pages'], ['Make one small thing', 1, 'done']],
  creative: [['Create', 60, 'min'], ['Post one piece', 1, 'posts'], ['Study one great example', 15, 'min']],
  other: [['Work on my goal', 60, 'min'], ['Read', 20, 'pages'], ['Move my body', 30, 'min']]
};
export function addPlanItem(title, target, unit, days = [0, 1, 2, 3, 4, 5, 6]) {
  update(d => { d.plan.push({ id: uid(), title, target: unit === 'done' ? 1 : target, unit, days, createdAt: Date.now(), archived: false }); });
}

// A finished lesson counts for today's streak; passing a lesson unlocks the next one.
export const LESSON_XP_DAY = 600;
export function finishLesson(key, qs, correct, xp, passed, sec = null, secs = 0) {
  track('lesson_done');
  update(d => {
    d.drills = d.drills || {}; const t = d.drills[dk()] || { xp: 0, lessons: 0, correct: 0, total: 0 };
    xp = Math.max(0, Math.min(xp, LESSON_XP_DAY - (t.xp || 0)));   // a daily ceiling: XP rewards effort, not grinding
    d.drills[dk()] = { xp: t.xp + xp, lessons: (t.lessons || 0) + 1, correct: (t.correct || 0) + correct, total: (t.total || 0) + qs.length, ts: Date.now() };
    d.seen = [...new Set([...(d.seen || []), ...qs.map(q => q.id)])].slice(-400);
    d.recentQ = [...(d.recentQ || []), ...qs.map(q => q.q)].slice(-24);
    if (key) { d.lessons = d.lessons || {}; const was = d.lessons[key] || {}, parts = [...(was.parts || [])];
      if (sec != null) { if (passed) parts[sec] = true; }
      const all = sec == null ? passed : secs > 0 && Array.from({ length: secs }, (_, j) => !!parts[j]).every(Boolean);
      d.lessons[key] = { passed: !!(was.passed || all), parts, best: Math.max(was.best || 0, correct), total: qs.length, last: qs.length ? correct / qs.length : 0, ts: Date.now() }; }
  });
}
// the written lesson (explanation, framework, exercise) per lesson; the newest 10 are kept
export function saveBrief(key, b) { update(d => { d.briefs = d.briefs || {}; d.briefs[key] = { ...b, at: Date.now() }; const ks = Object.keys(d.briefs).sort((x, y) => d.briefs[x].at - d.briefs[y].at); while (ks.length > 10) delete d.briefs[ks.shift()]; }, { touch: false }); }
export function markBriefRead(key) { update(d => { if (d.briefs && d.briefs[key]) d.briefs[key].read = true; }, { touch: false }); }
// what the learner gets right and wrong, by concept, so lessons revisit gaps and skip what they've mastered
export function noteConcepts(key, answers) {
  update(d => {
    const c = d.concepts = d.concepts || {};
    for (const a of answers) { if (!a.c) continue; const k = a.c.toLowerCase().trim().slice(0, 40), x = c[k] || { r: 0, w: 0, from: key };
      if (a.ok) x.r++; else { x.w++; x.from = key; } x.ts = Date.now(); c[k] = x; }
    const ks = Object.keys(c).sort((a, b) => c[a].ts - c[b].ts); while (ks.length > 150) delete c[ks.shift()];
  }, { touch: false });
}
export function learnerPerf(s, key) {
  const c = s.concepts || {}, ks = Object.keys(c);
  const weak = ks.filter(k => c[k].w > c[k].r).sort((a, b) => c[b].ts - c[a].ts).slice(0, 8);
  const strong = ks.filter(k => c[k].r >= 2 && c[k].w === 0).sort((a, b) => c[b].ts - c[a].ts).slice(0, 8);
  const rec = (s.lessons || {})[key] || {};
  return { weak, strong, ...(rec.last != null ? { lastScore: rec.last } : {}) };
}
export const focusAreas = s => { const c = s.concepts || {}; return Object.keys(c).filter(k => c[k].w > c[k].r).sort((a, b) => (c[b].w - c[b].r) - (c[a].w - c[a].r) || c[b].ts - c[a].ts).slice(0, 4).map(k => ({ name: k, from: c[k].from })); };
// testing out: a strong first section lets you skip straight to the lesson's last section (no XP for the skipped ones)
export function skipSections(key, upTo) { update(d => { d.lessons = d.lessons || {}; const was = d.lessons[key] || {}, parts = [...(was.parts || [])]; for (let j = 0; j < upTo; j++) parts[j] = true; d.lessons[key] = { ...was, parts, skipped: true }; }); }
export function saveLessonSet(key, qs) { update(d => { d.sets = d.sets || {}; d.sets[key] = qs; const ks = Object.keys(d.sets); if (ks.length > 6) delete d.sets[ks[0]]; }, { touch: false }); }
export const drillDone = s => !!(s.drills && s.drills[dk()]);
