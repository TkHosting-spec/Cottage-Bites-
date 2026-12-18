import { useEffect, useState } from 'preact/hooks';
import { useStore, LEAGUES, addWin, streaks, dayScore } from '../store.js';
import { useSession, feed, postWin, respect, reportPost, deletePost, friends, addFriend, removeFriend, dmRoom, errText } from '../api.js';
import { Top, Section, Row, Icon, Avatar, Seg, Empty, toast } from '../ui.jsx';
import { AccountForm } from './Me.jsx';
import { ProfileSheet } from './Chat.jsx';

const ago = t => { const m = Math.floor((Date.now() - t) / 6e4); return m < 1 ? 'now' : m < 60 ? `${m}m ago` : m < 1440 ? `${Math.floor(m / 60)}h ago` : `${Math.floor(m / 1440)}d ago`; };

function Feed({ ses, onWho }) {
  const s = useStore();
  const [scope, setScope] = useState('world'), [posts, setPosts] = useState(null), [text, setText] = useState(''), [busy, setBusy] = useState(false), [open, setOpen] = useState(false);
  const load = () => feed(scope).then(r => setPosts(r.posts)).catch(e => { setPosts([]); toast(errText(e)); });
  useEffect(() => { setPosts(null); load(); }, [scope]);
  const st = streaks(s), sc = dayScore(s);
  const ideas = [st.current >= 3 && `${st.current}-day streak and counting.`, sc >= 100 && 'Finished my whole plan today.', s.profile.goal && `Working on: ${s.profile.goal}. Day ${Math.max(1, Math.ceil((Date.now() - s.createdAt) / 864e5))}.`].filter(Boolean);
  const share = async e => {
    e && e.preventDefault(); const t = text.trim(); if (!t) return; setBusy(true);
    try { await postWin(t); addWin(t, true); setText(''); setOpen(false); toast('Shared.'); load(); } catch (er) { toast(errText(er)); } finally { setBusy(false); }
  };
  return <>
    {/* one quiet line until you tap it; the composer only opens when you want it */}
    {!open ? <button class="card share-line" onClick={() => setOpen(true)}><span class="faint">Share a win…</span><Icon n="send" size={18} /></button>
      : <form class="card" onSubmit={share}>
      <textarea class="input" autoFocus style={{ height: 84, padding: 14, resize: 'none', lineHeight: 1.45 }} maxLength={280} value={text} onInput={e => setText(e.currentTarget.value)} placeholder="What did you actually get done?" aria-label="Your win" />
      {ideas.length > 0 && !text && <div style={{ marginTop: 12 }}>{ideas.map(i => <button type="button" class="opt" onClick={() => setText(i)}>{i}</button>)}</div>}
      <div style={{ display: 'flex', gap: 10, marginTop: 12 }}><button type="button" class="btn sm" onClick={() => { setOpen(false); setText(''); }}>Cancel</button><button class="btn primary sm" disabled={!text.trim() || busy}>Share</button></div>
    </form>}
    <div class="chips" style={{ margin: '28px 0 14px' }}>{[['world', 'Everyone'], ['friends', 'Friends']].map(([k, l]) => <button class={'chip' + (scope === k ? ' on' : '')} onClick={() => setScope(k)}>{l}</button>)}</div>
    <div class="card flush">
      {posts === null && <div class="post faint">Loading…</div>}
      {posts && posts.length === 0 && <Empty icon="trophy" title="Nothing here yet" text={scope === 'friends' ? 'Add friends to see their wins.' : 'Be the first to share a win.'} />}
      {posts && posts.filter(p => !s.blocked.includes(p.uid)).map(p => <div class="post">
        <button onClick={() => onWho(p.uid)} style={{ display: 'flex', gap: 10, alignItems: 'center', background: 'none', border: 0, padding: 0, color: 'inherit', cursor: 'pointer', textAlign: 'left' }}>
          <Avatar name={p.name} size={36} me={p.uid === ses.user.id} />
          <span><b style={{ fontSize: 14 }}>{p.name}</b> <span class="badge">{LEAGUES[p.league]}</span>{!!p.pro && <span class="badge pro" style={{ marginLeft: 4 }}>Pro</span>}<br /><span class="faint" style={{ fontSize: 12 }}>{p.streak}-day streak · {ago(p.ts)}</span></span>
        </button>
        <div class="win-box" style={{ fontSize: 15, lineHeight: 1.45 }}>{p.text}</div>
        <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
          <button class="note" style={{ margin: 0, background: 'none', border: 0, cursor: 'pointer', display: 'inline-flex', gap: 6, alignItems: 'center', color: p.mine ? '#8DB5FF' : undefined }} aria-pressed={!!p.mine}
            onClick={async () => { try { const r = await respect(p.id); setPosts(ps => ps.map(x => x.id === p.id ? { ...x, mine: r.mine, respects: x.respects + (r.mine ? 1 : -1) } : x)); } catch (e) { toast(errText(e)); } }}><Icon n="flame" size={15} />Respect {p.respects || ''}</button>
          {p.uid === ses.user.id
            ? <button class="note" style={{ margin: 0, background: 'none', border: 0, cursor: 'pointer' }} onClick={async () => { await deletePost(p.id).catch(() => {}); load(); }}>Delete</button>
            : <button class="note" style={{ margin: 0, background: 'none', border: 0, cursor: 'pointer' }} onClick={async () => { if (!confirm('Report this post?')) return; await reportPost(p.id).catch(() => {}); toast('Reported. Thanks.'); }}>Report</button>}
        </div>
      </div>)}
    </div>
  </>;
}

function Messages({ ses, onWho }) {
  const [data, setData] = useState(null), [name, setName] = useState('');
  const load = () => friends().then(setData).catch(e => toast(errText(e)));
  useEffect(() => { load(); }, []);
  const add = async e => { e.preventDefault(); try { const r = await addFriend({ username: name.trim() }); toast(r.status === 'friends' ? 'You’re now friends.' : 'Request sent.'); setName(''); load(); } catch (er) { toast(errText(er)); } };
  return <>
    <form onSubmit={add} style={{ display: 'flex', gap: 8 }}>
      <input class="input" autocapitalize="off" maxLength={20} value={name} onInput={e => setName(e.currentTarget.value)} placeholder="Add a friend by username" aria-label="Username" />
      <button class="btn primary" style={{ width: 52, padding: 0, flexShrink: 0 }} aria-label="Add friend" disabled={!name.trim()}><Icon n="userPlus" /></button>
    </form>
    {data && data.incoming.length > 0 && <Section title="Friend requests"><div class="card flush">
      {data.incoming.map(u => <div class="li"><Avatar name={u.name} size={38} /><span class="tx"><b>{u.name}</b><small>{u.leagueName} league · {u.streak}-day streak</small></span>
        <button class="btn primary sm" onClick={async () => { await addFriend({ id: u.id }).catch(() => {}); load(); }}>Accept</button>
        <button class="btn secondary sm" aria-label="Decline" onClick={async () => { await removeFriend(u.id).catch(() => {}); load(); }}><Icon n="x" size={16} /></button></div>)}
    </div></Section>}
    <Section title="Friends">
      {!data ? <div class="card"><p class="body">Loading…</p></div>
        : data.friends.length === 0 ? <div class="card"><Empty icon="users" title="No friends yet" text="Add people by username, or tap anyone in Leagues or the feed." /></div>
          : <div class="card flush">{data.friends.map(u => <a class="li" href={`#/room?r=${dmRoom(ses.user.id, u.id)}&n=${encodeURIComponent(u.name)}`}>
            <Avatar name={u.name} size={38} /><span class="tx"><b>{u.name}</b><small>{u.leagueName} league · {u.streak}-day streak{u.goal ? ` · ${u.goal}` : ''}</small></span><span class="chev"><Icon n="chevR" size={18} /></span></a>)}</div>}
      {data && data.outgoing.length > 0 && <p class="note">Waiting on: {data.outgoing.map(u => u.name).join(', ')}</p>}
    </Section>
  </>;
}

function Groups({ ses }) {
  const my = ses.user.league;
  return <>
    <div class="card flush">
      <Row href="#/room?r=world" icon="globe" title="World" sub="Everyone, every league" />
      <Row href={`#/room?r=league-${my}`} icon="league" title={`${LEAGUES[my]} lounge`} sub="Your league. Members only can post." />
    </div>
    <Section title="Leagues above you">
      <div class="card flush">{LEAGUES.map((l, i) => i > my && <Row href={`#/room?r=league-${i}`} icon="lock" iconClass="mute" title={`${l} lounge`} sub="Read only until you get there" />)}
        {my === LEAGUES.length - 1 && <Row disabled chev={false} icon="trophy" title="You’re in the top league" />}</div>
    </Section>
  </>;
}

export default function Social() {
  const ses = useSession(), [tab, setTab] = useState('feed'), [who, setWho] = useState(null);
  if (!ses) return <div class="page">
    <Top title="Social" sub="Share wins, add friends, and talk with people chasing the same things." />
    <div class="card flush">{[['trophy', 'Feed', 'Wins people actually logged'], ['users', 'Friends and messages', 'Add people by username'], ['globe', 'Groups', 'World chat and a lounge for each league']].map(([i, t, d]) => <Row disabled chev={false} icon={i} title={t} sub={d} />)}</div>
    <Section title="Join"><AccountForm /></Section>
  </div>;
  return <div class="page">
    <Top title="Social" />
    <Seg value={tab} onChange={setTab} label="Social" options={[['feed', 'Feed'], ['messages', 'Messages'], ['groups', 'Groups']]} />
    <div style={{ marginTop: 16 }}>{tab === 'feed' ? <Feed ses={ses} onWho={setWho} /> : tab === 'messages' ? <Messages ses={ses} onWho={setWho} /> : <Groups ses={ses} />}</div>
    <ProfileSheet id={who} onClose={() => setWho(null)} />
  </div>;
}
