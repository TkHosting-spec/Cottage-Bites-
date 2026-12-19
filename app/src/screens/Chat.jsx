// A conversation: a private chat with a friend, the World chat, or a league lounge.
// Messages you send appear at once (marked "Sending") and are confirmed by the server, or marked failed with a retry.
import { useEffect, useRef, useState } from 'preact/hooks';
import { useStore, update, LEAGUES } from '../store.js';
import { useSession, chatHistory, chatSocket, report, ERR } from '../api.js';
import { Top, Sheet, Icon, Avatar, toast } from '../ui.jsx';
import { LeagueTag, LeagueBadge } from '../leagues.jsx';
import { useDraft, markRead, SkelList, ago } from '../kit.jsx';
import { setLiveThreads } from '../live.js';

const rq = () => new URLSearchParams(location.hash.split('?')[1] || '');
export default function Room() {
  const s = useStore(), ses = useSession();
  const room = rq().get('r') || 'world', dmName = rq().get('n');
  const [msgs, setMsgs] = useState(null), [canPost, setCanPost] = useState(true), [online, setOnline] = useState(0), [status, setStatus] = useState('connecting'), [act, setAct] = useState(null);
  const [text, setText, clearText] = useDraft('room.' + room);
  const ws = useRef(null), list = useRef(null), pending = useRef(new Map());
  const myLeague = ses ? ses.user.league : 0;

  useEffect(() => {
    if (!ses) return;
    let dead = false, retry;
    setMsgs(null); setStatus('connecting');
    chatHistory(room).then(r => !dead && setMsgs(r.messages)).catch(() => !dead && setMsgs(m => m || []));
    const open = () => {
      const w = chatSocket(room); ws.current = w;
      w.onopen = () => { setStatus('live'); for (const [cid, t] of pending.current) w.send(JSON.stringify({ type: 'say', text: t, cid })); };
      w.onmessage = e => {
        const m = JSON.parse(e.data);
        if (m.type === 'hello') { setCanPost(m.canPost); setOnline(m.online); }
        if (m.type === 'online') setOnline(m.online);
        if (m.type === 'msg') {
          if (m.cid) pending.current.delete(m.cid);
          setMsgs(x => [...(x || []).filter(y => !(m.cid && y.cid === m.cid)).slice(-150), m.msg]);
          markRead(room, m.msg.ts);
        }
        if (m.type === 'hide') setMsgs(x => (x || []).filter(y => y.id !== m.id));
        if (m.type === 'error') {
          if (m.cid) { pending.current.delete(m.cid); setMsgs(x => (x || []).map(y => y.cid === m.cid ? { ...y, failed: ERR[m.error] || 'Not sent' } : y)); }
          else toast(ERR[m.error] || 'Message not sent.');
        }
      };
      w.onclose = () => { if (dead) return; setStatus('offline'); retry = setTimeout(open, 3000); };
    };
    open();
    return () => { dead = true; clearTimeout(retry); ws.current && ws.current.close(); };
  }, [room, ses && ses.token]);
  useEffect(() => { const el = list.current; if (el) el.scrollTop = el.scrollHeight; if (msgs && msgs.length) markRead(room, msgs[msgs.length - 1].ts || Date.now()); }, [msgs && msgs.length]);
  if (!ses) { location.hash = '#/messages'; return null; }

  const dm = room.startsWith('dm-');
  const push = (t, cid) => {
    pending.current.set(cid, t);
    if (ws.current && ws.current.readyState === 1) ws.current.send(JSON.stringify({ type: 'say', text: t, cid }));
    if (dm) setLiveThreads(ts => ts.map(x => x.room === room ? { ...x, last: t, lastMine: true, ts: Date.now() } : x));
  };
  const send = e => {
    e.preventDefault();
    const t = text.trim(); if (!t || !canPost) return;
    const cid = 'c' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    setMsgs(x => [...(x || []), { cid, uid: ses.user.id, name: ses.user.name, league: ses.user.league, streak: ses.user.streak, text: t, ts: Date.now(), sending: true }]);
    clearText(); push(t, cid);
  };
  const retrySend = m => { setMsgs(x => x.map(y => y.cid === m.cid ? { ...y, failed: null, sending: true } : y)); push(m.text, m.cid); };
  const lounge = room.startsWith('league-') ? +room.split('-')[1] : null;
  const shown = (msgs || []).filter(m => !s.blocked.includes(m.uid));
  const title = dm ? dmName || 'Message' : lounge == null ? 'World' : `${LEAGUES[lounge]} lounge`;
  const sub = dm ? 'Private. Only the two of you see this.' : lounge == null ? 'Everyone, every league.' : lounge === myLeague ? 'Your league. Only members post here.' : lounge > myLeague ? `Read only. Reach ${LEAGUES[lounge]} to post.` : 'Read only. You’ve moved past this league.';
  const blocked = act && s.blocked.includes(act.uid);

  return <div class="page room" style={{ display: 'flex', flexDirection: 'column', height: '100dvh', paddingBottom: 'calc(90px + var(--safe-b))' }}>
    <Top back="messages" title={title} sub={sub}
      action={<span class="tag" style={{ background: 'none', borderColor: 'var(--border2)' }}><span style={{ width: 8, height: 8, borderRadius: 4, background: status === 'live' ? '#4ADE80' : '#6B768C' }} />{status === 'live' ? (dm ? 'Live' : `${online} here`) : status === 'offline' ? 'Reconnecting' : 'Connecting'}</span>} />
    <div ref={list} class={'card msgs' + (dm ? ' dm' : '')} aria-live="polite">
      {msgs === null ? <SkelList n={4} label="Loading messages" />
        : shown.length === 0 ? <div class="empty"><div class="ic"><Icon n="msg" size={24} /></div><b>No messages yet</b><p>{dm ? 'Say hi.' : 'Share how today went.'}</p></div>
        : shown.map(m => { const mine = m.uid === ses.user.id;
          return <div class={'msg' + (mine ? ' mine' : '') + (m.sending ? ' sending' : '') + (m.failed ? ' failed' : '')} key={m.id || m.cid}>
            {(!dm || !mine) && <button class="msg-who" onClick={() => !mine && m.id && setAct(m)} disabled={mine}>
              <span class="nm">{m.name}</span>{!dm && <LeagueTag l={m.league} size={13} />}{!!m.pro && <span class="badge pro">Pro</span>}
            </button>}
            <div class="msg-t">{m.text}</div>
            <div class="msg-meta">{m.failed ? <button class="plain warn" onClick={() => retrySend(m)}>{m.failed} · Tap to retry</button> : m.sending ? 'Sending…' : ago(m.ts)}</div>
          </div>; })}
    </div>
    <form onSubmit={send} class="room-form">
      <input class="input" aria-label="Message" maxLength={400} disabled={!canPost} value={text} onInput={e => setText(e.currentTarget.value)} placeholder={canPost ? (dm ? 'Message' : 'Say how today went') : 'Read only'} enterkeyhint="send" />
      <button class="btn primary" style={{ width: 52, padding: 0, flexShrink: 0 }} aria-label="Send" disabled={!canPost} aria-disabled={!text.trim()}><Icon n="send" /></button>
    </form>
    <Sheet open={!!act} onClose={() => setAct(null)} title={act ? act.name : ''}>
      {act && <div class="card flush">
        <a class="li" href={'#/u?id=' + act.uid} onClick={() => setAct(null)}><span class="ic"><Icon n="you" /></span><span class="tx"><b>View profile</b><small>Stats, wins, add friend or message</small></span><span class="chev"><Icon n="chevR" size={18} /></span></a>
        <button class="li" onClick={async () => { try { await report(room, act.id); toast('Reported. A moderator will look at it.'); } catch (e) { toast(ERR[e.code] || 'Couldn’t report. Try again.'); } setAct(null); }}><span class="ic"><Icon n="flag" /></span><span class="tx"><b>Report this message</b><small>Messages reported by several people are hidden</small></span></button>
        <button class="li danger" onClick={() => { update(d => { d.blocked = blocked ? d.blocked.filter(x => x !== act.uid) : [...d.blocked, act.uid]; }); toast(blocked ? 'Unblocked.' : `Blocked ${act.name}. You won’t see their messages or posts.`); setAct(null); }}><span class="ic"><Icon n="lock" /></span><span class="tx"><b>{blocked ? 'Unblock' : 'Block'} {act.name}</b><small>{blocked ? 'See their messages again' : 'Hide everything they post, on this account'}</small></span></button>
      </div>}
    </Sheet>
  </div>;
}
