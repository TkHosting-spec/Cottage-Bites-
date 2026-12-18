import { useState } from 'preact/hooks';
import { useEffect } from 'preact/hooks';
import { useStore, update, getState, replaceState, resetAll, LEAGUES, THEMES, streaks, keptPct, addWin, delWin } from '../store.js';
import { useSession, signup, login, logout, deleteAccount, errText, syncNow, checkout, saveMe, isPro } from '../api.js';
import { Top, Section, Row, Icon, Avatar, Sheet, toast } from '../ui.jsx';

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
    <p class="note" style={{ margin: '12px 0 0' }}>No email needed. Your plan and scores stay on this phone either way. Chat is for ages 13+.</p>
  </form>;
}

export default function You() {
  const s = useStore(), ses = useSession(), st = streaks(s), pro = isPro();
  const [themeOpen, setThemeOpen] = useState(false), [winOpen, setWinOpen] = useState(false), [win, setWin] = useState('');
  useEffect(() => { if (ses && s.profile.goal) saveMe({ goal: s.profile.goal }).catch(() => {}); }, [ses && ses.token]);
  const theme = THEMES.find(t => t.id === (pro ? s.theme : 'night')) || THEMES[0];
  const name = ses ? ses.user.name : s.profile.name || 'You';
  const exportData = () => { const b = new Blob([JSON.stringify(getState(), null, 1)], { type: 'application/json' }); const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'proof-record.json'; a.click(); toast('Saved to your downloads.'); };
  const importData = e => { const f = e.currentTarget.files[0]; if (!f) return; f.text().then(t => { try { const d = JSON.parse(t); if (d.v !== 2) throw 0; replaceState(d); toast('Record restored.'); } catch { toast('That file isn’t a Proof record.'); } }); };
  return <div class="page" style={{ paddingTop: 0 }}>
    <div class="banner" style={{ background: theme.bg, margin: '0 -20px' }}>
      <button class="tag" style={{ position: 'absolute', right: 16, top: 'calc(14px + var(--safe-t))', background: 'rgba(9,11,16,.5)', borderColor: 'rgba(255,255,255,.12)' }} onClick={() => pro ? setThemeOpen(true) : (location.hash = '#/plans')}><Icon n="edit" size={15} />Theme{!pro && ' · Pro'}</button>
    </div>
    <div style={{ textAlign: 'center', marginTop: -46, position: 'relative', zIndex: 1 }}>
      <span style={{ display: 'inline-block', borderRadius: '50%', border: '4px solid var(--bg)' }}><Avatar name={name} size={88} me /></span>
      <h1 class="title" style={{ fontSize: 26, marginTop: 10 }}>{name}</h1>
      <p class="muted" style={{ margin: '4px 0 0', fontSize: 14 }}>{s.profile.goal || 'No goal set yet'}{ses && <> · {LEAGUES[ses.user.league]} league</>} {pro && <span class="badge pro" style={{ marginLeft: 4 }}>Pro</span>}</p>
    </div>
    <div class="stats" style={{ marginTop: 18 }}>
      <div class="stat" style={{ textAlign: 'center' }}><b>{st.current}</b><span>Day streak</span></div>
      <div class="stat" style={{ textAlign: 'center' }}><b>{keptPct(s) ?? '–'}{keptPct(s) != null ? '%' : ''}</b><span>30-day score</span></div>
      <div class="stat" style={{ textAlign: 'center' }}><b>{st.best}</b><span>Best streak</span></div>
    </div>

    <Section title="Showcase" action={<button onClick={() => setWinOpen(true)}>Add a win</button>}>
      {s.wins.length === 0 ? <div class="card"><p class="body">Wins you log or share show up here: first sale, 30-day streak, anything you’re proud of.</p></div>
        : <div class="card flush">{s.wins.slice(0, 6).map(w => <Row icon="trophy" title={w.text} sub={new Date(w.ts).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }) + (w.shared ? ' · shared' : '')} chev={false} onClick={() => { if (confirm('Remove this win from your showcase?')) delWin(w.id); }} />)}</div>}
    </Section>

    {!ses && <Section title="Go online">
      <div class="card" style={{ marginBottom: 10 }}>
        {[['mentor', 'AI mentor', 'Talk to your mentor about your plan and scores'], ['league', 'Worldwide leagues', 'Climb from Iron to Diamond every week'], ['social', 'Friends, messages, groups', 'Share wins with people chasing the same things']].map(([i, t, d]) =>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center', padding: '6px 0' }}><span style={{ color: '#8DB5FF' }}><Icon n={i} /></span><span><b style={{ fontSize: 15 }}>{t}</b><br /><span class="faint" style={{ fontSize: 13 }}>{d}</span></span></div>)}
      </div>
      <AccountForm />
    </Section>}

    <Section title="Plan">
      <div class="card flush">
        <Row href="#/plan" icon="list" title="Your daily plan" sub={`${s.plan.filter(p => !p.archived).length} items`} />
        <Row href="#/plans" icon="bolt" title={pro ? 'Proof Pro' : 'Proof Free'} sub={pro ? 'Voice calls, Learn from mode, themes, sync' : 'Voice calls, Learn from mode, 150 mentor messages a day'} value={pro ? 'Active' : 'Upgrade'} />
        {pro && <Row icon="sync" title="Sync now" sub="Back up and pull from your other devices" chev={false} onClick={async () => { try { toast((await syncNow()) === 'pulled' ? 'Synced from your other device.' : 'Backed up.'); } catch (e) { toast(errText(e)); } }} />}
      </div>
    </Section>

    <Section title="Your data">
      <div class="card flush">
        <Row icon="down" title="Export my record" sub={`${Object.keys(s.log).length} days logged`} chev={false} onClick={exportData} />
        <label class="li" style={{ cursor: 'pointer' }}><span class="ic"><Icon n="up" /></span><span class="tx"><b>Import a record</b><small>Restore from an exported file</small></span><input type="file" accept="application/json" onChange={importData} style={{ display: 'none' }} /></label>
        <Row icon="edit" title="Redo the interview" sub="Change your goal and starting plan" chev={false} onClick={() => { if (confirm('Redo the interview? Your logged days stay.')) update(d => { d.onboarded = false; }); }} />
        <Row cls="danger" icon="trash" title="Erase this phone" sub="Deletes your record from this device" chev={false} onClick={() => { if (confirm('Erase everything on this phone? This can’t be undone.')) { resetAll(); location.hash = '#/'; } }} />
      </div>
    </Section>

    {ses && <Section title="Account">
      <div class="card flush">
        <Row icon="out" title="Log out" sub="Your record stays on this phone" chev={false} onClick={() => { logout(); toast('Logged out.'); }} />
        <Row cls="danger" icon="trash" title="Delete account" sub="Removes your league place, posts, friends and backups" chev={false} onClick={async () => { if (!confirm('Delete your online account? This phone keeps its record.')) return; try { await deleteAccount(); toast('Account deleted.'); } catch (e) { toast(errText(e)); } }} />
      </div>
    </Section>}

    <div style={{ textAlign: 'center', marginTop: 30 }}>
      <img src="/icons/crown.png" alt="" style={{ width: 28, opacity: .8 }} />
      <p class="note" style={{ margin: '8px 0 0' }}>Proof · by Millionaire Habits OS<br />The AI mentor gives general guidance, not financial, legal or medical advice.</p>
    </div>

    <Sheet open={themeOpen} onClose={() => setThemeOpen(false)} title="Profile theme">
      <div class="grid2">{THEMES.map(t => <button class={'mcard' + (s.theme === t.id ? ' on' : '')} onClick={() => { update(d => { d.theme = t.id; }); saveMe({ theme: t.id }).catch(() => {}); setThemeOpen(false); }}>
        <span style={{ display: 'block', height: 56, borderRadius: 10, background: t.bg }} /><b>{t.name}</b></button>)}</div>
    </Sheet>
    <Sheet open={winOpen} onClose={() => setWinOpen(false)} title="Add a win">
      <input class="input" autoFocus maxLength={120} value={win} onInput={e => setWin(e.currentTarget.value)} placeholder="e.g. First sale" />
      <button class="btn primary block" style={{ marginTop: 14 }} disabled={!win.trim()} onClick={() => { addWin(win.trim()); setWin(''); setWinOpen(false); toast('Added to your showcase.'); }}>Add</button>
    </Sheet>
  </div>;
}

export function Plans() {
  const ses = useSession();
  const [plan, setPlan] = useState('year'), [busy, setBusy] = useState(false);
  const go = async () => {
    if (!ses) { location.hash = '#/you'; toast('Create a free account first.'); return; }
    setBusy(true);
    try { const r = await checkout(plan); if (r.url) location.href = r.url; } catch (e) { toast(errText(e)); } finally { setBusy(false); }
  };
  const P = { year: ['$39.99', 'per year', '$3.33 a month, two months free'], month: ['$4.99', 'per month', 'Cancel any time'] };
  const rows = [['Scoreboard: day, month, year', 1, 1, 1], ['Daily plan and streaks', 1, 1, 1], ['Works offline', 1, 1, 1], ['AI mentor chat', 0, '8/day', '150/day'], ['Leagues, friends, groups', 0, 1, 1], ['Voice calls with your mentor', 0, 0, 1], ['Learn from mode', 0, 0, 1], ['Profile themes', 0, 0, 1], ['Sync and backup', 0, 0, 1]];
  return <div class="page">
    <Top back="you" title="Proof Pro" sub="Talk to your mentor out loud, learn from the people you look up to, and make your profile yours." />
    <div class="seg" role="radiogroup" aria-label="Billing">
      {[['year', 'Yearly'], ['month', 'Monthly']].map(([k, l]) => <button role="radio" aria-checked={plan === k} class={plan === k ? 'on' : ''} onClick={() => setPlan(k)}>{l}</button>)}
    </div>
    <div class="card" style={{ marginTop: 12 }}>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}><span class="big-num">{P[plan][0]}</span><span class="muted">{P[plan][1]}</span></div>
      <p class="accent" style={{ margin: '8px 0 0', fontSize: 14 }}>{P[plan][2]}</p>
      <button class="btn primary block" style={{ marginTop: 18 }} disabled={busy} onClick={go}>{busy ? 'One moment…' : 'Start Pro'}</button>
    </div>
    <Section title="Compare">
      <div class="card flush">
        <div class="li" style={{ minHeight: 44 }}><span class="tx" /><span style={{ display: 'flex', gap: 4 }}>{['Offline', 'Free', 'Pro'].map(h => <span class="faint" style={{ width: 54, textAlign: 'center', fontSize: 12, fontWeight: 600 }}>{h}</span>)}</span></div>
        {rows.map(([t, ...v]) => <div class="li" style={{ minHeight: 48 }}><span class="tx"><b style={{ fontSize: 15, fontWeight: 500 }}>{t}</b></span>
          <span style={{ display: 'flex', gap: 4 }}>{v.map((x, i) => <span style={{ width: 54, display: 'grid', placeItems: 'center', fontSize: 12, fontWeight: 600, color: x ? (i === 2 ? '#5B96FF' : '#C9D1DE') : '#3A4459' }}>{x === 1 ? <Icon n="check" size={18} sw={2.4} /> : x || '–'}</span>)}</span></div>)}
      </div>
      <p class="note">Free just needs an account. Pro renews until you cancel; your record stays yours if you stop. Learn from mode teaches public figures’ publicly known approach. It never impersonates them and isn’t endorsed by them.</p>
    </Section>
  </div>;
}
