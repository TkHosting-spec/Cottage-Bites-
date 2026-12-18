import { useEffect, useState } from 'preact/hooks';
import { useStore, weekStars, LEAGUES } from '../store.js';
import { useSession, league, leaders, pushScore, errText } from '../api.js';
import { Head, H1, Sub, Sec, Star } from '../ui.jsx';
import { AccountForm } from './Me.jsx';
import { ProfileSheet } from './Chat.jsx';

function ends(t) { const s = Math.max(0, t - Date.now()); const d = Math.floor(s / 864e5), h = Math.floor(s / 36e5) % 24; return d ? `${d}d ${h}h` : `${h}h ${Math.floor(s / 6e4) % 60}m`; }

export default function League() {
  const s = useStore(), ses = useSession();
  const [data, setData] = useState(null), [top, setTop] = useState(null), [err, setErr] = useState(''), [who, setWho] = useState(null);
  useEffect(() => { if (!ses) return; pushScore(true); const t = setTimeout(load, 600); return () => clearTimeout(t); }, [ses && ses.token]);
  const load = async () => { try { setData(await league()); setTop(await leaders()); setErr(''); } catch (e) { setErr(errText(e)); } };

  if (!ses) return <div class="page">
    <Head right={<span>League</span>} />
    <H1>Weekly leagues. <span class="b">Climb with stars.</span></H1>
    <Sub>Every kept promise, payment, survived urge and closed day earns stars. Each week you’re grouped with 30 people at your level. The top 7 move up. The bottom 5 drop.</Sub>
    <div style={{ display: 'flex', gap: 6, marginTop: 22, flexWrap: 'wrap' }}>{LEAGUES.map((l, i) => <span class="badge" style={{ opacity: .4 + i * .1 }}>{l}</span>)}</div>
    <p class="sub" style={{ color: '#C9D1DE' }}>You have <b>{weekStars(s)}</b> stars this week. Go online to put them on the board.</p>
    <AccountForm />
  </div>;

  const rows = data ? data.rows : [];
  const myLeague = data ? data.league : ses.user.league;
  return <div class="page">
    <Head right={<span>{data ? `Ends in ${ends(data.endsAt)}` : 'League'}</span>} />
    <H1>{LEAGUES[myLeague]} <span class="b">league.</span></H1>
    <Sub>{ses.lastMove === 1 ? 'You moved up last week. ' : ses.lastMove === -1 ? 'You dropped last week. Win it back. ' : ''}Top {data && data.promote ? data.promote : 7} move up on Monday{data && data.demote ? `, bottom ${data.demote} drop` : ''}.</Sub>
    {err && <p class="sub" role="alert" style={{ color: '#8DB5FF' }}>{err}</p>}
    <Sec n="01" right={`${rows.length} of 30`}>This week</Sec>
    {rows.map((r, i) => {
      const me = r.id === data.me, n = rows.length;
      const zone = data.promote && i === data.promote - 1 ? 'up' : data.demote && n >= 10 && i === n - data.demote - 1 ? 'down' : null;
      return <>
        <button class={'row' + (me ? ' on' : '')} onClick={() => setWho(r.id)} style={me ? { background: 'linear-gradient(90deg, rgba(57,125,255,.12), transparent)' } : null}>
          <span class="time" style={{ color: i < (data.promote || 0) ? '#5B96FF' : undefined }}>{String(i + 1).padStart(2, '0')}</span>
          <span class="tt">{r.name}{r.pro ? <span class="badge pro" style={{ marginLeft: 8 }}>Pro</span> : null}<small>{r.streak}-day streak · {r.integrity}% integrity</small></span>
          <span class="tab" style={{ fontWeight: 600, display: 'flex', gap: 6, alignItems: 'center' }}><Star size={10} />{r.stars}</span>
        </button>
        {zone && <div class="lbl" style={{ fontSize: 9, color: zone === 'up' ? '#5B96FF' : '#5C6780', padding: '8px 0', borderBottom: `1px dashed ${zone === 'up' ? 'rgba(91,150,255,.5)' : 'rgba(92,103,128,.5)'}` }}>{zone === 'up' ? '↑ Promotion zone' : '↓ Demotion zone'}</div>}
      </>;
    })}
    {top && <>
      <Sec n="02" right="Top this week">Above you</Sec>
      {top.leagues.filter(l => l.league > myLeague).map(l => <div style={{ padding: '14px 0', borderBottom: '1px solid var(--hair2)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}><span class="lbl">{l.name}</span><span class="note">{l.members} members</span></div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 10 }}>{l.top.length ? l.top.map(p => <button class="chip" onClick={() => setWho(p.id)}>{p.name} · {p.stars}</button>) : <span class="note">Nobody here yet. Be first.</span>}</div>
      </div>)}
      {top.leagues.filter(l => l.league > myLeague).length === 0 && <p class="sub">You’re in the top league. Hold it.</p>}
    </>}
    <ProfileSheet id={who} onClose={() => setWho(null)} />
  </div>;
}
