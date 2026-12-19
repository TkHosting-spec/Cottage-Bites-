import { useEffect, useState } from 'preact/hooks';
import { useStore, weekPoints, LEAGUES } from '../store.js';
import { useSession, league, leaders, pushScore, errText } from '../api.js';
import { Top, Section, Row, Icon, Star, Avatar } from '../ui.jsx';
import { Count } from '../fx.jsx';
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
  const myIdx = data ? rows.findIndex(r => r.id === data.me) : -1, promote = data ? data.promote : 7, demote = data ? data.demote : 0;
  const gap = myIdx >= promote && promote && rows[promote - 1] ? rows[promote - 1].stars - rows[myIdx].stars + 1 : 0;
  const above = top ? top.leagues.filter(l => l.league > myLeague) : [];
  if (err && !data) return <div class={embedded ? '' : 'page'}><ErrorState error={err} onRetry={load} /></div>;
  if (!data) return <div class={embedded ? '' : 'page'}><SkelCard /><div style={{ height: 14 }} /><SkelList n={6} label="Loading your league" /></div>;
  const L = leagueStyle(myLeague), next = myLeague < 6 ? leagueStyle(myLeague + 1) : null, prev = myLeague > 0 ? leagueStyle(myLeague - 1) : null;
  const inDrop = demote && rows.length >= 10 && myIdx >= rows.length - demote;
  const status = myIdx < 0 ? ['Finish a lesson to join the board', ''] : !promote ? ['Top league. Hold your place.', 'up']
    : myIdx < promote ? ['In the promotion zone', 'up'] : inDrop ? ['In the demotion zone', 'down'] : [`${gap} ${gap === 1 ? 'point' : 'points'} to the promotion zone`, ''];
  const lead = rows[0] ? Math.max(1, rows[0].stars) : 1, me = myIdx >= 0 ? rows[myIdx] : null;
  const pod = rows.length >= 3 ? [rows[1], rows[0], rows[2]] : null, rest = pod ? rows.slice(3) : rows, off = pod ? 3 : 0;
  return <div class={(embedded ? '' : 'page ') + 'lgx'}>
    {!embedded && <Top back="community" title="Leagues" />}
    <section class="card lgx-hero" style={leagueVars(myLeague)}>
      <span class="lgx-rays" aria-hidden="true" /><span class="lg-aura" aria-hidden="true" />
      <span class="lgx-emb"><LeagueBadge l={myLeague} size={92} /></span>
      <span class="kicker lgx-k">Your league · ends in <Countdown t={data.endsAt} /></span>
      <h2 class="lgx-name">{L.name}</h2>
      <div class="lgx-rank">{myIdx >= 0 ? <><b>#<Count v={myIdx + 1} /></b><small>of {rows.length}</small></> : <small>Not on the board yet</small>}
        {me && <span class="lgx-pts"><Star size={12} /><Count v={me.stars} /> pts</span>}</div>
      <span class={'lgx-status ' + status[1]}>{status[1] === 'up' ? <Icon n="chevR" size={13} sw={2.4} /> : null}{status[0]}</span>
      {me && promote > 0 && <div class="lgx-race" aria-hidden="true">
        <i class="lgx-track"><em style={{ width: Math.min(100, me.stars / lead * 100) + '%' }} /></i>
        {rows[promote - 1] && <i class="lgx-line" style={{ left: Math.min(100, rows[promote - 1].stars / lead * 100) + '%' }}><span>Promotion</span></i>}
      </div>}
    </section>

    <div class="lgx-path" role="list" aria-label="League ladder">{LEAGUE_STYLE.map((x, i) =>
      <span role="listitem" class={'lgx-step' + (i === myLeague ? ' now' : i < myLeague ? ' past' : ' next')} style={{ ...leagueVars(i), animationDelay: i * .05 + 's' }} title={`${x.name}: ${x.note}`}>
        <LeagueBadge l={i} size={i === myLeague ? 36 : 26} /><small>{i === myLeague ? 'You' : Math.abs(i - myLeague) === 1 ? x.name : '\u00a0'}</small></span>)}</div>
    {ses.lastMove ? <p class="note" style={{ textAlign: 'center' }}>{ses.lastMove === 1 ? `You moved up to ${L.name} last week.` : 'You dropped last week. Win it back.'}</p> : null}

    {pod && <div class="podium" aria-label="Top three">{pod.map((r, k) => { const place = [2, 1, 3][k];
      return <a class={'pd p' + place + (r.id === data.me ? ' me' : '')} href={'#/u?id=' + r.id} style={{ animationDelay: [.12, 0, .2][k] + 's' }}>
        {place === 1 && <span class="pd-crown" aria-hidden="true"><img src="/icons/crown.png" alt="" /></span>}
        <span class="pd-av"><Avatar name={r.name} pic={r.avatar} size={place === 1 ? 58 : 46} /><i>{place}</i></span>
        <b>{r.name}{r.id === data.me ? ' (you)' : ''}</b><small><Star size={10} />{r.stars}</small>
        <span class="pd-base" /></a>; })}</div>}

    {(rest.length > 0 || rows.length === 0) && <Section title="This week" action={<span class="faint" style={{ fontSize: 13 }}>{rows.length} {rows.length === 1 ? 'person' : 'people'}</span>}>
      <div class="card flush lgx-list" style={leagueVars(myLeague + (next ? 1 : 0))}>
        {rows.length === 0 && <Row disabled chev={false} icon="league" title="Nobody on the board yet" sub="Finish a lesson to be first." />}
        {rest.map((r, j) => { const i = j + off;
          return <>
            {promote > 0 && i === off && i < promote && <div class="zone up lgx-z">↑ Promotion zone · top {promote} move up to {next.name}</div>}
            {promote > 0 && i === promote && rows.length > promote && <div class="zone lgx-z mid">Safe zone</div>}
            {!!demote && rows.length >= 10 && i === rows.length - demote && <div class="zone lgx-z down">↓ Demotion zone · drop to {prev.name}</div>}
            <a class={'lgx-row' + (r.id === data.me ? ' me' : '') + (i < promote ? ' pz' : '') + (demote && rows.length >= 10 && i >= rows.length - demote ? ' dz' : '')} href={'#/u?id=' + r.id} style={{ animationDelay: Math.min(j, 12) * .03 + 's' }}>
              <span class="lr-n">{i + 1}</span>
              <Avatar name={r.name} pic={r.avatar} size={36} />
              <span class="tx"><b>{r.name}{r.id === data.me && <span class="faint"> (you)</span>}{!!r.pro && <span class="badge pro" style={{ marginLeft: 6 }}>Pro</span>}</b>
                <small>{r.streak}-day streak</small><i class="lr-bar"><em style={{ width: Math.max(3, r.stars / lead * 100) + '%' }} /></i></span>
              <span class="lr-pts"><Star size={11} />{r.stars}</span>
            </a>
          </>; })}
      </div>
    </Section>}

    {next && <section class="card lgx-next" style={leagueVars(myLeague + 1)}>
      <LeagueBadge l={myLeague + 1} size={48} />
      <span class="tx"><small>Reach {next.name}</small><b>{next.note}</b><em>Unlocks the {next.name} lounge and the {next.name} emblem on your profile.</em></span>
    </section>}

    {top && <Section title="Leagues above you">
      <div class="card flush">
        {above.length === 0 ? <Row disabled chev={false} icon="league" title="You’re in the top league" sub="Hold your place." />
          : above.map(l => <Row href={l.top[0] ? '#/u?id=' + l.top[0].id : undefined} chev={!!l.top[0]} lead={<span class="ic lg-lead"><LeagueBadge l={l.league} size={30} /></span>} title={<span style={{ color: leagueStyle(l.league).ink }}>{l.name}</span>}
            sub={l.top.length ? `Top: ${l.top.slice(0, 3).map(p => `${p.name} (${p.stars})`).join(', ')}` : 'Nobody here yet. Be first.'} value={`${l.members}`} />)}
      </div>
    </Section>}
    <p class="note" style={{ margin: '14px 4px 0' }}>Points come from your lessons and daily scores this week. On Monday the top {promote || 7} move up and the bottom {demote || 5} drop. Read the lounges above you in Messages → Groups.</p>
  </div>;
}

function Countdown({ t }) {
  const [, tick] = useState(0);
  useEffect(() => { const i = setInterval(() => tick(x => x + 1), 30000); return () => clearInterval(i); }, []);
  return <b class="lgx-cd">{ends(t)}</b>;
}
