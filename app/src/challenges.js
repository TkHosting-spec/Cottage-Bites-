// Challenges: short, time-boxed pushes connected to the person's own goal.
// Personal ones are built from their plan, stepping stones and record (never invented);
// community ones are the same for everyone; friends' ones come from the server.
// Progress is always measured from what the person actually logged.
import { dk, addDays, parseDk, dayScore, planFor, fraction, streaks, update, getState, weekKey } from './store.js';
import { CHALLENGES, utcDay, todaysChallenge, challengeDone } from './progress.js';

const inWindow = (c, k) => k >= c.start && k <= addDays(c.start, c.days - 1);
const daysOf = c => Array.from({ length: c.days }, (_, i) => addDays(c.start, i)).filter(k => k <= dk());
export const daysLeft = c => Math.max(0, Math.round((parseDk(addDays(c.start, c.days - 1)) - parseDk(dk())) / 864e5) + 1);

// how far along a challenge is, from the record
export function progressOf(s, c) {
  const ds = daysOf(c);
  switch (c.type) {
    case 'plan': { const p = s.plan.find(x => x.id === c.ref); return p ? ds.filter(k => fraction(p, (s.log[k] || {})[p.id]) >= 1).length : 0; }
    case 'perfect': return ds.filter(k => (dayScore(s, k) || 0) >= 100).length;
    case 'lessons': return ds.filter(k => s.drills && s.drills[k]).length;
    case 'stone': { const m = (s.milestones || []).find(x => x.id === c.ref); return m && m.done ? 1 : 0; }
    case 'streak': return Math.min(c.target, streaks(s).current);
    default: return 0;
  }
}

// suggestions built from this person's own goal and plan
export function suggestions(s) {
  const goal = (s.profile || {}).goal, act = (s.ch || {}).active || {}, out = [];
  const why = goal ? `Moves “${goal.length > 42 ? goal.slice(0, 41) + '…' : goal}” forward` : 'Builds the habit behind your goal';
  for (const p of s.plan.filter(p => !p.archived).slice(0, 2))
    out.push({ id: 'plan:' + p.id, type: 'plan', ref: p.id, icon: 'list', title: `“${p.title}” on 5 of the next 7 days`, why, target: 5, days: 7, xp: 120 });
  const next = (s.milestones || []).find(m => !m.done);
  if (next) out.push({ id: 'stone:' + next.id, type: 'stone', ref: next.id, icon: 'flag', title: `Reach “${next.title}” in 14 days`, why: 'Your next stepping stone', target: 1, days: 14, xp: 200 });
  if (s.plan.length) out.push({ id: 'perfect', type: 'perfect', icon: 'check', title: 'Keep your whole plan on 3 days this week', why: 'Proof that the plan works', target: 3, days: 7, xp: 150 });
  out.push({ id: 'lessons', type: 'lessons', icon: 'spark', title: 'Do a lesson on 5 of the next 7 days', why: 'Sharpens the skills your goal needs', target: 5, days: 7, xp: 100 });
  out.push({ id: 'streak', type: 'streak', icon: 'flame', title: 'Reach a 7-day streak', why: 'Consistency is the whole game', target: 7, days: 14, xp: 140 });
  return out.filter(c => !act[c.id]);
}

export function join(c) {
  update(d => { d.ch = d.ch || {}; d.ch.active = d.ch.active || {}; d.ch.active[c.id] = { ...c, start: dk() }; });
}
export function leave(id) { update(d => { if (d.ch && d.ch.active) delete d.ch.active[id]; }); }

// move finished and ended challenges out of the active list; returns the ones just completed
export function settle() {
  const s = getState(), act = (s.ch || {}).active || {}, won = [], ended = [];
  for (const c of Object.values(act)) {
    const got = progressOf(s, c);
    if (got >= c.target) won.push({ ...c, got });
    else if (dk() > addDays(c.start, c.days - 1)) ended.push({ ...c, got });
  }
  if (!won.length && !ended.length) return [];
  update(d => {
    d.ch.done = d.ch.done || {}; d.ch.ended = d.ch.ended || {};
    for (const c of won) { d.ch.done[c.id + '@' + c.start] = { title: c.title, xp: c.xp, at: Date.now(), icon: c.icon }; delete d.ch.active[c.id]; }
    for (const c of ended) { d.ch.ended[c.id + '@' + c.start] = { title: c.title, got: c.got, target: c.target, at: Date.now() }; delete d.ch.active[c.id]; }
  });
  return won;
}

// ---------- community: the daily one (worldwide) and a weekly one, same for everyone
export const WEEKLY = [
  ['Finish your daily actions on 5 days this week', 'perfectish', 5],
  ['Do a lesson on 4 days this week', 'lessons', 4],
  ['Keep your streak alive all week', 'streak', 7],
  ['Keep your whole plan on 3 days this week', 'perfect', 3]
];
const weekStart = (k = dk()) => { const d = parseDk(k), off = (d.getDay() + 6) % 7; return addDays(k, -off); };
function weeklyFor(k) { const n = Math.floor(parseDk(weekStart(k)).getTime() / (7 * 864e5)); const [title, type, target] = WEEKLY[((n % WEEKLY.length) + WEEKLY.length) % WEEKLY.length]; return { title, type, target }; }
export function weekly(s) {
  const w = weeklyFor(dk()), start = weekStart(), c = { ...w, start, days: 7 };
  const ds = daysOf(c);
  let got = 0;
  if (w.type === 'perfectish') got = ds.filter(k => { const items = planFor(s, k); return items.length && items.every(p => fraction(p, (s.log[k] || {})[p.id]) >= 1); }).length;
  else if (w.type === 'lessons') got = ds.filter(k => s.drills && s.drills[k]).length;
  else if (w.type === 'perfect') got = ds.filter(k => (dayScore(s, k) || 0) >= 100).length;
  else if (w.type === 'streak') got = Math.min(7, streaks(s).current);
  return { ...c, got: Math.min(got, w.target), left: daysLeft(c), xp: 150, week: weekKey() };
}
export function upcoming() {
  const t = new Date(Date.parse(utcDay()) + 864e5), n = Math.floor(t.getTime() / 864e5);
  return { tomorrow: CHALLENGES[n % CHALLENGES.length][0], nextWeek: weeklyFor(addDays(weekStart(), 7)).title };
}

// the single most relevant challenge for Home: an active one closest to the finish, else today's daily
export function featured(s) {
  const act = Object.values((s.ch || {}).active || {}).map(c => ({ ...c, got: progressOf(s, c), left: daysLeft(c) }))
    .sort((a, b) => (b.got / b.target) - (a.got / a.target) || a.left - b.left);
  if (act.length) return { kind: 'personal', ...act[0] };
  const d = todaysChallenge();
  return { kind: 'daily', id: 'daily', title: d.title, why: d.why, target: 1, got: challengeDone(s) ? 1 : 0, left: 1, xp: 25, icon: 'bolt' };
}
export const activeList = s => Object.values((s.ch || {}).active || {}).map(c => ({ ...c, got: progressOf(s, c), left: daysLeft(c) }));
export const completedList = s => Object.entries((s.ch || {}).done || {}).map(([k, v]) => ({ k, ...v })).sort((a, b) => b.at - a.at);
export const challengeXp = s => Object.values((s.ch || {}).done || {}).reduce((a, c) => a + (c.xp || 0), 0);
export { inWindow };
