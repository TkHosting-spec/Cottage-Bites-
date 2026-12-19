import { track } from './telemetry.js';
// Progress layer: levels, achievements, the shared daily challenge and the mentor's daily note.
// Everything here is computed on the phone from the user's own record, so it works offline.
import { dk, addDays, dayScore, planFor, fraction, streaks, update, getState } from './store.js';
import { mentorById } from './mentors.js';
import { CURRICULUM, lessonKey } from './drills.js';
import { getSession } from './api.js';

// ---------- levels
const TITLES = ['Starter', 'Builder', 'Operator', 'Founder', 'Owner', 'Mogul', 'Legend'];
const need = n => 120 * n * (n + 1) / 2;               // XP needed to reach level n+1
export const STONE_XP = 60;
// Every XP point traced back to the thing that earned it, newest first. Built from the record itself, so the
// history and the balance always agree and nothing can be claimed twice.
export function xpHistory(s) {
  const out = [], day = t => dk(new Date(t));
  for (const [k, d] of Object.entries(s.drills || {})) if (d.xp) out.push({ day: k, xp: d.xp, what: `${d.lessons || 1} lesson ${d.lessons === 1 ? 'section' : 'sections'}`, icon: 'spark' });
  for (const k of Object.keys(s.log || {})) { const v = Math.round((dayScore(s, k) || 0) / 2); if (v) out.push({ day: k, xp: v, what: 'Daily plan kept', icon: 'check' }); }
  for (const [k, t] of Object.entries(s.challenges || {})) out.push({ day: t ? day(t) : k, xp: 25, what: 'Daily challenge', icon: 'bolt' });
  for (const c of Object.values((s.ch || {}).done || {})) if (c.xp) out.push({ day: c.at ? day(c.at) : '', xp: c.xp, what: c.title || 'Challenge completed', icon: 'trophy' });
  for (const [id, t] of Object.entries(s.badges || {})) { const b = BADGES.find(x => x[0] === id); out.push({ day: t ? day(t) : '', xp: 40, what: 'Achievement: ' + (b ? b[1] : id), icon: 'trophy' }); }
  for (const m of s.milestones || []) if (m.done) out.push({ day: m.doneAt ? day(m.doneAt) : '', xp: STONE_XP, what: 'Stepping stone: ' + m.title, icon: 'target' });
  return out.sort((a, b) => (b.day || '').localeCompare(a.day || ''));
}
export function xpOf(s) {
  let xp = 0;
  for (const d of Object.values(s.drills || {})) xp += d.xp || 0;
  for (const k of Object.keys(s.log || {})) xp += Math.round((dayScore(s, k) || 0) / 2);
  xp += Object.keys(s.challenges || {}).length * 25;
  for (const c of Object.values((s.ch || {}).done || {})) xp += c.xp || 0;   // completed challenges
  xp += Object.keys(s.badges || {}).length * 40;
  xp += (s.milestones || []).filter(m => m.done).length * STONE_XP;
  return xp;
}
export const level = s => levelAt(xpOf(s));
export function levelAt(xp) {
  let n = 0;
  while (xp >= need(n + 1)) n++;
  const lo = need(n), hi = need(n + 1);
  return { n: n + 1, title: TITLES[Math.min(TITLES.length - 1, Math.floor(n / 3))], xp, into: xp - lo, span: hi - lo, toNext: hi - xp };
}

// ---------- achievements
export const perfectDays = s => Object.keys(s.log || {}).filter(k => dayScore(s, k) >= 100).length;
export const lessonsPassed = s => Object.values(s.lessons || {}).filter(x => x.passed).length;
export const chaptersDone = s => { let n = 0; for (const [cat, chs] of Object.entries(CURRICULUM)) chs.forEach((_, ch) => { if ([0, 1, 2, 3].every(l => ((s.lessons || {})[lessonKey(cat, ch, l)] || {}).passed)) n++; }); return n; };
export const mentorMsgs = s => [...Object.values(s.threads || {}), ...(s.recents || []).map(r => r.msgs)].reduce((n, t) => n + t.filter(m => m.role === 'user').length, 0);
export const challengeCount = s => Object.keys(s.challenges || {}).length;
const memberId = () => { const u = (getSession() || {}).user; return u ? u.id : 0; };

// [id, title, what it takes, icon, value(s), goal]
export const BADGES = [
  ['first-lesson', 'First lesson', 'Finish your first lesson', 'spark', lessonsPassed, 1],
  ['streak-3', 'Three in a row', 'Keep a 3-day streak', 'flame', s => streaks(s).best, 3],
  ['streak-7', 'One full week', 'Keep a 7-day streak', 'flame', s => streaks(s).best, 7],
  ['streak-30', 'A month of proof', 'Keep a 30-day streak', 'flame', s => streaks(s).best, 30],
  ['streak-100', 'Hundred club', 'Keep a 100-day streak', 'flame', s => streaks(s).best, 100],
  ['perfect-1', 'Perfect day', 'Do everything on a day’s plan', 'check', perfectDays, 1],
  ['perfect-10', 'Ten perfect days', 'Ten days with the whole plan done', 'check', perfectDays, 10],
  ['chapter-1', 'Chapter cleared', 'Finish every lesson in a chapter', 'list', chaptersDone, 1],
  ['lessons-20', 'Full path', 'Pass 20 lessons', 'trophy', lessonsPassed, 20],
  ['challenge-1', 'Showed up', 'Finish a daily challenge', 'bolt', challengeCount, 1],
  ['challenge-7', 'Challenge regular', 'Finish 7 daily challenges', 'bolt', challengeCount, 7],
  ['mentor-10', 'Real conversation', 'Send your mentor 10 messages', 'mentor', mentorMsgs, 10],
  ['shared', 'Out loud', 'Share a win with the community', 'social', s => (s.wins || []).some(w => w.shared) ? 1 : 0, 1],
  ['founding', 'Founding member', 'One of the first 1,000 members', 'globe', () => { const id = memberId(); return id && id <= 1000 ? 1 : 0; }, 1]
];
export const badgeById = id => BADGES.find(b => b[0] === id);
export const badgeProgress = (s, b) => { const v = Math.min(b[5], b[4](s) || 0); return { v, goal: b[5], f: v / b[5] }; };
export function nextBadge(s) {
  const open = BADGES.filter(b => !(s.badges || {})[b[0]] && b[0] !== 'founding').map(b => ({ b, ...badgeProgress(s, b) }));
  open.sort((x, y) => y.f - x.f); return open[0] || null;
}
// Records newly earned badges and level-ups; returns them so the app can celebrate each one once.
export function collect() {
  const s = getState(), got = s.badges || {}, fresh = BADGES.filter(b => !got[b[0]] && (b[4](s) || 0) >= b[5]);
  const lv = level(s).n, was = s.levelSeen || 1, out = [];
  if (!fresh.length && lv <= was) return out;
  update(d => { d.badges = d.badges || {}; for (const b of fresh) d.badges[b[0]] = Date.now(); d.levelSeen = Math.max(was, lv); }, { touch: false });
  if (!s.onboarded) return out;   // quietly record anything earned before onboarding
  for (const b of fresh) out.push({ kind: 'badge', id: b[0], title: b[1], text: b[2], icon: b[3], xp: 40 });
  if (lv > was && was > 0) { const L = level(getState()); out.push({ kind: 'level', id: 'level', title: `Level ${L.n}`, text: `${L.title} rank. ${L.toNext} XP to level ${L.n + 1}.`, icon: 'spark', n: L.n }); }
  return out;
}

// ---------- the shared daily challenge (same for everyone, picked by the UTC date)
// a third value marks a "write it down" challenge: it is completed with a photo the AI checks (worker/verify.js)
export const CHALLENGES = [
  ['Do the hardest task before noon', 'Most days get decided by what you do first.'],
  ['Spend 25 minutes on the work that pays', 'One focused block beats a day of half-attention.'],
  ['Write down what you spent money on today', 'You can’t steer what you never look at.', 'spend'],
  ['Send one message that could open a door', 'An ask, a pitch, a follow-up. One is enough.'],
  ['Keep your phone in another room for an hour', 'Find out what an hour of attention is worth.'],
  ['Learn one thing and explain it in two lines', 'If you can say it simply, you own it.', 'explain'],
  ['Finish something you started last week', 'Unfinished work is the heaviest kind.'],
  ['Make your plan for tomorrow before bed', 'Tomorrow starts tonight.', 'plan'],
  ['Cut one cost you no longer need', 'Small leaks sink big ships.'],
  ['Do one thing that scares you a little', 'Comfort is expensive in the long run.'],
  ['Post one piece of work in public', 'Seen work gets better faster.'],
  ['Read 10 pages of something useful', 'Ten pages a day is a book every few weeks.'],
  ['Say no to one thing that isn’t yours to do', 'Every yes costs a no somewhere else.'],
  ['Move your body for 20 minutes', 'Energy is part of the work.'],
  ['Ask one person how they did it', 'Most answers are one question away.'],
  ['Tidy the space you work in', 'A clear desk makes a clear start.'],
  ['Write your goal down by hand', 'Words you write are words you remember.', 'goal'],
  ['Put 30 minutes into a skill that compounds', 'Skills are the asset nobody can take.'],
  ['Track every hour of your afternoon', 'Time you measure is time you keep.'],
  ['Thank someone who helped you', 'Gratitude keeps doors open.'],
  ['Start the task you keep moving to tomorrow', 'Five minutes on it is enough to begin.']
];
export const utcDay = () => new Date().toISOString().slice(0, 10);
export function todaysChallenge() {
  const d = utcDay(), n = Math.floor(Date.parse(d) / 864e5);
  const [title, why, photo] = CHALLENGES[n % CHALLENGES.length];
  return { day: d, title, why, photo: photo || null };
}
export const challengeDone = s => !!(s.challenges || {})[utcDay()];
export function markChallenge() { track('challenge_done'); update(d => { d.challenges = d.challenges || {}; d.challenges[utcDay()] = Date.now(); }); }

// ---------- the mentor's daily note: built from this person's own goal, plan and record
export function greeting(name) {
  const h = new Date().getHours(), part = h < 5 ? 'Late night' : h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
  return name ? `${part}, ${name}` : part;
}
export function mentorNote(s) {
  const m = mentorById(s.mentorId, s.customMentor), pf = s.profile || {}, today = dk(), y = addDays(today, -1);
  const items = planFor(s, today), left = items.filter(p => fraction(p, (s.log[today] || {})[p.id]) < 1);
  const ys = dayScore(s, y), st = streaks(s), h = new Date().getHours();
  let text;
  if (!items.length) text = `Your plan for today is empty. Give me one thing that moves “${pf.goal || 'your goal'}” forward and we’ll make it count.`;
  else if (!left.length) text = `Everything on today’s plan is done. That’s what “${pf.goal || 'your goal'}” is built from. Rest well.`;
  else if (h >= 18 && left.length) text = `${left.length} still open tonight. Pick “${left[0].title}”, make it smaller if you have to, and finish the day with proof.`;
  else if (ys != null && ys >= 100) text = `Yesterday you kept your whole plan. Do it twice and it starts to become who you are. Start with “${left[0].title}”.`;
  else if (ys != null && ys > 0) text = `Yesterday you kept ${ys}%. Today, beat that by one thing. Start with “${left[0].title}”.`;
  else if (pf.why && new Date().getDate() % 4 === 1) text = `You told me why this matters: “${pf.why}”. That’s what “${left[0].title}” is for today.`;
  else if (pf.dream && new Date().getDate() % 4 === 2) text = `“${pf.dream}”. That’s where this goes. Today’s 1% toward it: “${left[0].title}”.`;
  else if (pf.belief && new Date().getDate() % 3 === 0) text = `You once said “${pf.belief}”. Today’s plan is a small test of that. Start with “${left[0].title}” and let the result answer it.`;
  else if (pf.blocker) text = `You told me “${pf.blocker}” gets in the way. Today, do “${left[0].title}” before it gets a vote.`;
  else text = `First move today: “${left[0].title}”. The rest gets easier once that’s done.`;
  if (st.current >= 3 && !st.today) text += ` Your ${st.current}-day streak needs a finished lesson today.`;
  else if (!st.current && st.lastRun >= 3) text = `Welcome back. Your ${st.lastRun}-day run is part of your record and nothing erases it. ` + text;
  const cut = (t, n = 30) => t.length > n ? t.slice(0, n - 1).trimEnd() + '…' : t;
  const asks = [
    left[0] ? `Help me get “${cut(left[0].title, 24)}” done` : 'Plan my day with me',
    pf.blocker ? `I’m stuck on “${cut(pf.blocker, 22)}”` : 'Ask me a hard question',
    pf.goal ? `What should I do this week for “${cut(pf.goal, 20)}”?` : 'What should I focus on this week?'
  ];
  return { m, text, asks };
}

// ---------- weekly recap (shown once at the start of each week)
export function lastWeek(s) {
  const t = new Date(), wd = (t.getDay() + 6) % 7, mon = addDays(dk(), -wd - 7);
  let kept = 0, perfect = 0, lessons = 0, sum = 0, n = 0;
  for (let i = 0; i < 7; i++) { const k = addDays(mon, i), sc = dayScore(s, k); if (sc != null) { n++; sum += sc; if (sc > 0) kept++; if (sc >= 100) perfect++; } lessons += ((s.drills || {})[k] || {}).lessons || 0; }
  return { from: mon, kept, perfect, lessons, avg: n ? Math.round(sum / n) : null, any: n > 0 || lessons > 0 };
}

// Days this person moved at least 1% closer: a lesson, any logged progress, or the daily challenge.
export function closerDays(s) {
  const days = new Set(Object.keys(s.drills || {}));
  for (const k of Object.keys(s.log || {})) if ((dayScore(s, k) || 0) > 0) days.add(k);
  for (const k of Object.keys(s.challenges || {})) days.add(k);
  return days.size;
}

// ---------- reminders built only from the user's own words in their discovery (never invented)
const q = t => `“${t.replace(/[.!?]+$/, '')}”`;
export function storyLines(pf = {}) {
  const L = [];
  if (pf.dream) L.push(`You said your dream is ${q(pf.dream)}. Today is one small step toward it.`);
  if (pf.goal) L.push(`${q(pf.goal)}. Not overnight. Just 1% closer, today.`);
  if (pf.why) L.push(`You told me why this matters: ${q(pf.why)}. Let that be enough to start today.`);
  if (pf.motivators) L.push(`You said what drives you: ${q(pf.motivators)}. Keep it in mind today.`);
  if (pf.target90) L.push(`Your 90-day target: ${q(pf.target90)}. Every day you keep counts toward it.`);
  if (pf.belief) L.push(`Part of you believes ${q(pf.belief)}. Today’s record gets to answer that.`);
  if (pf.fears) L.push(`You said you’re afraid of ${q(pf.fears)}. You don’t need the fear gone. Just one small step anyway.`);
  if (pf.sacrifice) L.push(`You said you’d give up ${q(pf.sacrifice)} for this. Today is a chance to prove it.`);
  if (pf.lifestyle) L.push(`The life you described: ${q(pf.lifestyle)}. It gets built one ordinary day at a time.`);
  if (pf.priority) L.push(`Your one priority this month: ${q(pf.priority)}.`);
  if (pf.strengths) L.push(`You said you’re good at ${q(pf.strengths)}. Use it today.`);
  if (pf.vision) L.push(`A year from now you want to look back on ${q(pf.vision)}. Today counts toward it.`);
  if (pf.change) L.push(`You said you want to change ${q(pf.change)}. One small rep of it today.`);
  return L;
}

// ---------- personalised insights from the user's own record (no guesses: each needs enough real data)
const WD = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
export function insights(s) {
  const today = dk(), out = [];
  const days = Array.from({ length: 56 }, (_, i) => addDays(today, -i - 1)).map(k => ({ k, sc: dayScore(s, k) })).filter(d => d.sc != null);
  if (days.length < 3) return { ready: false, need: 3 - days.length, items: [] };
  // best and weakest weekday (needs at least two samples per weekday)
  const by = Array.from({ length: 7 }, () => []);
  for (const d of days) by[new Date(d.k + 'T12:00').getDay()].push(d.sc);
  const wk = by.map((a, i) => ({ i, n: a.length, v: a.length ? a.reduce((x, y) => x + y, 0) / a.length : null })).filter(x => x.n >= 2);
  if (wk.length >= 3) {
    wk.sort((a, b) => b.v - a.v);
    const hi = wk[0], lo = wk[wk.length - 1];
    if (hi.v - lo.v >= 15) out.push({ icon: 'score', title: `${WD[hi.i]}s are your strongest day`, text: `You keep ${Math.round(hi.v)}% of your plan on ${WD[hi.i]}s and ${Math.round(lo.v)}% on ${WD[lo.i]}s. Make ${WD[lo.i]}’s plan smaller, or move your hardest task to ${WD[hi.i]}.` });
  }
  // the plan item that slips most (last 14 days)
  const slip = {};
  for (let i = 1; i <= 14; i++) { const k = addDays(today, -i), l = s.log[k] || {}; for (const p of planFor(s, k)) { const o = slip[p.id] = slip[p.id] || { p, n: 0, kept: 0 }; o.n++; o.kept += fraction(p, l[p.id]) >= 1 ? 1 : 0; } }
  const worst = Object.values(slip).filter(o => o.n >= 4).sort((a, b) => a.kept / a.n - b.kept / b.n)[0];
  if (worst && worst.kept / worst.n < .6) out.push({ icon: 'list', title: `“${worst.p.title}” keeps slipping`, text: `Done on ${worst.kept} of the last ${worst.n} days it was planned. Try a smaller target for two weeks, then build it back up.`, ask: `“${worst.p.title}” keeps slipping. Help me fix it.` });
  // this week vs last week
  const avgOf = (a, b) => { const v = []; for (let i = a; i < b; i++) { const x = dayScore(s, addDays(today, -i)); if (x != null) v.push(x); } return v.length ? Math.round(v.reduce((x, y) => x + y, 0) / v.length) : null; };
  const w1 = avgOf(0, 7), w0 = avgOf(7, 14);
  if (w1 != null && w0 != null && Math.abs(w1 - w0) >= 5) out.push({ icon: 'bolt', title: w1 > w0 ? `Up ${w1 - w0} points on last week` : `Down ${w0 - w1} points on last week`, text: w1 > w0 ? `You’re keeping ${w1}% of your plan, up from ${w0}%. Whatever changed, keep it.` : `You’re keeping ${w1}% of your plan, down from ${w0}%. One fully kept day resets the trend.` });
  // a stepping stone with a deadline coming up, or missed
  const due = (s.milestones || []).filter(m => !m.done && m.due).sort((a, b) => a.due.localeCompare(b.due))[0];
  if (due) { const n = Math.round((Date.parse(due.due + 'T12:00') - Date.parse(today + 'T12:00')) / 864e5);
    if (n <= 7) out.push({ icon: 'trophy', title: n < 0 ? `“${due.title}” is ${-n} ${n === -1 ? 'day' : 'days'} overdue` : n === 0 ? `“${due.title}” is due today` : `“${due.title}” is due in ${n} ${n === 1 ? 'day' : 'days'}`, text: n < 0 ? 'Pick a new date you’ll actually hit, or break it into a smaller stone.' : 'Put one task for it on today’s plan.', ask: `Help me hit “${due.title}” on time.` }); }
  return { ready: true, items: out.slice(0, 3) };
}

// ---------- growth timeline: real moments from the record, newest first
export function timeline(s) {
  const ev = [];
  ev.push({ ts: s.createdAt, icon: 'star', title: 'Started Proof', text: s.profile && s.profile.goal ? `Goal: ${s.profile.goal}` : '' });
  for (const m of s.milestones || []) if (m.done && m.doneAt) ev.push({ ts: m.doneAt, icon: 'trophy', title: 'Stepping stone reached', text: m.title });
  for (const [id, ts] of Object.entries(s.badges || {})) { const b = badgeById(id); if (b && ts) ev.push({ ts, icon: b[3], title: `Earned “${b[1]}”`, text: b[2] }); }
  for (const w of s.wins || []) ev.push({ ts: w.ts, icon: 'flame', title: w.shared ? 'Shared a win' : 'Logged a win', text: w.text });
  for (const [k, x] of Object.entries(s.lessons || {})) if (x.passed && x.ts && x.first !== false) ev.push({ ts: x.ts, icon: 'spark', title: 'Passed a lesson', text: `${x.best}/${x.total || 12} correct` });
  return ev.filter(e => e.ts).sort((a, b) => b.ts - a.ts);
}

// ---------- smart reminders: what still needs doing today, in order of what matters most
export function reminders(s) {
  const today = dk(), h = new Date().getHours(), st = streaks(s), out = [];
  const left = planFor(s, today).filter(p => fraction(p, (s.log[today] || {})[p.id]) < 1);
  const rm = s.reminders || { on: true, hour: 19 };
  if (rm.on === false) return [];
  if (st.current > 0 && !st.today && h >= Math.min(rm.hour, 20)) out.push({ icon: 'flame', text: st.left ? `Your ${st.current}-day streak grows with a lesson today.` : `Last grace day: finish a lesson before midnight or your ${st.current}-day streak resets.`, href: '#/goals?t=today' });
  if (!st.current && st.lastRun >= 2 && h >= 8) out.push({ icon: 'flame', text: `Fresh start: finish one lesson today to begin your next run. Your best is ${st.best} days.`, href: '#/goals?t=today' });
  if (left.length && h >= rm.hour) out.push({ icon: 'list', text: `${left.length} ${left.length === 1 ? 'thing' : 'things'} left on today’s plan. Start with “${left[0].title}”.`, href: '#/goals?t=today' });
  const due = (s.milestones || []).find(m => !m.done && m.due === today);
  if (due) out.push({ icon: 'trophy', text: `“${due.title}” is due today.`, href: '#/goals' });
  return out;
}
