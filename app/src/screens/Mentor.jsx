import { useEffect, useRef, useState } from 'preact/hooks';
import { useStore, clearThread, update } from '../store.js';
import { isFigure, LABEL, ARCHETYPES, FIGURES, PICS } from '../mentors.js';
import { useSession, errText, isPro } from '../api.js';
import { currentMentor, talk, canListen, listen, useTalking } from '../talk.js';
import { AppBar, Icon, Orb, toast } from '../ui.jsx';
import { useDraft } from '../kit.jsx';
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
  // keep the newest message in view: scroll to the very end of the page, where the composer sits right under the thread
  const last = thread[thread.length - 1];
  useEffect(() => { requestAnimationFrame(() => scrollTo({ top: document.documentElement.scrollHeight, behavior: 'smooth' })); }, [thread.length, busy, last && last.status]);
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
      <div style={{ flex: 1, marginTop: 18 }} aria-live="polite">
        {thread.length > 4 && <div style={{ textAlign: 'center', marginBottom: 12 }}><button class="note" style={{ background: 'none', border: 0, cursor: 'pointer' }} onClick={() => { if (confirm('Clear this conversation from your phone?')) clearThread(m.id); }}>Clear conversation</button></div>}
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
    </>}
  </div>;
}
