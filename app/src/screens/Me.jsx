import { useState } from 'preact/hooks';
import { useStore, getState, replaceState, resetAll, LEAGUES } from '../store.js';
import { useSession, signup, login, logout, deleteAccount, errText, syncNow } from '../api.js';
import { Head, H1, Sub, Sec, Star, toast } from '../ui.jsx';

export function AccountForm({ onDone }) {
  const [mode, setMode] = useState('signup'), [u, setU] = useState(''), [p, setP] = useState(''), [busy, setBusy] = useState(false), [msg, setMsg] = useState('');
  const go = async e => {
    e.preventDefault(); setBusy(true); setMsg('');
    try { await (mode === 'signup' ? signup(u.trim(), p) : login(u.trim(), p)); toast('You’re online.'); onDone && onDone(); }
    catch (er) { setMsg(errText(er)); } finally { setBusy(false); }
  };
  return <form onSubmit={go}>
    <div class="chips" role="tablist" style={{ marginTop: 18 }}>
      <button type="button" role="tab" aria-selected={mode === 'signup'} class={'chip' + (mode === 'signup' ? ' on' : '')} onClick={() => setMode('signup')}>Create account</button>
      <button type="button" role="tab" aria-selected={mode === 'login'} class={'chip' + (mode === 'login' ? ' on' : '')} onClick={() => setMode('login')}>Log in</button>
    </div>
    <label class="field"><span class="lbl">Username</span><input class="input" autocomplete="username" autocapitalize="off" maxLength={20} value={u} onInput={e => setU(e.currentTarget.value)} placeholder="shown in chat and leagues" /></label>
    <label class="field"><span class="lbl">Password</span><input class="input" type="password" autocomplete={mode === 'signup' ? 'new-password' : 'current-password'} value={p} onInput={e => setP(e.currentTarget.value)} placeholder="8+ characters" /></label>
    {msg && <p class="sub" role="alert" style={{ color: '#8DB5FF' }}>{msg}</p>}
    <button class="pill light" style={{ width: '100%', marginTop: 18 }} disabled={busy}>{busy ? 'One moment' : mode === 'signup' ? 'Go online' : 'Log in'}</button>
    <p class="note" style={{ marginTop: 12 }}>No email needed. Pick a username you’re happy for others to see. You must be 13 or older to use chat.</p>
  </form>;
}

export default function Me() {
  const s = useStore(), ses = useSession();
  const exportData = () => { const b = new Blob([JSON.stringify(getState(), null, 1)], { type: 'application/json' }); const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'millionaire-habits-os-record.json'; a.click(); };
  const importData = e => { const f = e.currentTarget.files[0]; if (!f) return; f.text().then(t => { try { const d = JSON.parse(t); if (d.v !== 1) throw 0; replaceState(d); toast('Record restored.'); } catch { toast('That file isn’t a record from this app.'); } }); };
  const pro = ses && ses.user.pro;
  return <div class="page">
    <Head back="#/sky" right={<span>Me</span>} />
    <H1>{ses ? <>{ses.user.name}. <span class="b">{LEAGUES[ses.user.league]} league.</span></> : <>Offline. <span class="b">Everything on this phone.</span></>}</H1>
    <Sub>{ses ? 'Your record still lives on this phone. Online adds leagues, worldwide chat and your public streak.' : 'Your promises, Bill, rules and streak work with no account and no signal.'}</Sub>

    <Sec n="01" right={ses ? 'Online' : 'Offline'}>What you get</Sec>
    {[['All modules on this phone, offline', true, true, true], ['Streaks and stars', true, true, true], ['Weekly leagues · promotion and demotion', false, true, true], ['Worldwide chat and league lounges', false, true, true], ['Pattern report every week', false, false, true], ['Sync and backup across devices', false, false, true], ['Accountability partner', false, false, true], ['First Hour, Graveyard, Raise Split, Nobody Claps', false, false, true]].map(([t, a, b, c]) =>
      <div class="row" style={{ cursor: 'default', minHeight: 44 }}><span class="tt" style={{ fontSize: 14 }}>{t}</span>
        <span class="st" style={{ width: 120, justifyContent: 'flex-end', gap: 14 }}>{[a, b, c].map((v, i) => <span title={['Offline', 'Online', 'Pro'][i]} style={{ width: 28, textAlign: 'center', color: v ? (i === 2 ? '#5B96FF' : '#C9D1DE') : '#2A3448' }}>{v ? '✓' : '–'}</span>)}</span></div>)}
    <div class="note" style={{ display: 'flex', justifyContent: 'flex-end', gap: 14, paddingRight: 0, marginTop: 6 }}>{['OFF', 'ON', 'PRO'].map(x => <span class="lbl" style={{ width: 28, textAlign: 'center', fontSize: 8 }}>{x}</span>)}</div>

    {!ses && <><Sec n="02">Go online</Sec><AccountForm /></>}
    {ses && <>
      <Sec n="02" right={pro ? 'Active' : 'Not active'}>Pro</Sec>
      {pro ? <div class="btns"><button class="pill light" onClick={async () => { try { toast((await syncNow()) === 'pulled' ? 'Synced from your other device.' : 'Backed up.'); } catch (e) { toast(errText(e)); } }}>Sync now</button><a class="pill line" href="#/partner">Partner</a></div>
        : <div class="btns"><a class="pill light" href="#/plans">See Pro</a></div>}
      <Sec n="03">Account</Sec>
      <div class="btns"><button class="pill line" onClick={() => { logout(); toast('Logged out. Your record stays on this phone.'); }}>Log out</button>
        <button class="pill line" onClick={async () => { if (!confirm('Delete your online account? Your league, chat name and backups go. This phone keeps its record.')) return; try { await deleteAccount(); toast('Account deleted.'); } catch (e) { toast(errText(e)); } }}>Delete account</button></div>
    </>}

    <Sec n={ses ? '04' : '03'}>Your record</Sec>
    <p class="sub">{s.promises.filter(p => !p.archived).length} promises · {Object.keys(s.log).length} day{Object.keys(s.log).length === 1 ? "" : "s"} logged · {s.rules.length} rules.</p>
    <div class="btns"><button class="pill line sm" onClick={exportData}>Export</button>
      <label class="pill line sm" style={{ cursor: 'pointer' }}>Import<input type="file" accept="application/json" onChange={importData} style={{ display: 'none' }} /></label>
      <button class="pill line sm" onClick={() => { if (confirm('Erase everything on this phone? This can’t be undone.')) { resetAll(); location.hash = '#/'; } }}>Erase</button></div>
    <p class="note" style={{ marginTop: 26 }}><Star size={10} fill="#5C6780" /> Millionaire Habits OS · Tk♛. Chat rules: be decent, no links, no selling, no hate. Reported messages are hidden after review.</p>
  </div>;
}
