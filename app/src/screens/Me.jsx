import { useState } from 'preact/hooks';
import { useStore, getState, replaceState, resetAll, LEAGUES, streaks } from '../store.js';
import { useSession, signup, login, logout, deleteAccount, errText, syncNow } from '../api.js';
import { Top, Section, Row, Icon, toast } from '../ui.jsx';

export function AccountForm({ onDone }) {
  const [mode, setMode] = useState('signup'), [u, setU] = useState(''), [p, setP] = useState(''), [busy, setBusy] = useState(false), [msg, setMsg] = useState('');
  const go = async e => {
    e.preventDefault(); setBusy(true); setMsg('');
    try { await (mode === 'signup' ? signup(u.trim(), p) : login(u.trim(), p)); toast('You’re online.'); onDone && onDone(); }
    catch (er) { setMsg(errText(er)); } finally { setBusy(false); }
  };
  return <form onSubmit={go} class="card">
    <div class="seg" role="tablist">
      <button type="button" role="tab" aria-selected={mode === 'signup'} class={mode === 'signup' ? 'on' : ''} onClick={() => setMode('signup')}>Create account</button>
      <button type="button" role="tab" aria-selected={mode === 'login'} class={mode === 'login' ? 'on' : ''} onClick={() => setMode('login')}>Log in</button>
    </div>
    <label class="field"><span>Username</span><input class="input" autocomplete="username" autocapitalize="off" maxLength={20} value={u} onInput={e => setU(e.currentTarget.value)} placeholder="Shown in chat and leagues" /></label>
    <label class="field"><span>Password</span><input class="input" type="password" autocomplete={mode === 'signup' ? 'new-password' : 'current-password'} value={p} onInput={e => setP(e.currentTarget.value)} placeholder="8 or more characters" /></label>
    {msg && <p role="alert" style={{ color: '#FF8A8A', fontSize: 14, margin: '12px 0 0' }}>{msg}</p>}
    <button class="btn primary block" style={{ marginTop: 18 }} disabled={busy}>{busy ? 'One moment…' : mode === 'signup' ? 'Create account' : 'Log in'}</button>
    <p class="note" style={{ margin: '12px 0 0' }}>No email needed. Your promises stay on this phone either way. Chat is for ages 13+.</p>
  </form>;
}

export default function You() {
  const s = useStore(), ses = useSession(), st = streaks(s);
  const exportData = () => { const b = new Blob([JSON.stringify(getState(), null, 1)], { type: 'application/json' }); const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'kept-record.json'; a.click(); toast('Saved to your downloads.'); };
  const importData = e => { const f = e.currentTarget.files[0]; if (!f) return; f.text().then(t => { try { const d = JSON.parse(t); if (d.v !== 1) throw 0; replaceState(d); toast('Record restored.'); } catch { toast('That file isn’t a Kept record.'); } }); };
  const pro = ses && ses.user.pro;
  const logged = Object.keys(s.log).length;
  return <div class="page">
    <Top title="You" sub="Your account, plan and data." />
    <div class="card hero">
      <div class="avatar">{ses ? ses.user.name[0].toUpperCase() : <img src="/icons/crown.png" alt="" style={{ width: 34 }} />}</div>
      <div style={{ minWidth: 0 }}>
        <div style={{ fontSize: 20, fontWeight: 700, letterSpacing: '-.02em', overflow: 'hidden', textOverflow: 'ellipsis' }}>{ses ? ses.user.name : 'Offline'}</div>
        <div class="muted" style={{ fontSize: 14, marginTop: 4 }}>{ses ? <>{LEAGUES[ses.user.league]} league · {st.current}-day streak {!!pro && <span class="badge pro" style={{ marginLeft: 6 }}>Pro</span>}</> : 'Saved on this phone only'}</div>
      </div>
    </div>

    {!ses && <Section title="Go online">
      <div class="card" style={{ marginBottom: 10 }}>
        {[['league', 'Weekly leagues', 'Climb from Iron to Crown with your stars'], ['chat', 'Worldwide chat', 'Talk with people keeping the same kind of promises'], ['flame', 'Public streak', 'Show your record next to your name']].map(([i, t, d]) =>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center', padding: '6px 0' }}><span style={{ color: '#8DB5FF' }}><Icon n={i} /></span><span><b style={{ fontSize: 15 }}>{t}</b><br /><span class="faint" style={{ fontSize: 13 }}>{d}</span></span></div>)}
      </div>
      <AccountForm />
    </Section>}

    <Section title="Plan">
      <div class="card flush">
        <Row href="#/plans" icon="bolt" title={pro ? 'Kept Pro' : 'Kept Free'} sub={pro ? 'All tools unlocked' : 'Pattern report, sync, partner and 4 more tools'} value={pro ? 'Active' : 'Upgrade'} />
        {pro && <Row icon="sync" title="Sync now" sub="Back up and pull from your other devices" chev={false} onClick={async () => { try { toast((await syncNow()) === 'pulled' ? 'Synced from your other device.' : 'Backed up.'); } catch (e) { toast(errText(e)); } }} />}
        {pro && <Row href="#/partner" icon="users" title="Partner" sub="One person who sees your day" />}
      </div>
    </Section>

    <Section title="Your data">
      <div class="card flush">
        <Row icon="down" title="Export my record" sub={`${s.promises.filter(p => !p.archived).length} promises · ${logged} ${logged === 1 ? 'day' : 'days'} logged`} chev={false} onClick={exportData} />
        <label class="li" style={{ cursor: 'pointer' }}><span class="ic"><Icon n="up" /></span><span class="tx"><b>Import a record</b><small>Restore from an exported file</small></span><input type="file" accept="application/json" onChange={importData} style={{ display: 'none' }} /></label>
        <Row cls="danger" icon="trash" title="Erase this phone" sub="Deletes your record from this device" chev={false} onClick={() => { if (confirm('Erase everything on this phone? This can’t be undone.')) { resetAll(); location.hash = '#/'; } }} />
      </div>
    </Section>

    {ses && <Section title="Account">
      <div class="card flush">
        <Row icon="out" title="Log out" sub="Your record stays on this phone" chev={false} onClick={() => { logout(); toast('Logged out.'); }} />
        <Row cls="danger" icon="trash" title="Delete account" sub="Removes your league, chat name and backups" chev={false} onClick={async () => { if (!confirm('Delete your online account? This phone keeps its record.')) return; try { await deleteAccount(); toast('Account deleted.'); } catch (e) { toast(errText(e)); } }} />
      </div>
    </Section>}

    <div style={{ textAlign: 'center', marginTop: 30 }}>
      <img src="/icons/crown.png" alt="" style={{ width: 28, opacity: .8 }} />
      <p class="note" style={{ margin: '8px 0 0' }}>Kept · by Millionaire Habits OS<br />Chat rules: be decent. No links, selling or hate.</p>
    </div>
  </div>;
}
