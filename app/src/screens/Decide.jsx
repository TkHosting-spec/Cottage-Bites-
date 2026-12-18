import { useEffect, useState } from 'preact/hooks';
import { useStore, update, uid, ruleCheck, bargain, keepRule, dk, DAY } from '../store.js';
import { pushScore } from '../api.js';
import { Head, H1, Sub, Sec, Sheet, toast } from '../ui.jsx';

const Lock = () => <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#5B96FF" stroke-width="2"><rect x="5" y="11" width="14" height="10" rx="2.5" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></svg>;
const left = t => { const s = Math.max(0, Math.floor((t - Date.now()) / 1000)); return `${String(Math.floor(s / 3600)).padStart(2, '0')}:${String(Math.floor(s / 60) % 60).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; };

export default function Decide() {
  const s = useStore(), k = dk();
  const [open, setOpen] = useState(false), [text, setText] = useState(''), [, tick] = useState(0);
  const pending = s.rules.find(r => r.unlockAt);
  useEffect(() => { if (!pending) return; const i = setInterval(() => tick(x => x + 1), 1000); return () => clearInterval(i); }, [!!pending]);
  const week = s.bargains.filter(b => b.ts > Date.now() - 7 * DAY).length;
  const add = e => { e.preventDefault(); if (!text.trim()) return; update(d => { d.rules.push({ id: uid(), text: text.trim().slice(0, 80), lockedAt: Date.now(), log: {}, unlockAt: null }); }); setText(''); setOpen(false); toast('Locked. You don’t have to decide this again.'); };
  const del = id => { update(d => { d.rules = d.rules.filter(r => r.id !== id); }); toast('Rule removed.'); };
  const days = r => Math.max(0, Math.floor((Date.now() - r.lockedAt) / DAY));
  const kept = r => Object.values(r.log).filter(v => v === 'kept').length, total = r => Object.keys(r.log).length;

  return <div class="page">
    <Head right={<span>Rules</span>} />
    <H1>Decide <span class="b">once.</span></H1>
    <Sub>Make the decision one time. Then stop arguing with yourself every morning.</Sub>
    <div class="split" style={{ marginTop: 22 }}>
      <div><div class="silver big">{s.rules.length}</div><div class="cap">rules locked</div></div><div class="vr" />
      <div><div class="silver big">{week}</div><div class="cap">times you tried to bargain this week</div></div>
    </div>
    <Sec n="01" right="Kept today?">Locked</Sec>
    {s.rules.length === 0 && <p class="sub">No rules yet. Lock one decision you keep re-making.</p>}
    {s.rules.map(r => {
      const v = r.log[k], unlocked = r.unlockAt && r.unlockAt <= Date.now();
      return <div class="row" style={{ cursor: 'default', alignItems: 'flex-start', paddingTop: 14, paddingBottom: 14 }}>
        <span style={{ paddingTop: 3 }}><Lock /></span>
        <span class="tt">{r.text}<small>Locked {days(r)} days ago · kept {kept(r)}/{total(r)}</small>
          <span class="chips" style={{ marginTop: 10 }}>
            <button class={'chip' + (v === 'kept' ? ' on' : '')} aria-pressed={v === 'kept'} onClick={() => { ruleCheck(r.id, 'kept'); pushScore(); }}>Kept</button>
            <button class={'chip' + (v === 'broken' ? ' on' : '')} aria-pressed={v === 'broken'} onClick={() => ruleCheck(r.id, 'broken')}>Broke it</button>
            {unlocked ? <button class="chip" onClick={() => del(r.id)}>Delete</button> : !r.unlockAt && <button class="chip" onClick={() => bargain(r.id)}>Change</button>}
          </span>
        </span>
      </div>;
    })}
    {pending && pending.unlockAt > Date.now() && <>
      <Sec n="02" right={<span class="tab" style={{ fontSize: 20, fontWeight: 600, color: '#E9EEF6' }}>{left(pending.unlockAt)}</span>}>Bargaining detected</Sec>
      <p class="sub" style={{ color: '#C9D1DE' }}>You already decided <b style={{ color: '#fff' }}>“{pending.text}”</b>. The edit unlocks in 24 hours if you still want it.</p>
      <div class="btns"><button class="pill light" onClick={() => { keepRule(pending.id); toast('Good. Rule stays.'); }}>Keep my rule</button><button class="pill line" onClick={() => toast('Okay. Check back tomorrow.')}>Wait 24h</button></div>
    </>}
    <div class="btns"><button class="pill line" onClick={() => setOpen(true)}>Lock a new rule</button></div>
    <Sheet open={open} onClose={() => setOpen(false)} label="New rule">
      <form onSubmit={add}>
        <div class="lbl b">Lock a rule</div>
        <p class="sub" style={{ color: '#C9D1DE' }}>Write it as a fact, not a hope. “I train at 7am. Mon, Wed, Fri.”</p>
        <label class="field"><span class="lbl">The rule</span><input class="input" maxLength={80} value={text} onInput={e => setText(e.currentTarget.value)} autoFocus /></label>
        <p class="note" style={{ marginTop: 10 }}>Once locked, changing it takes 24 hours. That’s the point.</p>
        <div class="btns"><button class="pill light">Lock it</button></div>
      </form>
    </Sheet>
  </div>;
}
