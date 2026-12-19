import { useEffect, useState } from 'preact/hooks';
import { useSession, approvedFigures, adminPending, adminApprove, adminDecline, adminRemove, errText } from '../api.js';
import { update } from '../store.js';
import { Top, Section, Icon, toast } from '../ui.jsx';

const CATS = ['Business', 'Money', 'Creative', 'Sport', 'Mindset'];

function Item({ r, onDone }) {
  const [name, setName] = useState(r.name), [known, setKnown] = useState('Their publicly known approach'), [cats, setCats] = useState(['Mindset']), [busy, setBusy] = useState(false);
  const run = async (fn, msg) => { setBusy(true); try { await fn(); toast(msg); onDone(); } catch (e) { toast(errText(e)); setBusy(false); } };
  return <div class="card rv-item">
    <div class="rv-head"><span class="mono-tile">{name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()}</span>
      <span class="rv-votes">{r.votes} {r.votes == 1 ? 'request' : 'requests'}</span></div>
    <label class="rv-f"><small>Name</small><input value={name} maxLength={60} onInput={e => setName(e.target.value)} /></label>
    <label class="rv-f"><small>Known for</small><input value={known} maxLength={80} onInput={e => setKnown(e.target.value)} /></label>
    <div class="rv-f"><small>Categories</small><div class="chips">{CATS.map(c => <button class={'chip' + (cats.includes(c) ? ' on' : '')} onClick={() => setCats(cats.includes(c) ? cats.filter(x => x !== c) : [...cats, c])}>{c}</button>)}</div></div>
    <div class="btns">
      <button class="btn secondary" disabled={busy} onClick={() => run(() => adminDecline(r.slug), `${r.name} declined.`)}>Decline</button>
      <button class="btn primary" disabled={busy || !name.trim()} onClick={() => run(() => adminApprove({ slug: r.slug, name: name.trim(), known: known.trim(), cats }), `${name.trim()} added to Learn from.`)}><Icon n="check" size={18} />Approve</button>
    </div>
  </div>;
}

export default function Review() {
  const ses = useSession(), [pending, setPending] = useState(null), [live, setLive] = useState([]), [err, setErr] = useState('');
  const load = () => {
    adminPending().then(r => { setPending(r.pending || []); setErr(''); }).catch(e => { setPending([]); setErr(errText(e)); });
    approvedFigures().then(r => { setLive(r.figures || []); update(d => { d.extraFigures = r.figures || []; }); }).catch(() => {});
  };
  useEffect(() => { if (ses && ses.user && ses.user.admin) load(); }, [ses && ses.token]);
  if (!ses || !ses.user || !ses.user.admin) return <div class="page"><Top title="Requests" back="settings" /><div class="card"><p class="faint" style={{ margin: 0 }}>This page is only for the Proof team.</p></div></div>;
  return <div class="page">
    <Top title="Requests" sub="People users asked to learn from. Approve to add them to Learn from for everyone." back="settings" />
    {err && <div class="card"><p class="faint" style={{ margin: 0 }}>{err}</p></div>}
    <Section title={pending ? `Waiting · ${pending.length}` : 'Waiting'}>
      {pending === null ? <div class="card"><p class="faint" style={{ margin: 0 }}>Loading…</p></div>
        : pending.length ? pending.map(r => <Item key={r.slug} r={r} onDone={load} />)
        : <div class="card"><p class="faint" style={{ margin: 0 }}>No requests waiting. New ones appear here.</p></div>}
    </Section>
    {live.length > 0 && <Section title="Added by you">
      <div class="card flush">{live.map(f => <div class="li"><span class="mono-tile sm">{f.name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()}</span>
        <span class="tx"><b>{f.name}</b><small>{f.known}</small></span>
        <button class="tag" onClick={async () => { if (!confirm(`Remove ${f.name} from Learn from?`)) return; try { await adminRemove(f.id.slice(2)); toast('Removed.'); load(); } catch (e) { toast(errText(e)); } }}>Remove</button></div>)}</div>
    </Section>}
  </div>;
}
