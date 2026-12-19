import { useEffect, useRef, useState } from 'preact/hooks';
import { useStore, update, archiveThread, openRecent, deleteRecent, getState } from '../store.js';
import { isFigure, LABEL, ARCHETYPES, FIGURES, PICS, mentorById } from '../mentors.js';
import { useSession, errText, isPro } from '../api.js';
import { currentMentor, talk, canListen, listen, useTalking } from '../talk.js';
import { AppBar, Icon, Orb, toast, Sheet } from '../ui.jsx';
import { useDraft, ago } from '../kit.jsx';
import { useLive, newActivity } from '../live.js';
import { AccountForm } from './Me.jsx';

// a row of mentors right on the Mentor tab: the six characters, then "Learn from" people who fit this person's interest
const CAT_OF = { money: 'Money', business: 'Business', fitness: 'Sport', skill: 'Mindset', creative: 'Creative', other: 'Mindset' };
function MentorStrip({ s, m }) {
  const cat = CAT_OF[s.track || (s.profile && s.profile.category)] || 'Business';
  const rank = f => (PICS.has(f.id) ? 0 : 2) + (f.cats.includes(cat) ? 0 : 1);
  const figs = [...FIGURES].sort((a, b) => rank(a) - rank(b)).slice(0, 10);
  const list = [...ARCHETYPES, ...figs];
  if (isFigure(m) && !list.some(x => x.id === m.id)) list.unshift(m);
  const pick = x => {
    if (x.id === m.id) return;
    if (isFigure(x) && !isPro()) { toast(`Learn from ${x.name} is part of Pro.`); location.hash = '#/plans'; return; }
    update(d => { d.mentorId = x.id; });
    toast(isFigure(x) ? `Learning from ${x.name}.` : `Now talking to ${x.name}.`);
  };
  const first = n => n.replace(/^The /, '').split(' ')[0], row = useRef(null);
  // bring the current mentor into view when the tab opens or the mentor changes
  useEffect(() => { const r = row.current, on = r && r.querySelector('.ms.on'); if (on) r.scrollTo({ left: Math.max(0, on.offsetLeft - r.clientWidth / 2 + on.clientWidth / 2), behavior: 'smooth' }); }, [m.id]);
  return <div class="mstrip" role="list" aria-label="Mentors" ref={row}>
    {list.map(x => <button role="listitem" class={'ms' + (x.id === m.id ? ' on' : '')} onClick={() => pick(x)} aria-pressed={x.id === m.id} aria-label={isFigure(x) ? `Learn from ${x.name}` : x.name}>
      <span class="ms-orb"><Orb m={x} size={50} />{isFigure(x) && !isPro() && <i class="ms-lock"><Icon n="lock" size={11} sw={2.2} /></i>}</span>
      <b>{isFigure(x) ? x.name : first(x.name)}</b><small>{isFigure(x) ? 'Learn from' : 'Mentor'}</small></button>)}
    <a role="listitem" class="ms more" href="#/mentors"><span class="ms-orb"><Icon n="search" size={20} /></span><b>See all</b><small>Search</small></a>
  </div>;
}

export default function Mentor() {
  const s = useStore(), ses = useSession(), m = currentMentor(s), feedLive = useLive();
  const thread = s.threads[m.id] || [];
  const [text, setText, clearText] = useDraft('mentor'), talking = useTalking(), busy = !!talking, [rec, setRec] = useState(null);
  const end = useRef(null);
  // suggested questions come from this person's own goal, blocker and plan, never a stock list
  const cut = (t, n = 34) => t.length > n ? t.slice(0, n - 1).trimEnd() + '…' : t;
  const pf = s.profile || {}, live = s.plan.filter(x => !x.archived);
  const chips = [pf.goal && `Next step toward “${cut(pf.goal)}”?`, pf.blocker && `Help me with “${cut(pf.blocker, 30)}”`, live[0] && `Make “${cut(live[0].title, 26)}” stick`].filter(Boolean);
  // No jumping to the bottom. Only a new message that lands out of sight is brought up, and a long reply
  // is shown from its first line, so you read it from the top instead of being dropped at its end.
  const last = thread[thread.length - 1], seen = useRef(thread.length), box = useRef(null);
  useEffect(() => {
    const grew = thread.length > seen.current; seen.current = thread.length;
    const el = box.current; if (!grew || !el || el.offsetParent === null) return;
    const rows = el.querySelectorAll('.bub-row'), node = rows[rows.length - 1]; if (!node) return;
    const r = node.getBoundingClientRect(), floor = innerHeight - 190, top = 96;
    if (r.bottom > floor) scrollBy({ top: Math.min(r.bottom - floor, r.top - top), behavior: 'smooth' });
  }, [thread.length]);
  // Done with a chat? Leave the Mentor tab (or the app) for over two minutes and it starts fresh; the old one is in Recents.
  const [recentsOpen, setRecentsOpen] = useState(false);
  useEffect(() => {
    const AWAY = 2 * 6e4, onTab = () => /^#\/mentor(\?|$)/.test(location.hash);
    let left = 0, was = onTab();
    const fresh = () => { const st = getState(), mid = currentMentor(st).id, t = st.threads[mid] || [];
      if (t.length && !t.some(x => x.status === 'sending')) { archiveThread(mid); seen.current = 0; } };
    // opening the app: a chat whose last message is old is finished
    { const st = getState(), t = st.threads[currentMentor(st).id] || [], l = t[t.length - 1]; if (l && Date.now() - l.ts > AWAY) fresh(); }
    const route = () => { const now = onTab();
      if (was && !now) left = Date.now();
      if (!was && now && left && Date.now() - left > AWAY) fresh();
      was = now; };
    const vis = () => { if (!onTab()) return;
      if (document.visibilityState === 'hidden') left = Date.now();
      else if (left && Date.now() - left > AWAY) fresh(); };
    addEventListener('hashchange', route); document.addEventListener('visibilitychange', vis);
    return () => { removeEventListener('hashchange', route); document.removeEventListener('visibilitychange', vis); };
  }, []);
  const newChat = () => { archiveThread(m.id); seen.current = 0; scrollTo({ top: 0, behavior: 'smooth' }); toast('New chat. The last one is in Recents.'); };
  const recents = s.recents || [];
  // a question handed over from Home (#/mentor?q=...) is sent once, then the address is cleaned
  useEffect(() => { const q = new URLSearchParams(location.hash.split('?')[1] || '').get('q'); if (q) { history.replaceState(null, '', '#/mentor'); send(q.slice(0, 300)); } }, []);

  const send = async (v, retryId) => {
    v = (v ?? text).trim(); if ((!v && !retryId) || busy) return;
    if (!retryId) clearText();
    try { await talk(v, retryId); } catch {}   // the failed bubble shows why, with a retry
  };
  const mic = () => {
    if (rec) { rec.stop(); return; }
    const r = listen({ onText: t => setText(t), onEnd: t => { setRec(null); if (t) send(t); } });
    setRec(r);
  };

  return <div class="page" style={{ display: 'flex', flexDirection: 'column', minHeight: '100dvh' }}>
    <AppBar title="Mentor" signedIn={!!ses} bell={newActivity(feedLive)} name={ses ? ses.user.name : s.profile.name} action={<a class="icon-btn" href="#/mentors" aria-label="Change mentor"><Icon n="search" size={19} /></a>} />
    <MentorStrip s={s} m={m} />
    <div class="card hero" style={{ marginTop: 4, padding: 16, gap: 14 }}>
      <Orb m={m} size={52} live={busy} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 17, fontWeight: 700 }}>{isFigure(m) ? `Learn from ${m.name}` : m.name}</div>
        <div class="faint" style={{ fontSize: 13, marginTop: 2 }}>{m.tag || m.known}</div>
      </div>
      <a class="btn primary sm" href={isPro() ? '#/call' : '#/plans'} aria-label="Voice call"><Icon n="mic" size={18} />Call</a>
    </div>
    {isFigure(m) && <div class="label-note">{LABEL(m.name)}</div>}

    {!ses ? <div style={{ marginTop: 18 }}>
      <div class="card"><p class="body">Your mentor needs a free account to talk. It learns your goal and plan, checks your scores, and tells you what keeps slipping.</p></div>
      <div style={{ marginTop: 10 }}><AccountForm /></div>
    </div> : <>
      <div style={{ flex: 1, marginTop: 18 }} aria-live="polite" ref={box}>
        {(thread.length > 0 || recents.length > 0) && <div class="chat-tools">
          <button type="button" class="chip-btn" onClick={() => setRecentsOpen(true)} disabled={!recents.length}><Icon n="clock" size={15} />Recents{recents.length ? ` · ${recents.length}` : ''}</button>
          {thread.some(x => x.role === 'user') && <button type="button" class="chip-btn" onClick={newChat} disabled={busy}><Icon n="plus" size={15} />New chat</button>}
        </div>}
        {thread.length === 0 && <div class="bub ai">Tell me what’s going on today. I can see your plan and your scores.</div>}
        {thread.map(x => <div key={x.id || x.ts} class={'bub-row' + (x.role === 'user' ? ' me' : '')}>
          <div class={'bub ' + (x.role === 'user' ? 'me' : 'ai') + (x.status ? ' ' + x.status : '')}>{x.text}</div>
          {x.status === 'failed' && (x.code === 'ai_limit' ? <a class="bub-fail" href="#/plans"><Icon n="info" size={14} />{x.error} · See Pro</a>
            : x.code === 'ai_limit_pro' ? <span class="bub-fail"><Icon n="info" size={14} />{x.error}</span>
            : <button class="bub-fail" disabled={busy} onClick={() => send(null, x.id)}><Icon n="info" size={14} />{x.error || 'Not sent'} · Tap to retry</button>)}
        </div>)}
        {talking === m.id && <div class="bub ai typing-bub" role="status" aria-label={`${m.name} is replying`}><span class="typing"><i /><i /><i /></span></div>}
        {thread.length < 2 && !busy && <div>{chips.map(q => <button class="opt" onClick={() => send(q)}>{q}</button>)}</div>}
        <div ref={end} />
      </div>
      <form class="composer" onSubmit={e => { e.preventDefault(); send(); }} style={{ display: 'flex', gap: 8, position: 'sticky', bottom: 'calc(88px + var(--safe-b))', padding: '10px 0 8px', background: 'linear-gradient(to bottom, transparent, var(--bg) 14px)' }}>
        {canListen() && <button type="button" class={'btn ' + (rec ? 'primary' : 'secondary')} style={{ width: 52, padding: 0, flexShrink: 0 }} aria-label={rec ? 'Stop listening' : 'Talk'} onClick={mic}><Icon n="mic" /></button>}
        <input class="input" aria-label="Message your mentor" maxLength={1500} enterkeyhint="send" value={text} onInput={e => setText(e.currentTarget.value)} placeholder={rec ? 'Listening…' : 'Message your mentor'} />
        <button style={{ width: 52, padding: 0, flexShrink: 0 }} aria-label={busy ? 'Waiting for the reply' : 'Send'} disabled={busy || !text.trim()} class={"btn primary" + (text.trim() && !busy ? "" : " idle")}>{busy ? <span class="spin" /> : <Icon n="send" />}</button>
      </form>
      <Sheet open={recentsOpen} onClose={() => setRecentsOpen(false)} title="Recent chats">
        {recents.length === 0 ? <p class="faint">No past chats yet.</p> : <div class="recents">{recents.map(r => { const who = mentorById(r.mentorId, s.customMentor);
          return <div class="rc" key={r.id}>
            <button type="button" class="rc-open" onClick={() => { if (isFigure(who) && !isPro()) { toast(`Learn from ${who.name} is part of Pro.`); return; } openRecent(r.id); seen.current = r.msgs.length; setRecentsOpen(false); scrollTo({ top: 0 }); }}>
              <Orb m={who} size={36} />
              <span class="rc-txt"><b>{r.title}</b><small>{isFigure(who) ? who.name : who.name.replace(/^The /, '')} · {ago(r.ts)} · {r.msgs.length} messages</small></span>
            </button>
            <button type="button" class="icon-btn rc-del" aria-label="Delete this chat" onClick={() => { if (confirm('Delete this chat from your phone?')) deleteRecent(r.id); }}><Icon n="x" size={16} /></button>
          </div>; })}</div>}
      </Sheet>
    </>}
  </div>;
}
