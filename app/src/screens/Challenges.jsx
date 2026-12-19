// Challenges: everything in one place. What you're in now, what's built from your own goal,
// what the whole community is doing, what friends sent you, what's coming up, and what you've won.
import { useEffect, useRef, useState } from 'preact/hooks';
import { useStore, dk } from '../store.js';
import { challengeDone, markChallenge, todaysChallenge, collect } from '../progress.js';
import { suggestions, join, leave, settle, weekly, upcoming, activeList, completedList, challengeXp } from '../challenges.js';
import { useSession, challengeDoneApi, verifyPhoto, pushScore, friends, friendChallenges, sendChallenge, actChallenge, errText } from '../api.js';
import { AppBar, Section, Icon, Avatar, Sheet, Empty, toast, Spin } from '../ui.jsx';
import { useLoad, SkelList, ErrorState, dropCache } from '../kit.jsx';
import { useLive, newActivity } from '../live.js';
import { haptic, burst } from '../fx.jsx';
import { celebrate } from '../celebrate.jsx';

export function Meter({ got, target, tone = 'compete' }) {
  const pct = Math.round(Math.min(1, got / Math.max(1, target)) * 100);
  return <span class={'meter ' + tone} role="progressbar" aria-valuemin={0} aria-valuemax={target} aria-valuenow={got}><b style={{ width: pct + '%' }} /></span>;
}

// the card used for any challenge
export function ChallengeCard({ c, big, action, foot }) {
  return <div class={'chal' + (big ? ' big' : '') + (c.got >= c.target ? ' won' : '')}>
    <div class="chal-h"><span class={'chal-ic ' + (c.kindTone || '')}><Icon n={c.icon || 'bolt'} size={big ? 20 : 17} /></span>
      <span class="chal-tag">{c.tag}</span>{c.xp ? <span class="chal-xp">+{c.xp} XP</span> : null}</div>
    <h3>{c.title}</h3>
    {c.why && <p class="chal-why">{c.why}</p>}
    {c.target > 1 && !c.preview && <div class="chal-prog"><Meter got={c.got} target={c.target} /><span>{c.got} of {c.target}{c.left != null ? ` · ${c.left} ${c.left === 1 ? 'day' : 'days'} left` : ''}</span></div>}
    {(action || foot) && <div class="chal-foot">{foot}{action}</div>}
  </div>;
}

// shrink a camera photo before it is checked: longest side 1024 px, JPEG. Nothing is saved on the phone or the server.
function shrink(file) {
  return new Promise((res, rej) => {
    const url = URL.createObjectURL(file), im = new Image();
    im.onload = () => {
      const k = Math.min(1, 1024 / Math.max(im.width, im.height)), c = document.createElement('canvas');
      c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
      c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
      res(c.toDataURL('image/jpeg', 0.78));
    };
    im.onerror = () => { URL.revokeObjectURL(url); rej(new Error('bad image')); };
    im.src = url;
  });
}

export function DailyAction({ s, ses, small }) {
  const done = challengeDone(s), [n, setN] = useState(null);
  const ch = todaysChallenge(), photo = ch.photo;
  const [checking, setChecking] = useState(false), [note, setNote] = useState(null), pick = useRef(null);
  const finish = (el, msg) => {
    haptic(16); if (el) burst(el, 16); markChallenge(); pushScore();
    if (ses) challengeDoneApi().then(r => setN(r.count)).catch(() => {});
    setTimeout(() => celebrate(collect()), 500); toast(msg || 'Challenge done. +25 XP');
  };
  const go = e => { if (done || checking) return; if (photo) { pick.current && pick.current.click(); return; } finish(e.currentTarget); };
  const onPhoto = async e => {
    const f = e.currentTarget.files && e.currentTarget.files[0], btn = e.currentTarget.previousElementSibling; e.currentTarget.value = '';
    if (!f) return;
    setChecking(true); setNote(null);
    try {
      const img = await shrink(f), r = await verifyPhoto(photo, img, (s.profile && s.profile.goal) || '');
      if (r.ok) { setNote({ ok: true, text: r.reason }); finish(btn, 'Photo approved. +25 XP'); }
      else { haptic(6); setNote({ ok: false, text: r.reason || 'That photo didn’t show it clearly. Try another one.' }); }
    } catch (err) { setNote({ ok: false, text: err.message === 'bad image' ? 'Couldn’t open that photo. Try another one.' : errText(err) }); }
    finally { setChecking(false); }
  };
  const label = done ? <><Icon n="check" size={16} sw={2.4} />{n != null ? `Done · you and ${Math.max(0, n - 1)} others` : photo ? 'Approved today' : 'Done today'}</>
    : checking ? <><Spin />Checking your photo</> : photo ? <><Icon n="camera" size={16} sw={2} />{note && !note.ok ? 'Try another photo' : 'Take a photo'}</> : 'I did it';
  return <>
    <button class={'btn ' + (small ? 'sm ' : '') + (done ? 'secondary' : 'primary compete')} onClick={go} disabled={done || checking}>{label}</button>
    {photo && <input ref={pick} type="file" accept="image/*" capture="environment" hidden onChange={onPhoto} />}
    {photo && !done && !note && !checking && <p class="photo-hint">Snap what you wrote. It’s checked straight away and never saved.</p>}
    {note && <p class={'photo-note' + (note.ok ? ' ok' : '')} role="status">{note.text}</p>}
  </>;
}

function SendSheet({ open, onClose, friendsList, s }) {
  const [to, setTo] = useState(null), [title, setTitle] = useState(''), [days, setDays] = useState(7), [busy, setBusy] = useState(false);
  const ideas = suggestions(s).slice(0, 3).map(c => c.title.replace(/^“(.+)” on .*$/, 'Do “$1” every day'));
  const send = async () => {
    if (!to || !title.trim()) return; setBusy(true);
    try { await sendChallenge(to.id, title.trim(), days); dropCache('fchal'); toast(`Challenge sent to ${to.name}.`); onClose(true); setTitle(''); setTo(null); }
    catch (e) { toast(errText(e)); } finally { setBusy(false); }
  };
  return <Sheet open={open} onClose={() => onClose(false)} title="Challenge a friend">
    <div class="field"><span>Who</span>
      {friendsList.length === 0 ? <p class="note" style={{ margin: 0 }}>Add friends in Community → People first.</p>
        : <div class="chips scroll">{friendsList.map(u => <button type="button" class={'chip' + (to && to.id === u.id ? ' on' : '')} onClick={() => setTo(u)}>{u.name}</button>)}</div>}</div>
    <label class="field"><span>The challenge <small class="faint">{title.length}/90</small></span>
      <input class="input" maxLength={90} value={title} onInput={e => setTitle(e.currentTarget.value)} placeholder="e.g. Work on your side project every day" /></label>
    {ideas.length > 0 && <div class="chips" style={{ marginTop: -6, marginBottom: 14 }}>{ideas.map(t => <button type="button" class="chip" onClick={() => setTitle(t.slice(0, 90))}>{t.length > 34 ? t.slice(0, 33) + '…' : t}</button>)}</div>}
    <div class="field"><span>How many days</span><div class="chips">{[3, 5, 7, 14].map(d => <button type="button" class={'chip' + (days === d ? ' on' : '')} onClick={() => setDays(d)}>{d} days</button>)}</div></div>
    <p class="note">They check in once a day. You’ll both see the progress.</p>
    <button class="btn primary compete block" style={{ marginTop: 12 }} disabled={busy || !to || !title.trim()} onClick={send}>{busy ? <><Spin />Sending</> : to ? `Send to ${to.name}` : 'Send challenge'}</button>
  </Sheet>;
}

function Friends({ s, ses }) {
  const fc = useLoad('fchal', () => friendChallenges()), fr = useLoad('friends', () => friends());
  const [open, setOpen] = useState(false), [busy, setBusy] = useState(0);
  const act = async (c, a) => {
    setBusy(c.id);
    try { await actChallenge(c.id, a); if (a === 'checkin') { haptic(14); toast(c.progress + 1 >= c.days ? `Challenge complete. ${c.user.name} will see it.` : 'Checked in for today.'); } fc.reload(); }
    catch (e) { toast(errText(e)); } finally { setBusy(0); }
  };
  if (fc.error && !fc.data) return <ErrorState error={fc.error} onRetry={fc.reload} />;
  if (!fc.data) return <SkelList n={2} label="Loading friends’ challenges" />;
  const inc = fc.data.incoming, out = fc.data.outgoing, today = dk();
  return <>
    {inc.length === 0 && out.length === 0 && <div class="card"><Empty icon="users" title="No friend challenges yet" row text="Send one to a friend. Nothing pushes like someone checking in beside you." /></div>}
    {inc.length > 0 && <div class="chal-list">{inc.map(c => <ChallengeCard key={c.id}
      c={{ title: c.title, icon: 'users', tag: `From ${c.user.name}`, got: c.progress, target: c.days, why: c.status === 'sent' ? `${c.days}-day challenge` : null, kindTone: 'friend' }}
      action={c.status === 'sent' ? <span class="chal-btns"><button class="btn sm secondary" disabled={busy === c.id} onClick={() => act(c, 'decline')}>Decline</button><button class="btn sm primary compete" disabled={busy === c.id} onClick={() => act(c, 'accept')}>Accept</button></span>
        : c.status === 'active' ? <button class="btn sm primary compete" disabled={busy === c.id || c.lastDay === today} onClick={() => act(c, 'checkin')}>{c.lastDay === today ? <><Icon n="check" size={15} sw={2.4} />Checked in</> : 'Check in today'}</button>
        : <span class="chal-done"><Icon n="trophy" size={15} />Completed</span>} />)}</div>}
    {out.length > 0 && <div class="card flush" style={{ marginTop: 12 }}>{out.map(c => <div class="li"><Avatar name={c.user.name} pic={c.user.avatar} size={34} />
      <span class="tx"><b>{c.title}</b><small>To {c.user.name} · {c.status === 'sent' ? 'waiting for them to accept' : c.status === 'done' ? 'completed' : `${c.progress} of ${c.days} days`}</small></span></div>)}</div>}
    <button class="btn secondary block" style={{ marginTop: 12 }} onClick={() => setOpen(true)}><Icon n="userPlus" size={17} />Challenge a friend</button>
    <SendSheet open={open} onClose={sent => { setOpen(false); if (sent) fc.reload(); }} friendsList={fr.data ? fr.data.friends : []} s={s} />
  </>;
}

const JUMP = [['active', 'Active'], ['foryou', 'For you'], ['community', 'Community'], ['friends', 'Friends'], ['soon', 'Coming up'], ['won', 'Completed']];

export default function Challenges() {
  const s = useStore(), ses = useSession(), live = useLive();
  useEffect(() => { const won = settle(); if (won.length) setTimeout(() => celebrate(won.map(c => ({ kind: 'badge', id: 'challenge-won', title: 'Challenge complete', text: c.title, icon: c.icon || 'trophy', xp: c.xp, days: c.days, need: c.need }))), 500); }, [s.updatedAt]);
  const act = activeList(s), sug = suggestions(s), wk = weekly(s), up = upcoming(), won = completedList(s), d = todaysChallenge();
  const jump = id => document.getElementById('ch-' + id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  // #/challenges?s=active opens straight at that section (this tab stays mounted, so listen for each visit)
  useEffect(() => { const go = () => { const m = /^#\/challenges\?s=(\w+)/.exec(location.hash); if (m) { setTimeout(() => jump(m[1]), 120); history.replaceState(null, '', '#/challenges'); } };
    go(); addEventListener('hashchange', go); return () => removeEventListener('hashchange', go); }, []);
  return <div class="page challenges">
    <AppBar title="Challenges" signedIn={!!ses} bell={newActivity(live)} name={ses ? ses.user.name : s.profile.name} />
    <div class="chips scroll jump">{JUMP.map(([k, l]) => <button class="chip" onClick={() => jump(k)}>{l}{k === 'active' && act.length ? ` · ${act.length}` : ''}</button>)}</div>

    <Section title="Active" id="ch-active">
      <div class="chal-list">
        <ChallengeCard big c={{ title: d.title, why: d.why, icon: 'bolt', tag: 'Today · worldwide', xp: 25, target: 1, got: challengeDone(s) ? 1 : 0 }} action={<DailyAction s={s} ses={ses} />} />
        {act.map(c => <ChallengeCard key={c.id} c={{ ...c, tag: 'Your challenge' }} foot={<button class="plain" onClick={() => { leave(c.id); toast('Challenge stopped.'); }}>Stop</button>} />)}
      </div>
      {act.length === 0 && <p class="note">Pick one below. Each one is built from your own plan and goal.</p>}
    </Section>

    <Section title="For you" id="ch-foryou">
      {sug.length === 0 ? <div class="card"><Empty icon="target" title="You’re in all of them" row text="Finish one and new ones appear here." /></div>
        : <div class="chal-list">{sug.map(c => <ChallengeCard key={c.id} c={{ ...c, tag: `${c.days} days · goal ${c.target}`, got: 0, preview: true }}
          action={<button class="btn sm primary" onClick={e => { haptic(10); burst(e.currentTarget, 10); join(c); toast('Challenge started. Good luck.'); }}>Start</button>} />)}</div>}
    </Section>

    <Section title="Community" id="ch-community">
      <ChallengeCard c={{ title: wk.title, why: 'Everyone, this week. Resets on Monday.', icon: 'users', tag: 'This week · everyone', xp: wk.xp, target: wk.target, got: wk.got, left: wk.left, kindTone: 'community' }} />
    </Section>

    <Section title="From friends" id="ch-friends">
      {ses ? <Friends s={s} ses={ses} /> : <div class="card"><Empty icon="users" title="Challenge your friends" text="Create a free account in Settings to send and accept challenges." /></div>}
    </Section>

    <Section title="Coming up" id="ch-soon">
      <div class="card flush">
        <div class="li"><span class="ic"><Icon n="sunrise" size={18} /></span><span class="tx"><b>{up.tomorrow}</b><small>Tomorrow’s worldwide challenge</small></span></div>
        <div class="li"><span class="ic"><Icon n="cal" size={18} /></span><span class="tx"><b>{up.nextWeek}</b><small>Next week’s community challenge</small></span></div>
      </div>
    </Section>

    <Section title="Completed" id="ch-won" action={won.length ? <span class="achieve-ink">{challengeXp(s)} XP earned</span> : null}>
      {won.length === 0 ? <div class="card"><Empty icon="trophy" title="Your wins will live here" row text="Every challenge you finish adds XP and stays on your record." /></div>
        : <div class="card flush">{won.slice(0, 12).map(c => <div class="li"><span class="ic achieve"><Icon n="trophy" size={17} /></span>
          <span class="tx"><b>{c.title}</b><small>{new Date(c.at).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })}</small></span><span class="val achieve-ink">+{c.xp}</span></div>)}</div>}
    </Section>

    {Object.keys((s.ch || {}).ended || {}).length > 0 && <Section title="Ended" id="ch-ended">
      <div class="card flush ch-ended">{Object.values(s.ch.ended).sort((a, b) => b.at - a.at).slice(0, 8).map((c, i) => <div class="li" key={i} style={{ cursor: 'default' }}>
        <span class="ic"><Icon n="clock" size={17} /></span><span class="tx"><b>{c.title}</b><small>Ended {new Date(c.at).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })} · reached {c.got} of {c.target}</small></span><span class="ch-tag">Ended</span></div>)}</div>
      <p class="note">Ended challenges don’t cost you anything. Start one again from For you whenever you’re ready.</p>
    </Section>}
  </div>;
}
