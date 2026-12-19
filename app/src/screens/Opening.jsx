// Launch screen: one quote at a time over the sky, written in word by word.
// Tap the quote for another; tap the light to enter now, or wait and it opens by itself.
import { useEffect, useRef, useState } from 'preact/hooks';
import { nextQuotes } from '../quotes.js';
import { haptic, Count } from '../fx.jsx';
import { useStore, getState, streaks, dk } from '../store.js';
import { mentorNote, greeting, level, storyLines } from '../progress.js';
import { pulse } from '../api.js';
import { Orb } from '../ui.jsx';


// After the discovery, most openings are reminders made from the user's own answers (their dream, reasons,
// motivations, fears), with a curated quote every third time. Nothing is invented: no story, no story lines.
let turn = 0;
try { turn = +localStorage.getItem('proof.opTurn') || 0; } catch {}
function nextLine() {
  const st = getState(), lines = st.onboarded ? storyLines(st.profile) : [];
  const t = turn++; try { localStorage.setItem('proof.opTurn', String(turn)); } catch {}
  if (!lines.length || t % 3 === 2) return nextQuotes(1)[0];
  return [lines[Math.floor(t / 3 * 2 + (t % 3)) % lines.length], 'From your story'];
}

export default function Opening({ onDone }) {
  const [q, setQ] = useState(() => ({ k: 0, v: nextLine() }));
  const [leaving, setLeaving] = useState(false), [out, setOut] = useState(false);
  const gone = useRef(false), timer = useRef(0);
  // each quote stays long enough to read twice, then the app opens by itself; Enter (or the light) opens it at once
  const HOLD = Math.min(9000, 3600 + q.v[0].split(' ').length * 260);

  const enter = () => {
    if (gone.current) return;            // one navigation only, whether it came from the timer, a tap or a key
    gone.current = true; clearTimeout(timer.current); haptic(8); setLeaving(true); setTimeout(onDone, 800);
  };
  const another = () => {
    if (out || gone.current) return;
    haptic(5); clearTimeout(timer.current); setOut(true);
    setTimeout(() => { if (gone.current) return; setQ(p => ({ k: p.k + 1, v: nextLine() })); setOut(false); }, 560);
  };
  // the countdown restarts with every quote, so reading another never blocks the way in
  useEffect(() => { if (out) return; timer.current = setTimeout(enter, HOLD); return () => clearTimeout(timer.current); }, [q.k, out]);
  useEffect(() => { const f = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); enter(); } else if (e.key === 'ArrowRight') another(); }; addEventListener('keydown', f); return () => removeEventListener('keydown', f); });

  const [text, who] = q.v, words = text.split(' ');
  const len = words.length, wordGap = Math.min(.085, 1.5 / len);
  return <div class={'opening' + (leaving ? ' leave' : '')} role="dialog" aria-label="Quote of the moment">
    <div class="op-veil" />
    <header class="op-brand">
      <span class="op-crown"><i class="orbit o1" /><i class="orbit o2" /><img src="/icons/crown.png" alt="" /></span>
      <span class="op-div" />
      <span class="op-word"><b>PROOF</b><small>MILLIONAIRE HABITS OS</small></span>
    </header>

    <button class={'op-quote' + (out ? ' out' : '')} key={q.k} onClick={another} aria-label="Show another quote">
      <svg class="op-mark" viewBox="0 0 64 44" aria-hidden="true">
        <defs><linearGradient id="opq" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#EAF2FF" /><stop offset=".45" stop-color="#8DB5FF" /><stop offset="1" stop-color="#397DFF" /></linearGradient></defs>
        <path fill="url(#opq)" d="M4 44V28C4 13 11 4 26 1l2 6C19 10 15 15 15 22h11v22H4Zm34 0V28C38 13 45 4 60 1l2 6c-9 3-13 8-13 15h11v22H38Z" />
      </svg>
      <p class={'op-text' + (len > 26 ? ' long' : len > 14 ? ' mid' : '')}>
        {words.map((w, i) => <span style={{ animationDelay: .55 + i * wordGap + 's' }}>{w}{i < len - 1 ? ' ' : ''}</span>)}
      </p>
      <i class="op-rule" style={{ animationDelay: .7 + len * wordGap + 's' }} />
      <span class={'op-who' + (who === 'From your story' ? ' story' : '')} style={{ animationDelay: .85 + len * wordGap + 's' }}>{who}</span>
    </button>

    <footer class="op-foot">
      <button class={'op-orb' + (out || leaving ? '' : ' timing')} key={'o' + q.k} style={{ '--hold': HOLD + 'ms' }} onClick={enter} aria-label="Enter Proof">
        <svg viewBox="0 0 88 88" aria-hidden="true"><circle class="trk" cx="44" cy="44" r="41" /><circle class="run" cx="44" cy="44" r="41" /></svg>
        <span class="core" />
      </button>
      <span class="op-hint">Opening by itself · tap the light to enter now</span>
    </footer>
  </div>;
}

// Arrival: once a day, after the quote. Your day number, your mentor's first line,
// and how many people are already working. One tap opens Home.

const ARRIVE_MS = 7000;
export function Arrival({ onDone }) {
  const s = useStore(), st = streaks(s), note = mentorNote(s), L = level(s), today = !!(s.drills || {})[dk()];
  const [p, setP] = useState(null), [leaving, setLeaving] = useState(false), gone = useRef(false);
  useEffect(() => { pulse().then(setP).catch(() => {}); }, []);
  const go = () => { if (gone.current) return; gone.current = true; haptic(10); setLeaving(true); setTimeout(onDone, 700); };
  useEffect(() => { const t = setTimeout(go, ARRIVE_MS); return () => clearTimeout(t); }, []);   // continues by itself
  useEffect(() => { const f = e => (e.key === 'Enter' || e.key === ' ') && go(); addEventListener('keydown', f); return () => removeEventListener('keydown', f); });
  const first = note.text.split(/(?<=[.!?])\s/)[0];
  const day = st.current + (today ? 0 : 1);
  return <div class={'arrival' + (leaving ? ' leave' : '')} role="dialog" aria-label="Welcome back">
    <div class="ar-hi">{greeting(s.profile.name)}</div>
    <div class="ar-day"><small>{st.current ? 'Streak' : 'Today is'}</small><b>Day <Count v={day} dur={1400} /></b>
      <span>{st.current ? (today ? 'Kept today. Nice.' : `Get 1% closer today. One lesson keeps your ${st.current}-day streak.`) : 'Day one. Get 1% closer today.'}</span></div>
    <div class="ar-note"><Orb m={note.m} size={34} /><p><b>{note.m.name}:</b> {first}</p></div>
    <div class="ar-meta">
      <span>Level {L.n} · {L.title}</span>
      {p && <span><i class="live-dot" />{p.active.toLocaleString()} active today</span>}
    </div>
    <button class="btn primary block ar-go" style={{ '--hold': ARRIVE_MS + 'ms' }} onClick={go}><i class="ar-fill" aria-hidden="true" />Begin today</button>
  </div>;
}
