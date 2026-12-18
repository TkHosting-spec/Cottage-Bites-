import { useEffect, useRef, useState } from 'preact/hooks';
import { useStore, update, LEAGUES } from '../store.js';
import { useSession, chatHistory, chatSocket, report, profile, errText, ERR, addFriend, removeFriend, dmRoom } from '../api.js';
import { Top, Section, Sheet, Star, Icon, Avatar, toast } from '../ui.jsx';
import { THEMES } from '../store.js';
import { AccountForm } from './Me.jsx';

export function ProfileSheet({ id, onClose, room, msgId }) {
  const s = useStore(), ses = useSession();
  const [p, setP] = useState(null);
  useEffect(() => { setP(null); if (id) profile(id).then(setP).catch(() => setP(false)); }, [id]);
  const blocked = s.blocked.includes(id);
  return <Sheet open={!!id} onClose={onClose} title={p ? p.name : 'Profile'}>
    {p === null && <p class="body">Loading…</p>}
    {p === false && <p class="body">Couldn’t load this profile.</p>}
    {p && <>
      <div class="banner" style={{ margin: '0 -20px 0', height: 90, background: (THEMES.find(t => t.id === p.theme) || THEMES[0]).bg }} />
      <div style={{ display: 'flex', gap: 14, alignItems: 'center', margin: '-28px 0 14px', position: 'relative', zIndex: 1 }}><Avatar name={p.name} size={60} />
        <div style={{ paddingTop: 26 }}><div class="muted" style={{ fontSize: 14 }}>{p.leagueName} league {!!p.pro && <span class="badge pro" style={{ marginLeft: 6 }}>Pro</span>}</div>{p.goal && <div class="faint" style={{ fontSize: 13, marginTop: 2 }}>Working on: {p.goal}</div>}</div></div>
      <div class="stats" style={{ marginTop: 0 }}>
        <div class="stat"><b>{p.streak}</b><span>Day streak</span></div>
        <div class="stat"><b>{p.integrity}%</b><span>Avg score</span></div>
        <div class="stat"><b>{p.weekStars}</b><span>Points this week</span></div>
      </div>
      {p.wins && p.wins.length > 0 && <div style={{ marginTop: 14 }}><div class="kicker" style={{ marginBottom: 8 }}>Showcase</div>{p.wins.map(w => <div class="win-box" style={{ margin: '0 0 8px', fontSize: 14 }}>{w.text}</div>)}</div>}
      <p class="note">Best streak {p.best} days · member since {new Date(p.since).toLocaleDateString(undefined, { month: 'short', year: 'numeric' })}</p>
      {!p.me && <div class="btns">
        {p.friend === 'friends' ? <a class="btn primary" href={`#/room?r=${dmRoom(ses.user.id, p.id)}&n=${encodeURIComponent(p.name)}`} onClick={onClose}>Message</a>
          : <button class="btn primary" disabled={p.friend === 'sent'} onClick={async () => { try { const r = await addFriend({ id: p.id }); setP({ ...p, friend: r.status }); toast(r.status === 'friends' ? 'You’re now friends.' : 'Friend request sent.'); } catch (e) { toast(errText(e)); } }}>{p.friend === 'sent' ? 'Request sent' : p.friend === 'received' ? 'Accept request' : 'Add friend'}</button>}
        {p.friend === 'friends' && <button class="btn secondary" onClick={async () => { if (!confirm('Remove this friend?')) return; await removeFriend(p.id).catch(() => {}); setP({ ...p, friend: 'none' }); }}>Unfriend</button>}
      </div>}
      {!p.me && <div class="btns">
        <button class="btn secondary" onClick={() => { update(d => { d.blocked = blocked ? d.blocked.filter(x => x !== id) : [...d.blocked, id]; }); toast(blocked ? 'Unblocked.' : 'Blocked. You won’t see their messages.'); onClose(); }}>{blocked ? 'Unblock' : 'Block'}</button>
        {msgId && <button class="btn secondary" onClick={async () => { try { await report(room, msgId); toast('Reported. Thanks.'); onClose(); } catch (e) { toast(errText(e)); } }}>Report message</button>}
      </div>}
    </>}
  </Sheet>;
}

const ago = t => { const m = Math.floor((Date.now() - t) / 6e4); return m < 1 ? 'now' : m < 60 ? `${m}m` : m < 1440 ? `${Math.floor(m / 60)}h` : `${Math.floor(m / 1440)}d`; };


const rq = () => new URLSearchParams(location.hash.split('?')[1] || '');
export default function Room() {
  const s = useStore(), ses = useSession();
  const room = rq().get('r') || 'world', dmName = rq().get('n');
  const [msgs, setMsgs] = useState([]), [text, setText] = useState(''), [canPost, setCanPost] = useState(true), [online, setOnline] = useState(0), [status, setStatus] = useState('connecting'), [who, setWho] = useState(null);
  const ws = useRef(null), list = useRef(null);
  const myLeague = ses ? ses.user.league : 0;

  useEffect(() => {
    if (!ses) return;
    let dead = false, retry;
    setMsgs([]); setStatus('connecting');
    chatHistory(room).then(r => !dead && setMsgs(r.messages)).catch(e => toast(errText(e)));
    const open = () => {
      const w = chatSocket(room); ws.current = w;
      w.onopen = () => setStatus('live');
      w.onmessage = e => {
        const m = JSON.parse(e.data);
        if (m.type === 'hello') { setCanPost(m.canPost); setOnline(m.online); }
        if (m.type === 'online') setOnline(m.online);
        if (m.type === 'msg') setMsgs(x => [...x.slice(-150), m.msg]);
        if (m.type === 'hide') setMsgs(x => x.filter(y => y.id !== m.id));
        if (m.type === 'error') toast(ERR[m.error] || 'Message not sent.');
      };
      w.onclose = () => { if (dead) return; setStatus('offline'); retry = setTimeout(open, 3000); };
    };
    open();
    return () => { dead = true; clearTimeout(retry); ws.current && ws.current.close(); };
  }, [room, ses && ses.token]);
  useEffect(() => { const el = list.current; if (el) el.scrollTop = el.scrollHeight; }, [msgs.length]);
  if (!ses) { location.hash = '#/social'; return null; }

  const send = e => {
    e.preventDefault();
    const t = text.trim(); if (!t || !ws.current || ws.current.readyState !== 1) return;
    ws.current.send(JSON.stringify({ type: 'say', text: t })); setText('');
  };
  const dm = room.startsWith('dm-');
  const lounge = room.startsWith('league-') ? +room.split('-')[1] : null;
  const shown = msgs.filter(m => !s.blocked.includes(m.uid));
  const title = dm ? dmName || 'Message' : lounge == null ? 'World' : `${LEAGUES[lounge]} lounge`;
  const sub = dm ? 'Only the two of you see this.' : lounge == null ? 'Everyone, every league.' : lounge === myLeague ? 'Your league. Only members post here.' : lounge > myLeague ? `Read only. Reach ${LEAGUES[lounge]} to post.` : 'Read only. You’ve moved past this league.';

  return <div class="page" style={{ display: 'flex', flexDirection: 'column', height: '100dvh', paddingBottom: 'calc(90px + var(--safe-b))' }}>
    <Top back="social" title={title} sub={sub}
      action={!dm && <span class="tag" style={{ background: 'none', borderColor: 'var(--border2)' }}><span style={{ width: 8, height: 8, borderRadius: 4, background: status === 'live' ? '#4ADE80' : '#6B768C' }} />{status === 'live' ? `${online} here` : 'Connecting'}</span>} />
    <div ref={list} class="card" style={{ flex: 1, overflowY: 'auto', padding: '4px 16px' }} aria-live="polite">
      {shown.length === 0 && <div class="empty"><div class="ic"><Icon n="social" size={24} /></div><b>No messages yet</b><p>{dm ? 'Say hi.' : 'Share how today went.'}</p></div>}
      {shown.map(m => <div style={{ padding: '12px 0', borderBottom: '1px solid rgba(255,255,255,.05)', animation: 'rise .5s var(--ease) backwards' }}>
        <button onClick={() => setWho({ id: m.uid, msgId: m.id })} style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', display: 'flex', gap: 8, alignItems: 'center', color: 'inherit', flexWrap: 'wrap' }}>
          <span style={{ fontSize: 15, fontWeight: 600, color: m.uid === ses.user.id ? '#8DB5FF' : '#E9EEF6' }}>{m.name}</span>
          <span class={'badge' + (m.league > myLeague ? ' up' : '')}>{LEAGUES[m.league]}</span>
          {!!m.pro && <span class="badge pro">Pro</span>}
          <span class="faint" style={{ fontSize: 12, display: 'inline-flex', alignItems: 'center', gap: 4 }}><Icon n="flame" size={12} />{m.streak} · {ago(m.ts)}</span>
        </button>
        <div style={{ fontSize: 15, lineHeight: 1.45, color: '#C9D1DE', marginTop: 4, overflowWrap: 'anywhere' }}>{m.text}</div>
      </div>)}
    </div>
    <form onSubmit={send} style={{ display: 'flex', gap: 8, paddingTop: 12 }}>
      <input class="input" aria-label="Message" maxLength={400} disabled={!canPost} value={text} onInput={e => setText(e.currentTarget.value)} placeholder={canPost ? (dm ? 'Message' : 'Say how today went') : 'Read only'} />
      <button class="btn primary" style={{ width: 52, padding: 0, flexShrink: 0 }} aria-label="Send" disabled={!canPost || !text.trim()}><Icon n="send" /></button>
    </form>
    <ProfileSheet id={who && who.id} msgId={who && who.id !== ses.user.id ? who.msgId : null} room={room} onClose={() => setWho(null)} />
  </div>;
}
