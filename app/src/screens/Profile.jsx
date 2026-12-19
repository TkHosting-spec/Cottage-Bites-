import { shareText } from '../device.js';
// Profiles. Your own (#/profile) and anyone else's (#/u?id=…), laid out the same way:
// who they are → what they're working toward → their numbers → achievements and wins → how to interact.
import { useEffect, useState } from 'preact/hooks';
import { useStore, update, LEAGUES, streaks, keptPct, addWin, delWin } from '../store.js';
import { level, BADGES, timeline } from '../progress.js';
import { useSession, profile, addFriend, removeFriend, dmRoom, saveMe, refreshMe, isPro, errText, checkUsername, changeUsername, pushNow } from '../api.js';
import { AVATARS, FINISHES, unlocked, lessonsPassed, parsePic, joinPic, picNeedsPro, avatarOf } from '../avatars.js';
import { Banner, BANNERS, FREE_BANNERS, bannerId } from '../banners.jsx';
import { Top, Section, Icon, Avatar, Sheet, toast, Spin, IconButton } from '../ui.jsx';
import { LeagueTag, LeagueBadge } from '../leagues.jsx';
import { useLoad, optimistic, SkelCard, ErrorState, ago, dropCache } from '../kit.jsx';
import { Medal } from '../celebrate.jsx';

const since = t => new Date(t).toLocaleDateString(undefined, { month: 'long', year: 'numeric' });

function Header({ name, handle, theme, league, pro, bio, goal, verified, pic, children }) {
  return <>
    <Banner id={theme} cls="pf-banner" />
    <div class="pf-head">
      <span class="pf-av"><Avatar name={name} pic={pic} size={84} me /></span>
      <h1 class="pf-name">{name}{verified && <span class="pf-ok" title="Email confirmed"><Icon n="check" size={12} sw={3} /></span>}</h1>
      <p class="pf-handle">{handle && <>@{handle} · </>}{league != null && <LeagueTag l={league} suffix=" league" />}{pro && <span class="badge pro" style={{ marginLeft: 6 }}>Pro</span>}</p>
      {bio && <p class="pf-bio">{bio}</p>}
      {goal && <p class="pf-goal"><Icon n="target" size={14} /><span class="pf-gl">Working toward</span><b>{goal}</b></p>}
      {children}
    </div>
  </>;
}
const Stats = ({ items }) => <div class="pf-stats">{items.map(([v, l]) => <div><b>{v}</b><span>{l}</span></div>)}</div>;

// ---------- edit your public profile
const fmtDay = t => new Date(t).toLocaleDateString(undefined, { day: 'numeric', month: 'long' });
function UsernameField({ u, value, setValue, status }) {
  const wait = u && u.renameAt > Date.now();
  return <label class="field"><span>Username <small class="faint">{wait ? `you can change it again on ${fmtDay(u.renameAt)}` : 'can be changed once every 2 weeks'}</small></span>
    <div class="un-wrap"><span class="un-at">@</span><input class="input un-in" maxLength={20} value={value} disabled={wait} autocapitalize="off" autocorrect="off" spellcheck={false}
      onInput={e => setValue(e.currentTarget.value.replace(/[^A-Za-z0-9_]/g, ''))} aria-describedby="un-msg" /></div>
    <small id="un-msg" class={'un-msg ' + (status.ok === false ? 'bad' : status.ok ? 'good' : '')} aria-live="polite">{status.text}</small></label>;
}
// Banner picker: a live preview on top, then the two free banners and the eight living Pro ones.
// Profile picture: a live preview, objects (free, earned by lessons, Pro) and colour finishes (Pro). Free users can try Pro looks in the preview.
function AvatarPicker({ s, pro, pic, setPic, label, onClose }) {
  const { obj, fin } = parsePic(pic), passed = lessonsPassed(s), cur = avatarOf(obj), curFin = FINISHES.find(f => f.id === fin);
  const locked = !pro && picNeedsPro(pic);
  const setObj = o => setPic(joinPic(o, fin)), setFin = f => setPic(joinPic(obj, f));
  const Opt = ({ a }) => { const earnedOk = !a || unlocked(a, s), on = obj === (a ? a.id : null), isPro = a && a.pro;
    return <button type="button" role="radio" aria-checked={on} class={'av-opt' + (on ? ' on' : '') + (a && !earnedOk ? ' locked' : '')}
      onClick={() => a && !earnedOk ? toast(`Pass ${a.lessons} lesson${a.lessons > 1 ? 's' : ''} to unlock the ${a.name.toLowerCase()} (${passed}/${a.lessons}).`) : setObj(a ? a.id : null)}>
      <Avatar name={label} pic={joinPic(a ? a.id : null, fin)} size={46} />
      {a && !earnedOk && <i class="av-lock"><Icon n="lock" size={11} sw={2.2} /></i>}{isPro && !pro && <i class="av-pro">PRO</i>}
      <small>{a ? (earnedOk ? a.name : `${passed}/${a.lessons}`) : 'Initials'}</small></button>; };
  return <div class="field"><span>Profile picture</span>
    <div class={'av-preview' + (locked ? ' locked' : '')}>
      <Avatar name={label} pic={pic} size={78} me />
      <div class="avp-t"><b>{cur ? cur.name : 'Initials'}</b><small>{curFin.name}{curFin.live ? ' · animated' : ''}</small></div>
      {locked && <a class="bn-pv-lock av-pv-lock" href="#/plans" onClick={onClose}><span class="badge pro">Pro</span>Preview · Unlock</a>}
    </div>
    <div class="bn-group-h"><b>Pictures</b><small>{passed < 20 ? 'Pass lessons to earn 4 more' : 'All lesson pictures earned'}</small></div>
    <div class="av-grid" role="radiogroup" aria-label="Profile picture">
      <Opt a={null} />{AVATARS.filter(a => !a.pro).map(a => <Opt a={a} />)}
    </div>
    <div class="bn-group-h pro"><b><span class="badge pro">Pro</span> Exclusive pictures</b><small>8 designs</small></div>
    <div class="av-grid" role="radiogroup" aria-label="Pro pictures">{AVATARS.filter(a => a.pro).map(a => <Opt a={a} />)}</div>
    <div class="bn-group-h pro"><b><span class="badge pro">Pro</span> Colours &amp; finishes</b><small>Works on any picture</small></div>
    <div class="fin-row" role="radiogroup" aria-label="Colour finish">{FINISHES.map(f =>
      <button type="button" role="radio" aria-checked={fin === f.id} class={'fin-opt' + (fin === f.id ? ' on' : '')} onClick={() => setFin(f.id)}>
        <span class={'fin-sw' + (f.id !== 'classic' ? ' fin fin-' + f.id : '')} />{f.pro && !pro && <i class="fin-lock"><Icon n="lock" size={9} sw={2.4} /></i>}<small>{f.name}</small></button>)}</div>
  </div>;
}

function BannerPicker({ pro, theme, setTheme, onClose }) {
  const [peek, setPeek] = useState(null), shown = peek || theme, info = BANNERS.find(b => b.id === shown), locked = !pro && !info.free;
  const pick = b => { if (!pro && !b.free) { setPeek(b.id); return; } setPeek(null); setTheme(b.id); };
  const Tile = ({ b }) => { const lock = !pro && !b.free, on = theme === b.id && !peek, pv = peek === b.id;
    return <button type="button" class={'bnt' + (on ? ' on' : '') + (pv ? ' peek' : '') + (b.free ? ' free' : ' pro')} aria-pressed={on} aria-label={`${b.name}${lock ? ', Pro banner, tap to preview' : ''}`} onClick={() => pick(b)}>
      <Banner id={b.id} still={!(on || pv)} cls="bnt-art" />
      <span class="bnt-meta"><b>{b.name}</b>{lock ? <i class="bnt-lock"><Icon n="lock" size={10} sw={2.4} /></i> : on ? <i class="bnt-ok"><Icon n="check" size={11} sw={3} /></i> : null}</span></button>; };
  return <div class="field"><span>Profile banner</span>
    <div class={'bn-preview' + (locked ? ' locked' : '')}>
      <Banner id={shown} />
      <div class="bn-pv-cap"><b>{info.name}</b><small>{info.tag}</small></div>
      {locked && <a class="bn-pv-lock" href="#/plans" onClick={onClose}><span class="badge pro">Pro</span>Preview · Unlock all 8</a>}
    </div>
    <div class="bn-group-h"><b>Free</b><small>Plain colours</small></div>
    <div class="bn-tiles">{BANNERS.filter(b => b.free).map(b => <Tile b={b} />)}</div>
    <div class="bn-group-h pro"><b><span class="badge pro">Pro</span> Living banners</b><small>Animated art, 8 designs</small></div>
    <div class="bn-tiles">{BANNERS.filter(b => !b.free).map(b => <Tile b={b} />)}</div>
  </div>;
}

function EditSheet({ open, onClose }) {
  const s = useStore(), ses = useSession(), u = ses && ses.user, pro = isPro();
  const [bio, setBio] = useState(''), [goal, setGoal] = useState(''), [show, setShow] = useState(true), [theme, setTheme] = useState('night'), [busy, setBusy] = useState(false);
  const [name, setName] = useState(''), [handle, setHandle] = useState(''), [pic, setPic] = useState(null), [st, setSt] = useState({});
  const passed = lessonsPassed(s);
  useEffect(() => { if (open) { setBio((u && u.bio) || ''); setGoal(s.profile.goal || ''); setShow(!u || u.showGoal !== false); setTheme(bannerId(s.theme));
    setName((u && u.fullName) || s.profile.name || ''); setHandle(u ? u.name : ''); setPic(u ? u.avatar || null : s.avatar || null); setSt({}); } }, [open]);
  // live check: is the username free?
  useEffect(() => {
    if (!open || !u) return;
    const h = handle.trim();
    if (h === u.name) { setSt({}); return; }
    if (!/^[A-Za-z0-9_]{3,20}$/.test(h)) { setSt({ ok: false, text: '3 to 20 letters, numbers or underscores.' }); return; }
    setSt({ text: 'Checking…' });
    const t = setTimeout(async () => { try { const r = await checkUsername(h); setSt(r.ok ? { ok: true, text: `@${h} is available.` } : { ok: false, text: r.reason === 'username_taken' ? `@${h} is taken. Try another one.` : '3 to 20 letters, numbers or underscores.' }); } catch { setSt({}); } }, 400);
    return () => clearTimeout(t);
  }, [handle, open]);
  const save = async () => {
    const nm = name.trim().replace(/\s+/g, ' ');
    if (nm.length < 1) { toast('Type your name.'); return; }
    if (u && handle !== u.name && st.ok === false) { toast(st.text); return; }
    setBusy(true);
    const okTheme = pro || FREE_BANNERS.includes(theme);
    const okPic = pro || !picNeedsPro(pic), savePic = okPic ? pic : (u ? u.avatar || null : s.avatar || null);
    update(d => { d.profile.goal = goal.trim(); d.profile.name = nm; d.avatar = savePic; if (okTheme) d.theme = theme; });
    try {
      if (ses) {
        if (savePic && (avatarOf(savePic) || {}).lessons) await pushNow();   // the server checks earned pictures against saved lessons
        await saveMe({ bio: bio.trim(), goal: goal.trim(), showGoal: show, fullName: nm, avatar: savePic, ...(okTheme ? { theme } : {}) });
        if (handle !== u.name) await changeUsername(handle);
        await refreshMe(); dropCache('profile:');
      }
      toast(okPic ? 'Profile saved.' : 'Saved. Pro pictures and finishes need Pro, so your picture stayed the same.'); onClose();
    } catch (e) { toast(e && e.code === 'username_cooldown' && e.data && e.data.renameAt ? `You can change your username again on ${fmtDay(e.data.renameAt)}.` : errText(e)); }
    finally { setBusy(false); }
  };
  return <Sheet open={open} onClose={onClose} title="Edit profile">
    <AvatarPicker s={s} pro={pro} pic={pic} setPic={setPic} label={name || (u && u.name) || 'Me'} onClose={onClose} />
    <label class="field"><span>Your name <small class="faint">only you see this · change it any time</small></span><input class="input" maxLength={80} value={name} onInput={e => setName(e.currentTarget.value)} placeholder="Your name" autocomplete="name" /></label>
    {ses && <UsernameField u={u} value={handle} setValue={setHandle} status={st} />}
    {ses && <label class="field"><span>Bio <small class="faint">{bio.length}/160</small></span><textarea class="input" rows={3} maxLength={160} value={bio} onInput={e => setBio(e.currentTarget.value)} placeholder="Who you are and what you’re building. No links." style={{ height: 'auto', padding: 14, resize: 'none' }} /></label>}
    <label class="field"><span>Goal shown on your profile</span><input class="input" maxLength={120} value={goal} onInput={e => setGoal(e.currentTarget.value)} placeholder="e.g. Launch my store by June" /></label>
    {ses && <label class="toggle"><input type="checkbox" checked={show} onChange={e => setShow(e.currentTarget.checked)} /><span class="tg" /><span><b>Show my goal to others</b><small>When off, only you can see it.</small></span></label>}
    <BannerPicker pro={pro} theme={theme} setTheme={setTheme} onClose={onClose} />
    <p class="note">Your name and email are never shown to other people. Others see your username and profile picture.</p>
    <button class="btn primary block" style={{ marginTop: 10 }} disabled={busy} onClick={save}>{busy ? <><Spin />Saving</> : 'Save changes'}</button>
  </Sheet>;
}

export function MyProfile() {
  const s = useStore(), ses = useSession(), st = streaks(s), L = level(s), got = s.badges || {}, u = ses && ses.user;
  const [edit, setEdit] = useState(false), [winOpen, setWinOpen] = useState(false), [win, setWin] = useState('');
  const earned = BADGES.filter(b => got[b[0]]).sort((a, b) => got[b[0]] - got[a[0]]);
  const ms = s.milestones || [], next = ms.find(m => !m.done), tl = timeline(s).slice(0, 4);
  const name = u ? u.name : s.profile.name || 'You';
  return <div class="page pf">
    <Top back="home" title="" />
    <Header name={name} pic={u ? u.avatar : s.avatar} handle={u && u.name} theme={isPro() || FREE_BANNERS.includes(bannerId(s.theme)) ? s.theme : 'night'} league={u ? u.league : null} pro={u && u.pro} bio={u && u.bio} verified={u && u.verified}>
      <div class="pf-btns"><button class="btn secondary sm" onClick={() => setEdit(true)}><Icon n="edit" size={15} />Edit profile</button>
        <a class="btn secondary sm" href="#/settings"><Icon n="gear" size={15} />Settings</a>
        <IconButton icon="share" label="Share my goal" cls="pf-share" onClick={() => { const g = s.profile.goal || s.profile.dream; shareText({ title: 'Proof', text: g ? `I’m working toward this: “${g}”. Tracking it daily on Proof.` : 'I’m tracking my goals daily on Proof.' }); }} /></div>
      {!u && <p class="note" style={{ textAlign: 'center' }}>Only on this phone. <a href="#/settings">Create an account</a> to save it and join the community.</p>}
    </Header>
    <Stats items={[[st.current, 'Day streak'], [st.best, 'Best streak'], [keptPct(s) != null ? keptPct(s) + '%' : '–', '30-day score'], [L.n, 'Level']]} />

    {(s.profile.goal || next) && <Section title="Working toward"><a class="card pf-toward" href="#/goals">
      {s.profile.goal && <b>{s.profile.goal}</b>}
      {ms.length > 0 && <><span class="pbar" style={{ marginTop: 10 }}><b style={{ width: Math.round(ms.filter(m => m.done).length / ms.length * 100) + '%' }} /></span>
        <small>{ms.filter(m => m.done).length} of {ms.length} stepping stones{next ? ` · next: ${next.title}` : ''}</small></>}
    </a></Section>}

    <Section title="Achievements" action={<a href="#/badges">All {BADGES.length}</a>}>
      <a class="card level" href="#/badges"><Medal n={L.n} size={50} /><span class="tx"><b>Level {L.n} · {L.title}</b><small>{L.toNext.toLocaleString()} XP to level {L.n + 1}</small><span class="pbar" style={{ marginTop: 10 }}><b style={{ width: Math.round(L.into / L.span * 100) + '%' }} /></span></span></a>
      {earned.length > 0 ? <div class="medals">{earned.slice(0, 8).map(b => <span class="md" title={b[1]}><Medal id={b[0]} icon={b[3]} size={50} /><small>{b[1]}</small></span>)}</div>
        : <p class="note" style={{ margin: '10px 4px 0' }}>Your first medal comes from finishing a lesson or a daily action.</p>}
    </Section>

    <Section title="Showcase" action={<button onClick={() => setWinOpen(true)}><Icon n="plus" size={14} /> Add a win</button>}>
      {s.wins.length === 0 ? <div class="card"><p class="body">Wins you log or share show up here: first sale, 30-day streak, anything you’re proud of.</p></div>
        : <div class="card flush">{s.wins.slice(0, 6).map(w => <div class="li"><span class="ic"><Icon n="trophy" /></span><span class="tx"><b>{w.text}</b><small>{new Date(w.ts).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })}{w.shared ? ' · shared' : ''}</small></span>
          <button class="icon-btn sm" aria-label={`Remove “${w.text}”`} onClick={() => { if (confirm('Remove this win from your showcase?')) delWin(w.id); }}><Icon n="x" size={15} /></button></div>)}</div>}
    </Section>

    {tl.length > 0 && <Section title="Recent growth" action={<a href="#/goals?t=progress">Timeline</a>}>
      <ol class="tline">{tl.map(e => <li><span class="tl-ic"><Icon n={e.icon} size={15} /></span><span class="tx"><b>{e.title}</b>{e.text && <small>{e.text}</small>}</span><time>{ago(e.ts)}</time></li>)}</ol>
    </Section>}
    <p class="note" style={{ textAlign: 'center', marginTop: 22 }}>{u ? `Member since ${since(s.createdAt)} · #${u.id.toLocaleString()}` : `Started ${since(s.createdAt)}`}</p>

    <EditSheet open={edit} onClose={() => setEdit(false)} />
    <Sheet open={winOpen} onClose={() => setWinOpen(false)} title="Add a win">
      <input class="input" autoFocus maxLength={120} value={win} onInput={e => setWin(e.currentTarget.value)} placeholder="e.g. First sale" />
      <button class="btn primary block" style={{ marginTop: 14 }} disabled={!win.trim()} onClick={() => { addWin(win.trim()); setWin(''); setWinOpen(false); toast('Added to your showcase.'); }}>Add</button>
    </Sheet>
  </div>;
}

export function UserProfile() {
  const s = useStore(), ses = useSession();
  const id = +(new URLSearchParams(location.hash.split('?')[1] || '').get('id') || 0);
  const { data: p, error, reload, setData } = useLoad(ses && id ? 'profile:' + id : '', () => profile(id), [id]);
  const [more, setMore] = useState(false);
  if (!ses) return <div class="page"><Top back="community" title="Profile" /><div class="card"><p class="body">Create a free account to see people’s profiles.</p><a class="btn primary sm" href="#/settings" style={{ marginTop: 12 }}>Create account</a></div></div>;
  if (ses && id === ses.user.id) { location.replace('#/profile'); return null; }
  if (error && !p) return <div class="page"><Top back="community" title="Profile" /><ErrorState error={error} onRetry={reload} /></div>;
  if (!p) return <div class="page"><Top back="community" title="" /><div class="pf-banner skel" /><div style={{ height: 70 }} /><SkelCard lines={2} /><div style={{ height: 12 }} /><SkelCard lines={3} /></div>;
  const blocked = s.blocked.includes(p.id);
  const setF = f => setData(o => ({ ...o, friend: f }));
  const add = async () => { const was = p.friend; try { const r = await optimistic(() => setF(was === 'received' ? 'friends' : 'sent'), () => addFriend({ id: p.id }), () => setF(was)); setF(r.status); toast(r.status === 'friends' ? `You and ${p.name} are now friends.` : 'Friend request sent.'); dropCache('friends'); } catch {} };
  const unfriend = async () => { if (!confirm(`Remove ${p.name} from your friends?`)) return; const was = p.friend; try { await optimistic(() => setF('none'), () => removeFriend(p.id), () => setF(was)); dropCache('friends'); } catch {} setMore(false); };
  const c = p.counts || {};
  return <div class="page pf">
    <Top back="community" title="" action={<button class="icon-btn" aria-label="More options" onClick={() => setMore(true)}><Icon n="more" size={20} /></button>} />
    <Header name={p.name} pic={p.avatar} handle={p.name} theme={p.theme} league={p.league} pro={p.pro} bio={p.bio} goal={p.goal} verified={p.verified}>
      <div class="pf-btns">
        {p.friend === 'friends' ? <a class="btn primary sm" href={`#/room?r=${dmRoom(ses.user.id, p.id)}&n=${encodeURIComponent(p.name)}`}><Icon n="msg" size={15} />Message</a>
          : <button class="btn primary sm" disabled={p.friend === 'sent'} onClick={add}><Icon n="userPlus" size={15} />{p.friend === 'sent' ? 'Request sent' : p.friend === 'received' ? 'Accept request' : 'Add friend'}</button>}
        {p.friend === 'friends' && <span class="tag"><Icon n="check" size={13} />Friends</span>}
      </div>
    </Header>
    {blocked && <div class="card alert" style={{ marginTop: 12 }}><p class="body">You’ve blocked {p.name}. You won’t see their posts or messages.</p></div>}
    <Stats items={[[p.streak, 'Day streak'], [p.best, 'Best streak'], [p.integrity + '%', 'Avg score'], [p.weekStars, 'Points this week']]} />
    <div class="pf-counts"><span><b>{c.friends || 0}</b> friends</span><span><b>{c.posts || 0}</b> wins shared</span><span><b>{c.respects || 0}</b> respect received</span></div>
    <Section title="Showcase">{p.wins && p.wins.length ? <div class="card flush">{p.wins.map(w => <div class="li"><span class="ic"><Icon n="trophy" /></span><span class="tx"><b>{w.text}</b><small>{ago(w.ts)}{w.respects ? ` · ${w.respects} respect` : ''}</small></span></div>)}</div>
      : <div class="card"><p class="body">{p.name} hasn’t shared a win yet.</p></div>}</Section>
    <p class="note" style={{ textAlign: 'center', marginTop: 22 }}>Member since {since(p.since)}</p>
    <Sheet open={more} onClose={() => setMore(false)} title={p.name}>
      <div class="card flush">
        {p.friend === 'friends' && <button class="li" onClick={unfriend}><span class="ic"><Icon n="users" /></span><span class="tx"><b>Remove friend</b><small>You can add each other again later</small></span></button>}
        <a class="li" href={`#/report?k=safety&s=${encodeURIComponent('Profile: ' + p.name)}`} onClick={() => setMore(false)}><span class="ic"><Icon n="flag" /></span><span class="tx"><b>Report {p.name}</b><small>Harassment, spam, impersonation or anything unsafe</small></span><span class="chev"><Icon n="chevR" size={18} /></span></a>
        <button class="li danger" onClick={() => { update(d => { d.blocked = blocked ? d.blocked.filter(x => x !== p.id) : [...d.blocked, p.id]; }); toast(blocked ? 'Unblocked.' : `Blocked ${p.name}.`); setMore(false); }}><span class="ic"><Icon n="lock" /></span><span class="tx"><b>{blocked ? 'Unblock' : 'Block'} {p.name}</b><small>{blocked ? 'See their posts and messages again' : 'Hide their posts and messages'}</small></span></button>
      </div>
    </Sheet>
  </div>;
}
