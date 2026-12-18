// Progress layer: levels, achievements, the shared daily challenge and the mentor's daily note.
// Everything here is computed on the phone from the user's own record, so it works offline.
import { dk, addDays, dayScore, planFor, fraction, streaks, update, getState } from './store.js';
import { mentorById } from './mentors.js';
import { CURRICULUM, lessonKey } from './drills.js';
import { getSession } from './api.js';

// ---------- levels
const TITLES = ['Starter', 'Builder', 'Operator', 'Founder', 'Owner', 'Mogul', 'Legend'];
const need = n => 120 * n * (n + 1) / 2;               // XP needed to reach level n+1
export function xpOf(s) {
  let xp = 0;
  for (const d of Object.values(s.drills || {})) xp += d.xp || 0;
  for (const k of Object.keys(s.log || {})) xp += Math.round((dayScore(s, k) || 0) / 2);
  xp += Object.keys(s.challenges || {}).length * 25;
  xp += Object.keys(s.badges || {}).length * 40;
  return xp;
}
export function level(s) {
  const xp = xpOf(s); let n = 0;
  while (xp >= need(n + 1)) n++;
  const lo = need(n), hi = need(n + 1);
  return { n: n + 1, title: TITLES[Math.min(TITLES.length - 1, Math.floor(n / 3))], xp, into: xp - lo, span: hi - lo, toNext: hi - xp };
}

// ---------- achievements
const perfectDays = s => Object.keys(s.log || {}).filter(k => dayScore(s, k) >= 100).length;
const lessonsPassed = s => Object.values(s.lessons || {}).filter(x => x.passed).length;
const chaptersDone = s => { let n = 0; for (const [cat, chs] of Object.entries(CURRICULUM)) chs.forEach((_, ch) => { if ([0, 1, 2, 3].every(l => ((s.lessons || {})[lessonKey(cat, ch, l)] || {}).passed)) n++; }); return n; };
const mentorMsgs = s => Object.values(s.threads || {}).reduce((n, t) => n + t.filter(m => m.role === 'user').length, 0);
const challengeCount = s => Object.keys(s.challenges || {}).length;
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
  for (const b of fresh) out.push({ kind: 'badge', id: b[0], title: b[1], text: b[2], icon: b[3] });
  if (lv > was && was > 0) { const L = level(getState()); out.push({ kind: 'level', title: `Level ${L.n}`, text: `${L.title} rank. ${L.toNext} XP to level ${L.n + 1}.`, icon: 'spark', n: L.n }); }
  return out;
}

// ---------- the shared daily challenge (same for everyone, picked by the UTC date)
export const CHALLENGES = [
  ['Do the hardest task before noon', 'Most days get decided by what you do first.'],
  ['Spend 25 minutes on the work that pays', 'One focused block beats a day of half-attention.'],
  ['Write down what you spent money on today', 'You can’t steer what you never look at.'],
  ['Send one message that could open a door', 'An ask, a pitch, a follow-up. One is enough.'],
  ['Keep your phone in another room for an hour', 'Find out what an hour of attention is worth.'],
  ['Learn one thing and explain it in two lines', 'If you can say it simply, you own it.'],
  ['Finish something you started last week', 'Unfinished work is the heaviest kind.'],
  ['Make your plan for tomorrow before bed', 'Tomorrow starts tonight.'],
  ['Cut one cost you no longer need', 'Small leaks sink big ships.'],
  ['Do one thing that scares you a little', 'Comfort is expensive in the long run.'],
  ['Post one piece of work in public', 'Seen work gets better faster.'],
  ['Read 10 pages of something useful', 'Ten pages a day is a book every few weeks.'],
  ['Say no to one thing that isn’t yours to do', 'Every yes costs a no somewhere else.'],
  ['Move your body for 20 minutes', 'Energy is part of the work.'],
  ['Ask one person how they did it', 'Most answers are one question away.'],
  ['Tidy the space you work in', 'A clear desk makes a clear start.'],
  ['Write your goal down by hand', 'Words you write are words you remember.'],
  ['Put 30 minutes into a skill that compounds', 'Skills are the asset nobody can take.'],
  ['Track every hour of your afternoon', 'Time you measure is time you keep.'],
  ['Thank someone who helped you', 'Gratitude keeps doors open.'],
  ['Start the task you keep moving to tomorrow', 'Five minutes on it is enough to begin.']
];
export const utcDay = () => new Date().toISOString().slice(0, 10);
export function todaysChallenge() {
  const d = utcDay(), n = Math.floor(Date.parse(d) / 864e5);
  const [title, why] = CHALLENGES[n % CHALLENGES.length];
  return { day: d, title, why };
}
export const challengeDone = s => !!(s.challenges || {})[utcDay()];
export function markChallenge() { update(d => { d.challenges = d.challenges || {}; d.challenges[utcDay()] = Date.now(); }); }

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
  if (st.current >= 3 && !(s.drills || {})[today]) text += ` Your ${st.current}-day streak needs one lesson.`;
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
  return L;
}
