// Community: the public side of Proof. Feed (wins people actually logged), Leagues (this week's race),
// People (find someone, friend requests, your friends, people at your level).
import { useEffect, useState } from 'preact/hooks';
import { useStore, LEAGUES, addWin, streaks, dayScore } from '../store.js';
import { useSession, feed, postWin, respect, reportPost, deletePost, friends, addFriend, removeFriend, searchUsers, league, pulse } from '../api.js';
import { AppBar, Section, Icon, Avatar, Seg, Empty, Star, toast } from '../ui.jsx';
import { LeagueTag, LeagueBadge } from '../leagues.jsx';
import { useRemember, useLoad, useDraft, optimistic, SkelPosts, SkelList, ErrorState, ago } from '../kit.jsx';
import { useLive, newActivity } from '../live.js';
import { haptic, burst } from '../fx.jsx';
import { AuthForm } from './Auth.jsx';
import League from './League.jsx';

const Who = ({ p, me }) => <a class="who" href={'#/u?id=' + p.uid}>
  <Avatar name={p.name} pic={p.avatar} size={36} me={me} />
  <span><b>{p.name}</b> <LeagueTag l={p.league} />{!!p.pro && <span class="badge pro" style={{ marginLeft: 4 }}>Pro</span>}<br /><span class="faint" style={{ fontSize: 12 }}>{p.streak}-day streak · {ago(p.ts)}</span></span>
</a>;

function LiveStrip() {
  const [p, setP] = useState(null);
  useEffect(() => { let on = true; pulse().then(r => on && setP(r)).catch(() => {}); return () => { on = false; }; }, []);
  if (!p) return null;
  return <div class="live-strip" aria-label="Live in the community">
    <span class="ls-live"><i />Live</span>
    <span><b>{p.active.toLocaleString()}</b> active today</span>
    <span><b>{p.challenge.toLocaleString()}</b> did today’s challenge</span>
    <span><b>{p.wins.toLocaleString()}</b> wins shared</span>
  </div>;
}

function Feed({ ses }) {
  const s = useStore();
  const [scope, setScope] = useRemember('feed.scope', 'world');
  const { data, error, loading, reload, setData } = useLoad('feed:' + scope, () => feed(scope).then(r => r.posts), [scope]);
  const [text, setText, clearText] = useDraft('post'), [open, setOpen] = useState(!!text), [busy, setBusy] = useState(false);
  const st = streaks(s), sc = dayScore(s);
  const ideas = [st.current >= 3 && `${st.current}-day streak and counting.`, sc >= 100 && 'Finished every daily action today.', s.profile.goal && `Working on: ${s.profile.goal}. Day ${Math.max(1, Math.ceil((Date.now() - s.createdAt) / 864e5))}.`].filter(Boolean);

  // optimistic: the post appears at once, marked "sending", and is removed again if the server refuses it
  const share = async e => {
    e && e.preventDefault(); const t = text.trim(); if (!t || busy) return; setBusy(true);
    const tmp = { id: 'tmp' + Date.now(), uid: ses.user.id, name: ses.user.name, league: ses.user.league, streak: st.current, pro: ses.user.pro, text: t, ts: Date.now(), respects: 0, mine: 0, pending: true };
    try {
      await optimistic(() => { setData(ps => [tmp, ...(ps || [])]); clearText(); setOpen(false); },
        () => postWin(t), () => { setData(ps => (ps || []).filter(x => x.id !== tmp.id)); setText(t); setOpen(true); });
      addWin(t, true); toast('Shared.'); reload();
    } catch {} finally { setBusy(false); }
  };
  const give = async (e, p) => {
    if (p.pending) return; const on = !p.mine; haptic(10); if (on) burst(e.currentTarget, 10);
    const flip = v => setData(ps => ps.map(x => x.id === p.id ? { ...x, mine: v ? 1 : 0, respects: x.respects + (v ? 1 : -1) } : x));
    try { await optimistic(() => flip(on), () => respect(p.id), () => flip(!on)); } catch {}
  };
  const del = async p => { if (!confirm('Delete this post?')) return; const keep = data; try { await optimistic(() => setData(ps => ps.filter(x => x.id !== p.id)), () => deletePost(p.id), () => setData(keep)); toast('Deleted.'); } catch {} };
  const rep = async p => { if (!confirm('Report this post to the moderators?')) return; try { await reportPost(p.id); toast('Reported. Thanks for keeping Proof safe.'); } catch {} };
  const posts = (data || []).filter(p => !s.blocked.includes(p.uid));
  return <>
    <LiveStrip />
    {!open ? <button class="card share-line" onClick={() => setOpen(true)}><span class="faint">{text ? 'Finish your draft…' : 'Share a win…'}</span><Icon n="send" size={18} /></button>
      : <form class="card" onSubmit={share}>
        <textarea class="input" autoFocus style={{ height: 84, padding: 14, resize: 'none', lineHeight: 1.45 }} maxLength={280} value={text} onInput={e => setText(e.currentTarget.value)} placeholder="What did you actually get done?" aria-label="Your win" />
        {ideas.length > 0 && !text && <div style={{ marginTop: 12 }}>{ideas.map(i => <button type="button" class="opt" onClick={() => setText(i)}>{i}</button>)}</div>}
        <div class="composer-foot"><span class="faint">{text.length}/280 · drafts are saved</span>
          <span style={{ display: 'flex', gap: 8 }}><button type="button" class="btn ghost sm" onClick={() => setOpen(false)}>Later</button><button class="btn primary sm" disabled={!text.trim() || busy}>Share</button></span></div>
      </form>}
    <div class="chips" style={{ margin: '22px 0 12px' }}>{[['world', 'Everyone'], ['friends', 'Friends']].map(([k, l]) => <button class={'chip' + (scope === k ? ' on' : '')} aria-pressed={scope === k} onClick={() => setScope(k)}>{l}</button>)}</div>
    {error && !data ? <ErrorState error={error} onRetry={reload} />
      : loading && !data ? <SkelPosts />
      : posts.length === 0 ? <div class="card"><Empty icon="trophy" title="Nothing here yet" text={scope === 'friends' ? 'Add friends in People to see their wins here.' : 'Be the first to share a win.'} /></div>
      : <div class="card flush">{posts.map(p => <article class={'post' + (p.pending ? ' pending' : '')}>
        <Who p={p} me={p.uid === ses.user.id} />
        <div class="win-box">{p.text}</div>
        <div class="post-acts">
          <button class={'respect' + (p.mine ? ' on' : '')} aria-pressed={!!p.mine} onClick={e => give(e, p)} disabled={p.pending}><Star size={13} fill={p.mine ? '#fff' : '#8DB5FF'} glow={false} />{p.pending ? 'Sending…' : `Respect${p.respects ? ' · ' + p.respects : ''}`}</button>
          {!p.pending && (p.uid === ses.user.id ? <button class="plain" onClick={() => del(p)}>Delete</button> : <button class="plain" onClick={() => rep(p)}><Icon n="flag" size={13} />Report</button>)}
        </div>
      </article>)}</div>}
  </>;
}

function People({ ses }) {
  const { data, error, loading, reload, setData } = useLoad('friends', () => friends());
  const lg = useLoad('league', () => league());
  const [q, setQ] = useState(''), [res, setRes] = useState(null);
  useEffect(() => { const v = q.trim(); if (v.length < 2) { setRes(null); return; } const t = setTimeout(() => searchUsers(v).then(r => setRes(r.users)).catch(() => setRes([])), 280); return () => clearTimeout(t); }, [q]);
  const accept = async u => { const keep = data; try { await optimistic(() => setData(d => ({ ...d, incoming: d.incoming.filter(x => x.id !== u.id), friends: [u, ...d.friends] })), () => addFriend({ id: u.id }), () => setData(keep)); toast(`You and ${u.name} are now friends.`); } catch {} };
  const decline = async u => { const keep = data; try { await optimistic(() => setData(d => ({ ...d, incoming: d.incoming.filter(x => x.id !== u.id) })), () => removeFriend(u.id), () => setData(keep)); } catch {} };
  const add = async u => { try { await optimistic(() => setRes(r => r && r.map(x => x.id === u.id ? { ...x, sent: true } : x)), () => addFriend({ id: u.id }), () => setRes(r => r && r.map(x => x.id === u.id ? { ...x, sent: false } : x))); toast('Friend request sent.'); reload(); } catch {} };
  const known = new Set(data ? [...data.friends, ...data.incoming, ...data.outgoing].map(u => u.id) : []);
  const suggest = lg.data ? lg.data.rows.filter(r => r.id !== lg.data.me && !known.has(r.id)).slice(0, 5) : [];
  const Person = ({ u, right, sub }) => <div class="li"><a class="li-main" href={'#/u?id=' + u.id}><Avatar name={u.name} pic={u.avatar} size={38} /><span class="tx"><b>{u.name}</b><small>{sub || <><LeagueTag l={u.league} size={13} /> · {u.streak}-day streak{u.goal ? ' · ' + u.goal : ''}</>}</small></span></a>{right}</div>;
  return <>
    <label class="search"><Icon n="search" size={18} /><input class="input" type="search" autocapitalize="off" autocomplete="off" spellcheck={false} maxLength={20} value={q} onInput={e => setQ(e.currentTarget.value)} placeholder="Find people by username" aria-label="Find people by username" /></label>
    {res && <Section title="Results">{res.length === 0 ? <div class="card"><p class="body">No one with a username starting “{q.trim()}”.</p></div>
      : <div class="card flush">{res.map(u => <Person u={u} right={known.has(u.id) ? <span class="faint" style={{ fontSize: 13 }}>Added</span> : <button class="btn sm primary" disabled={u.sent} onClick={() => add(u)}>{u.sent ? 'Sent' : 'Add'}</button>} />)}</div>}</Section>}
    {error && !data ? <div style={{ marginTop: 16 }}><ErrorState error={error} onRetry={reload} /></div> : loading && !data ? <div style={{ marginTop: 16 }}><SkelList n={4} /></div> : <>
      {data.incoming.length > 0 && <Section title={`Friend requests · ${data.incoming.length}`}><div class="card flush">{data.incoming.map(u => <Person u={u} right={<span style={{ display: 'flex', gap: 6 }}>
        <button class="btn primary sm" onClick={() => accept(u)}>Accept</button><button class="btn secondary sm" aria-label={`Decline ${u.name}`} onClick={() => decline(u)}><Icon n="x" size={16} /></button></span>} />)}</div></Section>}
      <Section title={`Friends${data.friends.length ? ' · ' + data.friends.length : ''}`}>
        {data.friends.length === 0 ? <div class="card"><Empty icon="users" title="No friends yet" text="Search above, or add people from your league below." /></div>
          : <div class="card flush">{data.friends.map(u => <Person u={u} right={<span class="chev"><Icon n="chevR" size={18} /></span>} />)}</div>}
        {data.outgoing.length > 0 && <p class="note">Waiting for: {data.outgoing.map(u => u.name).join(', ')}</p>}
      </Section>
      {suggest.length > 0 && <Section title="In your league this week"><div class="card flush">{suggest.map(r => <Person u={r} sub={`${r.stars} points · ${r.streak}-day streak`} right={<span class="chev"><Icon n="chevR" size={18} /></span>} />)}</div></Section>}
    </>}
  </>;
}

const TABS = [['feed', 'Feed'], ['leagues', 'Leagues'], ['people', 'People']];
export default function Community() {
  const s = useStore(), ses = useSession(), live = useLive();
  const q = new URLSearchParams(location.hash.split('?')[1] || '').get('t');
  const [tab, setTab] = useRemember('community', 'feed');
  useEffect(() => { if (q && TABS.some(t => t[0] === q)) { setTab(q); history.replaceState(null, '', '#/community'); } }, [q]);
  return <div class="page">
    <AppBar title="Community" signedIn={!!ses} bell={newActivity(live)} name={ses ? ses.user.name : s.profile.name} />
    {!ses ? <>
      <div class="card flush">{[['trophy', 'Feed', 'Wins people actually logged, from everywhere'], ['league', 'Leagues', 'A weekly race with 30 people at your level'], ['users', 'People', 'Find friends and people chasing the same things']].map(([i, t, d]) =>
        <div class="li"><span class="ic"><Icon n={i} /></span><span class="tx"><b>{t}</b><small>{d}</small></span></div>)}</div>
      <Section title="Create a free account to join"><AuthForm /></Section>
    </> : <>
      <Seg value={tab} onChange={setTab} label="Community" options={TABS} />
      <div class="seg-body" key={tab}>{tab === 'feed' ? <Feed ses={ses} /> : tab === 'leagues' ? <League embedded /> : <People ses={ses} />}</div>
    </>}
  </div>;
}
