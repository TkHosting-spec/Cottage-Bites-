import { useEffect, useState } from 'preact/hooks';
import { useStore, weekPoints, LEAGUES } from '../store.js';
import { useSession, league, leaders, pushScore, errText } from '../api.js';
import { Top, Section, Row, Icon, Star } from '../ui.jsx';
import { LeagueBadge, LEAGUE_STYLE, leagueVars, leagueStyle } from '../leagues.jsx';
import { SkelList, SkelCard, ErrorState } from '../kit.jsx';
import { AccountForm } from './Me.jsx';

function ends(t) { const s = Math.max(0, t - Date.now()); const d = Math.floor(s / 864e5), h = Math.floor(s / 36e5) % 24; return d ? `${d}d ${h}h` : `${h}h ${Math.floor(s / 6e4) % 60}m`; }

export default function League({ embedded }) {
  const s = useStore(), ses = useSession();
  const [data, setData] = useState(null), [top, setTop] = useState(null), [err, setErr] = useState(null);
  const load = async () => { try { setData(await league()); setTop(await leaders()); setErr(null); } catch (e) { setErr(e); } };
  useEffect(() => { if (!ses) return; pushScore(true); const t = setTimeout(load, 600); return () => clearTimeout(t); }, [ses && ses.token]);

  if (!ses) return <div class={embedded ? '' : 'page'}>
    {!embedded && <Top back="community" title="Leagues" sub="A weekly ranking with people at your level, worldwide." />}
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
  if (err && !data) return <div class={embedded ? '' : 'page'}><ErrorState error={err} onRetry={load} /></div>;
  if (!data) return <div class={embedded ? '' : 'page'}><SkelCard /><div style={{ height: 14 }} /><SkelList n={6} label="Loading your league" /></div>;
  return <div class={embedded ? '' : 'page'}>
    {!embedded && <Top back="community" title={`${LEAGUES[myLeague]} League`} />}
    <p class="note" style={{ margin: '0 4px 12px' }}>Week ends in {ends(data.endsAt)}. Top {promote} move up on Monday.</p>
    <div class="card lg-hero" style={leagueVars(myLeague)}>
      <span class="lg-aura" aria-hidden="true" />
      <LeagueBadge l={myLeague} size={76} />
      <div style={{ minWidth: 0 }}>
        <div class="kicker">Your league</div>
        <div class="lg-name">{LEAGUES[myLeague]}</div>
        <div class="lg-sub">{myIdx < 0 ? 'Log today’s plan to join the board.' : myIdx < promote ? `#${myIdx + 1} · in the promotion zone` : `#${myIdx + 1} · ${gap} points to the promotion zone`}</div>
      </div>
    </div>
    <div class="lg-ladder" role="list" aria-label="League ladder">{LEAGUE_STYLE.map((L, i) =>
      <span role="listitem" class={'lg-step' + (i === myLeague ? ' now' : i < myLeague ? ' past' : ' next')} style={leagueVars(i)} title={`${L.name}: ${L.note}`}>
        <LeagueBadge l={i} size={i === myLeague ? 34 : 26} /><small>{L.name}</small></span>)}</div>
    {ses.lastMove ? <p class="note">{ses.lastMove === 1 ? 'You moved up last week.' : 'You dropped last week. Win it back.'}</p> : null}

    <Section title="This week" action={<span class="faint" style={{ fontSize: 13 }}>{rows.length} of 30</span>}>
      <div class="card flush">
        {rows.map((r, i) => <>
          {i === promote && rows.length > promote && <div class="zone up">↑ Promotion zone above</div>}
          {!!data.demote && rows.length >= 10 && i === rows.length - data.demote && <div class="zone">↓ Demotion zone</div>}
          <Row cls={r.id === data.me ? 'me' : ''} href={'#/u?id=' + r.id} chev={false}
            lead={<span class={'ic num rank' + (i < 3 ? ' r' + (i + 1) : i < promote ? ' up' : '')}>{i + 1}</span>}
            title={<>{r.name}{r.id === data.me && <span class="faint" style={{ fontWeight: 500 }}> (you)</span>}{!!r.pro && <span class="badge pro" style={{ marginLeft: 8 }}>Pro</span>}</>}
            sub={`${r.streak}-day streak · ${r.integrity}% avg score`}
            value={<span style={{ display: 'inline-flex', gap: 5, alignItems: 'center' }}><Star size={11} />{r.stars}</span>} />
        </>)}
      </div>
    </Section>

    {top && <Section title="Leagues above you">
      <div class="card flush">
        {above.length === 0 ? <Row disabled chev={false} icon="league" title="You’re in the top league" sub="Hold your place." />
          : above.map(l => <Row href={l.top[0] ? '#/u?id=' + l.top[0].id : undefined} chev={!!l.top[0]} lead={<span class="ic lg-lead"><LeagueBadge l={l.league} size={30} /></span>} title={<span style={{ color: leagueStyle(l.league).ink }}>{l.name}</span>}
            sub={l.top.length ? `Top: ${l.top.slice(0, 3).map(p => `${p.name} (${p.stars})`).join(', ')}` : 'Nobody here yet. Be first.'} value={`${l.members}`} />)}
      </div>
      <p class="note">Read their lounges in Messages → Groups. Tap anyone to see their profile.</p>
    </Section>}
  </div>;
}
