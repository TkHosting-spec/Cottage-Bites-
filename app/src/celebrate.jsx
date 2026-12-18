// Milestone moments: a medal rises out of the night with slow light rays and a few drifting silver stars.
// One at a time, never stacked, always dismissible. Sharing posts the milestone to the community feed.
import { useEffect, useState } from 'preact/hooks';
import { createPortal } from 'preact/compat';
import { Icon, toast } from './ui.jsx';
import { haptic } from './fx.jsx';
import { addWin } from './store.js';
import { getSession, postWin, errText } from './api.js';

let push = null;
const queue = [];
export function celebrate(items) { if (!items || !items.length) return; queue.push(...items); push && push(); }

export function Medal({ icon = 'spark', size = 64, locked, n }) {
  return <span class={'medal' + (locked ? ' locked' : '')} style={{ width: size, height: size }}>
    <i class="rim" /><i class="face" />
    {n != null ? <b style={{ fontSize: size * .36 }}>{n}</b> : <Icon n={icon} size={Math.round(size * .4)} sw={1.9} />}
  </span>;
}

export function Celebrations() {
  const [cur, setCur] = useState(null), [out, setOut] = useState(false), [busy, setBusy] = useState(false);
  useEffect(() => { push = () => setCur(c => c || queue.shift() || null); push(); return () => { push = null; }; }, []);
  useEffect(() => { if (cur) haptic(18); }, [cur]);
  if (!cur) return null;
  const close = () => { setOut(true); setTimeout(() => { setOut(false); setCur(queue.shift() || null); }, 380); };
  const line = cur.kind === 'level' ? `Reached ${cur.title} on Proof.` : `Earned “${cur.title}” on Proof: ${cur.text.toLowerCase()}.`;
  const share = async () => {
    if (!getSession()) { addWin(line, false); toast('Saved to your showcase. Create an account to share it.'); close(); return; }
    setBusy(true);
    try { await postWin(line); addWin(line, true); toast('Shared with the community.'); close(); } catch (e) { toast(errText(e)); } finally { setBusy(false); }
  };
  const dots = Array.from({ length: 14 }, (_, i) => i);
  return createPortal(<div class={'celebrate' + (out ? ' out' : '')} role="dialog" aria-modal="true" aria-label={cur.title} onClick={e => e.target === e.currentTarget && close()}>
    <div class="cb-stage">
      <span class="cb-rays" aria-hidden="true" />
      {dots.map(i => <i class="cb-dot" aria-hidden="true" style={{ '--a': i * 25.7 + 'deg', '--d': 90 + (i * 37 % 60) + 'px', animationDelay: .25 + (i % 5) * .08 + 's' }} />)}
      <Medal icon={cur.icon} size={112} n={cur.kind === 'level' ? cur.n : null} />
    </div>
    <div class="cb-kicker">{cur.kind === 'level' ? 'Level up' : 'Achievement unlocked'}</div>
    <h2 class="cb-title">{cur.title}</h2>
    <p class="cb-text">{cur.text}</p>
    <div class="cb-btns">
      <button class="btn secondary" onClick={close}>Continue</button>
      <button class="btn primary" disabled={busy} onClick={share}><Icon n="social" size={18} />Share</button>
    </div>
  </div>, document.body);
}
