import { useEffect, useRef, useState } from 'preact/hooks';
import { useStore, update, LEAGUES } from '../store.js';
import { useSession, chatHistory, chatSocket, report, profile, errText, ERR } from '../api.js';
import { Head, Sheet, Star, toast } from '../ui.jsx';
import { AccountForm } from './Me.jsx';

export function ProfileSheet({ id, onClose, room, msgId }) {
  const s = useStore();
  const [p, setP] = useState(null);
  useEffect(() => { setP(null); if (id) profile(id).then(setP).catch(() => setP(false)); }, [id]);
  const blocked = s.blocked.includes(id);
  return <Sheet open={!!id} onClose={onClose} label="Profile">
    {p === null && <p class="sub">Loading…</p>}
    {p === false && <p class="sub">Couldn’t load this profile.</p>}
    {p && <>
      <div class="lbl b">{p.leagueName} league</div>
      <h2 class="t sm" style={{ margin: '10px 0 0', fontSize: 30, fontWeight: 600, letterSpacing: '-.03em' }}>{p.name}{p.pro && <span class="badge pro" style={{ marginLeft: 10, verticalAlign: 'middle' }}>Pro</span>}</h2>
      <div class="split" style={{ marginTop: 20 }}>
        <div><div class="silver" style={{ fontSize: 34, letterSpacing: '-.04em' }}>{p.streak}</div><div class="cap">day streak</div></div><div class="vr" />
        <div><div class="silver" style={{ fontSize: 34, letterSpacing: '-.04em' }}>{p.integrity}%</div><div class="cap">integrity</div></div><div class="vr" />
        <div><div class="silver" style={{ fontSize: 34, letterSpacing: '-.04em' }}>{p.weekStars}</div><div class="cap">stars this week</div></div>
      </div>
      <p class="note" style={{ marginTop: 14 }}>Best streak {p.best} days · on the record since {new Date(p.since).toLocaleDateString(undefined, { month: 'short', year: 'numeric' })}</p>
      <div class="btns">
        <button class="pill line sm" onClick={() => { update(d => { d.blocked = blocked ? d.blocked.filter(x => x !== id) : [...d.blocked, id]; }); toast(blocked ? 'Unblocked.' : 'Blocked. You won’t see their messages.'); onClose(); }}>{blocked ? 'Unblock' : 'Block'}</button>
        {msgId && <button class="pill line sm" onClick={async () => { try { await report(room, msgId); toast('Reported. Thanks.'); onClose(); } catch (e) { toast(errText(e)); } }}>Report message</button>}
      </div>
    </>}
  </Sheet>;
}

const ago = t => { const m = Math.floor((Date.now() - t) / 6e4); return m < 1 ? 'now' : m < 60 ? `${m}m` : m < 1440 ? `${Math.floor(m / 60)}h` : `${Math.floor(m / 1440)}d`; };

export default function Chat() {
  const s = useStore(), ses = useSession();
  const [room, setRoom] = useState('world'), [msgs, setMsgs] = useState([]), [text, setText] = useState(''), [canPost, setCanPost] = useState(true), [online, setOnline] = useState(0), [status, setStatus] = useState('connecting'), [who, setWho] = useState(null);
  const ws = useRef(null), list = useRef(null);
  const myLeague = ses ? ses.user.league : 0;

  useEffect(() => {
    if (!ses) return;
    let dead = false, retry;
    setMsgs([]); setStatus('connecting');
    chatHistory(room).then(r => !dead && setMsgs(r.messages)).catch(() => {});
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

  if (!ses) return <div class="page">
    <Head right={<span>Chat</span>} />
    <h1 class="t">Worldwide <span class="b">chat.</span></h1>
    <p class="sub">Talk with people keeping the same kind of promises, everywhere. See who’s in the leagues above you, and read their lounges until you earn your way in.</p>
    <AccountForm />
  </div>;

  const send = e => {
    e.preventDefault();
    const t = text.trim(); if (!t || !ws.current || ws.current.readyState !== 1) return;
    ws.current.send(JSON.stringify({ type: 'say', text: t })); setText('');
  };
  const rooms = [['world', 'World'], ...LEAGUES.map((l, i) => [`league-${i}`, l])];
  const lounge = room.startsWith('league-') ? +room.split('-')[1] : null;
  const shown = msgs.filter(m => !s.blocked.includes(m.uid));

  return <div class="page" style={{ paddingBottom: 0, display: 'flex', flexDirection: 'column', height: '100dvh' }}>
    <Head right={<span>{status === 'live' ? `${online} here now` : status === 'connecting' ? 'Connecting…' : 'Reconnecting…'}</span>} />
    <div style={{ display: 'flex', gap: 6, overflowX: 'auto', margin: '14px -24px 0', padding: '0 24px 4px', scrollbarWidth: 'none' }} role="tablist" aria-label="Rooms">
      {rooms.map(([id, l], i) => {
        const lg = i - 1, mine = lg === myLeague, above = lg > myLeague;
        return <button role="tab" aria-selected={room === id} class={'chip' + (room === id ? ' on' : '')} style={{ flexShrink: 0 }} onClick={() => setRoom(id)}>
          {l}{mine ? ' · you' : above ? ' ↑' : ''}</button>;
      })}
    </div>
    <div style={{ marginTop: 10 }}>
      <h1 class="t sm" style={{ marginTop: 6 }}>{lounge == null ? <>Worldwide. <span class="b">Everyone.</span></> : <>{LEAGUES[lounge]} <span class="b">lounge.</span></>}</h1>
      <p class="note" style={{ marginTop: 6 }}>{lounge == null ? 'Every league, one room.' : lounge === myLeague ? 'Your league. Only members post here.' : lounge > myLeague ? `Read only. Reach ${LEAGUES[lounge]} to post.` : 'Read only. You’ve moved past this league.'}</p>
    </div>
    <div ref={list} style={{ flex: 1, overflowY: 'auto', marginTop: 12, borderTop: '1px solid var(--hair)' }} aria-live="polite">
      {shown.length === 0 && <p class="sub" style={{ marginTop: 18 }}>No messages yet. Say how today went.</p>}
      {shown.map(m => <div style={{ padding: '12px 0', borderBottom: '1px solid var(--hair2)' }}>
        <button onClick={() => setWho({ id: m.uid, msgId: m.id })} style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', display: 'flex', gap: 8, alignItems: 'center', color: 'inherit' }}>
          <span style={{ fontSize: 14, fontWeight: 600, color: m.uid === ses.user.id ? '#8DB5FF' : '#E9EEF6' }}>{m.name}</span>
          <span class="badge" style={m.league > myLeague ? { color: '#8DB5FF', borderColor: 'rgba(141,181,255,.4)' } : null}>{LEAGUES[m.league]}</span>
          {m.pro && <span class="badge pro">Pro</span>}
          <span class="note" style={{ display: 'flex', alignItems: 'center', gap: 4 }}><Star size={9} fill="#5C6780" />{m.streak}</span>
          <span class="note">· {ago(m.ts)}</span>
        </button>
        <div style={{ fontSize: 15, lineHeight: 1.45, color: '#C9D1DE', marginTop: 4, overflowWrap: 'anywhere' }}>{m.text}</div>
      </div>)}
    </div>
    <form onSubmit={send} style={{ display: 'flex', gap: 8, padding: '12px 0 calc(84px + env(safe-area-inset-bottom,0px))' }}>
      <input class="input" aria-label="Message" maxLength={400} disabled={!canPost} value={text} onInput={e => setText(e.currentTarget.value)} placeholder={canPost ? 'Say how today went' : 'Read only'} />
      <button class="pill light" style={{ height: 50, padding: '0 18px' }} disabled={!canPost || !text.trim()}>Send</button>
    </form>
    <ProfileSheet id={who && who.id} msgId={who && who.msgId !== undefined && who.id !== ses.user.id ? who.msgId : null} room={room} onClose={() => setWho(null)} />
  </div>;
}
