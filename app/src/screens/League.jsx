import { useEffect, useState } from 'preact/hooks';
import { useStore, weekPoints, LEAGUES } from '../store.js';
import { useSession, league, leaders, pushScore, errText } from '../api.js';
import { Top, Section, Row, Icon, Star } from '../ui.jsx';
import { AccountForm } from './Me.jsx';
import { ProfileSheet } from './Chat.jsx';

function ends(t) { const s = Math.max(0, t - Date.now()); const d = Math.floor(s / 864e5), h = Math.floor(s / 36e5) % 24; return d ? `${d}d ${h}h` : `${h}h ${Math.floor(s / 6e4) % 60}m`; }

export default function League() {
  const s = useStore(), ses = useSession();
  const [data, setData] = useState(null), [top, setTop] = useState(null), [err, setErr] = useState(''), [who, setWho] = useState(null);
  const load = async () => { try { setData(await league()); setTop(await leaders()); setErr(''); } catch (e) { setErr(errText(e)); } };
  useEffect(() => { if (!ses) return; pushScore(true); const t = setTimeout(load, 600); return () => clearTimeout(t); }, [ses && ses.token]);

  if (!ses) return <div class="page">
    <Top title="Leagues" sub="A weekly ranking with people at your level, worldwide." />
    <div class="card">
      <p class="body">Each week you’re grouped with 30 people. Your daily proof scores add up to your points. On Monday the top 7 move up a league and the bottom 5 drop.</p>
      <div style={{ display: 'flex', gap: 6, marginTop: 16, flexWrap: 'wrap' }}>{LEAGUES.map((l, i) => <span class="badge" style={{ opacity: .45 + i * .09 }}>{l}</span>)}</div>
    </div>
    <Section title="Join this week">
      <p class="note" style={{ margin: '0 4px 12px' }}>You have {weekPoints(s)} points this week. Create a free account to put them on the board.</p>
      <AccountForm />
    </Section>
  </div>;

  const rows = data ? data.rows : [], myLeague = data ? data.league : ses.user.league;
  const myIdx = data ? rows.findIndex(r => r.id === data.me) : -1, promote = data ? data.promote : 7;
  const gap = myIdx >= promote && rows[promote - 1] ? rows[promote - 1].stars - rows[myIdx].stars + 1 : 0;
  const above = top ? top.leagues.filter(l => l.league > myLeague) : [];
  return <div class="page">
    <Top title={`${LEAGUES[myLeague]} League`} sub={data ? `Week ends in ${ends(data.endsAt)}. Top ${promote} move up.` : 'Loading this week…'} />
    {err && <div class="card alert"><p class="body">{err}</p></div>}
    <div class="card hero">
      <div class="avatar" style={{ color: '#8DB5FF' }}><Icon n="league" size={28} /></div>
      <div style={{ minWidth: 0 }}>
        <div style={{ fontSize: 20, fontWeight: 700, letterSpacing: '-.02em' }}>{LEAGUES[myLeague]} league</div>
        <div class="muted" style={{ fontSize: 14, marginTop: 4 }}>{myIdx < 0 ? 'Log today’s plan to join the board.' : myIdx < promote ? `#${myIdx + 1} · in the promotion zone` : `#${myIdx + 1} · ${gap} points to the promotion zone`}</div>
      </div>
    </div>
    {ses.lastMove ? <p class="note">{ses.lastMove === 1 ? 'You moved up last week.' : 'You dropped last week. Win it back.'}</p> : null}

    <Section title="This week" action={<span class="faint" style={{ fontSize: 13 }}>{rows.length} of 30</span>}>
      <div class="card flush">
        {rows.map((r, i) => <>
          {i === promote && rows.length > promote && <div class="zone up">↑ Promotion zone above</div>}
          {!!data.demote && rows.length >= 10 && i === rows.length - data.demote && <div class="zone">↓ Demotion zone</div>}
          <Row cls={r.id === data.me ? 'me' : ''} onClick={() => setWho(r.id)} chev={false}
            lead={<span class="ic num" style={{ color: i < promote ? '#8DB5FF' : undefined }}>{i + 1}</span>}
            title={<>{r.name}{r.id === data.me && <span class="faint" style={{ fontWeight: 500 }}> (you)</span>}{!!r.pro && <span class="badge pro" style={{ marginLeft: 8 }}>Pro</span>}</>}
            sub={`${r.streak}-day streak · ${r.integrity}% avg score`}
            value={<span style={{ display: 'inline-flex', gap: 5, alignItems: 'center' }}><Star size={11} />{r.stars}</span>} />
        </>)}
      </div>
    </Section>

    {top && <Section title="Leagues above you">
      <div class="card flush">
        {above.length === 0 ? <Row disabled chev={false} icon="league" title="You’re in the top league" sub="Hold your place." />
          : above.map(l => <Row onClick={() => l.top[0] && setWho(l.top[0].id)} chev={!!l.top[0]} icon="league" iconClass="mute" title={l.name}
            sub={l.top.length ? `Top: ${l.top.slice(0, 3).map(p => `${p.name} (${p.stars})`).join(', ')}` : 'Nobody here yet. Be first.'} value={`${l.members}`} />)}
      </div>
      <p class="note">Read their lounges in Social → Groups. Tap anyone to add them as a friend.</p>
    </Section>}
    <ProfileSheet id={who} onClose={() => setWho(null)} />
  </div>;
}
