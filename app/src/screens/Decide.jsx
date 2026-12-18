import { useEffect, useState } from 'preact/hooks';
import { useStore, update, uid, ruleCheck, bargain, keepRule, dk, DAY } from '../store.js';
import { pushScore } from '../api.js';
import { Top, Section, Sheet, Empty, Icon, toast } from '../ui.jsx';

const left = t => { const s = Math.max(0, Math.floor((t - Date.now()) / 1000)); return `${String(Math.floor(s / 3600)).padStart(2, '0')}:${String(Math.floor(s / 60) % 60).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; };

export default function Decide() {
  const s = useStore(), k = dk();
  const [open, setOpen] = useState(false), [text, setText] = useState(''), [, tick] = useState(0);
  const pending = s.rules.find(r => r.unlockAt && r.unlockAt > Date.now());
  useEffect(() => { if (!pending) return; const i = setInterval(() => tick(x => x + 1), 1000); return () => clearInterval(i); }, [!!pending]);
  const week = s.bargains.filter(b => b.ts > Date.now() - 7 * DAY).length;
  const add = e => { e.preventDefault(); if (!text.trim()) return; update(d => { d.rules.push({ id: uid(), text: text.trim().slice(0, 80), lockedAt: Date.now(), log: {}, unlockAt: null }); }); setText(''); setOpen(false); toast('Locked. No more debating it.'); };
  const del = id => { update(d => { d.rules = d.rules.filter(r => r.id !== id); }); toast('Rule removed.'); };
  const days = r => Math.max(0, Math.floor((Date.now() - r.lockedAt) / DAY));
  const kept = r => Object.values(r.log).filter(v => v === 'kept').length, total = r => Object.keys(r.log).length;

  return <div class="page">
    <Top back="tools" title="Decide Once" sub="Decisions you’ve already made, so you stop arguing with yourself every morning."
      action={<button class="icon-btn" aria-label="Lock a new rule" onClick={() => setOpen(true)}><Icon n="plus" /></button>} />
    <div class="stats two" style={{ marginTop: 0 }}>
      <div class="stat"><b>{s.rules.length}</b><span>Rules locked</span></div>
      <div class="stat"><b>{week}</b><span>Times you tried to change one this week</span></div>
    </div>
    {pending && <div class="card alert" style={{ marginTop: 12 }}>
      <div class="kicker" style={{ color: '#8DB5FF' }}>Change requested</div>
      <p class="body" style={{ marginTop: 8 }}>You already decided <b style={{ color: '#fff' }}>“{pending.text}”</b>. You can change it in <b class="accent" style={{ fontVariantNumeric: 'tabular-nums' }}>{left(pending.unlockAt)}</b> if you still want to.</p>
      <div class="btns"><button class="btn primary" onClick={() => { keepRule(pending.id); toast('Good. The rule stays.'); }}>Keep my rule</button></div>
    </div>}
    <Section title="Your rules" action={<span class="faint" style={{ fontSize: 13 }}>Kept today?</span>}>
      <div class="card flush">
        {s.rules.length === 0 ? <Empty icon="rule" title="No rules yet" text="Lock one decision you keep re-making. “I train at 7am, Mon, Wed, Fri.”"><button class="btn primary" onClick={() => setOpen(true)}>Lock a rule</button></Empty>
          : s.rules.map(r => {
            const v = r.log[k], unlocked = r.unlockAt && r.unlockAt <= Date.now();
            return <div class="li" style={{ alignItems: 'flex-start' }}>
              <span class="ic"><Icon n="rule" /></span>
              <span class="tx"><b>{r.text}</b><small>Locked {days(r)} {days(r) === 1 ? 'day' : 'days'} ago · kept {kept(r)} of {total(r)}</small>
                <span class="chips" style={{ marginTop: 10 }}>
                  <button class={'chip' + (v === 'kept' ? ' on' : '')} aria-pressed={v === 'kept'} onClick={() => { ruleCheck(r.id, 'kept'); pushScore(); }}>Kept</button>
                  <button class={'chip' + (v === 'broken' ? ' on' : '')} aria-pressed={v === 'broken'} onClick={() => ruleCheck(r.id, 'broken')}>Broke it</button>
                  {unlocked ? <button class="chip" onClick={() => del(r.id)}>Delete</button> : !r.unlockAt && <button class="chip" onClick={() => { bargain(r.id); toast('You can change it in 24 hours.'); }}>Change</button>}
                </span>
              </span>
            </div>;
          })}
      </div>
    </Section>
    <p class="note">Changing a locked rule takes 24 hours. That pause is the point.</p>
    <Sheet open={open} onClose={() => setOpen(false)} title="Lock a rule">
      <form onSubmit={add}>
        <p class="body" style={{ marginTop: 4 }}>Write it as a fact, not a hope.</p>
        <label class="field"><span>The rule</span><input class="input" maxLength={80} value={text} onInput={e => setText(e.currentTarget.value)} placeholder="I train at 7am. Mon, Wed, Fri." /></label>
        <div class="btns"><button class="btn primary">Lock it</button></div>
      </form>
    </Sheet>
  </div>;
}
