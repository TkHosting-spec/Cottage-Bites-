// Launch screen: one quote at a time over the sky, written in word by word.
// Tap the quote for another; tap the light (or wait) to enter.
import { useEffect, useRef, useState } from 'preact/hooks';
import { nextQuotes } from '../quotes.js';
import { haptic } from '../fx.jsx';


export default function Opening({ onDone }) {
  const [q, setQ] = useState(() => ({ k: 0, v: nextQuotes(1)[0] }));
  const [leaving, setLeaving] = useState(false), [out, setOut] = useState(false), [auto, setAuto] = useState(true);
  const timer = useRef(0);
  // the first quote stays long enough to read twice, then the app opens by itself
  const HOLD = 4200 + q.v[0].split(' ').length * 330;

  const enter = () => { if (leaving) return; haptic(8); setLeaving(true); setTimeout(onDone, 900); };
  const another = () => {
    if (out || leaving) return;
    haptic(5); setAuto(false); setOut(true);
    setTimeout(() => { setQ(p => ({ k: p.k + 1, v: nextQuotes(1)[0] })); setOut(false); }, 650);
  };
  useEffect(() => { if (!auto) return; timer.current = setTimeout(enter, HOLD); return () => clearTimeout(timer.current); }, [auto, HOLD]);
  useEffect(() => { const f = e => { if (e.key === 'Enter' || e.key === ' ') enter(); else if (e.key === 'ArrowRight') another(); }; addEventListener('keydown', f); return () => removeEventListener('keydown', f); });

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
      <p class="op-text" style={{ fontSize: len > 18 ? 25 : len > 12 ? 28 : 32 }}>
        {words.map((w, i) => <span style={{ animationDelay: .55 + i * wordGap + 's' }}>{w}{i < len - 1 ? ' ' : ''}</span>)}
      </p>
      <i class="op-rule" style={{ animationDelay: .7 + len * wordGap + 's' }} />
      <span class="op-who" style={{ animationDelay: .85 + len * wordGap + 's' }}>{who}</span>
    </button>

    <footer class="op-foot">
      <button class={'op-orb' + (auto ? ' timing' : '')} style={{ '--hold': HOLD + 'ms' }} onClick={enter} aria-label="Enter Proof">
        <svg viewBox="0 0 88 88" aria-hidden="true"><circle class="trk" cx="44" cy="44" r="41" /><circle class="run" cx="44" cy="44" r="41" /></svg>
        <span class="core" />
      </button>
      <span class="op-hint">{auto ? 'Tap the quote for another' : 'Tap the light to enter'}</span>
    </footer>
  </div>;
}
