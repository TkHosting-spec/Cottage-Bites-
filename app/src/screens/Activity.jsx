// Activity (the bell): friend requests, respect on your wins and new messages from the last two weeks,
// plus today's reminders. Opening it marks everything as seen.
import { useEffect } from 'preact/hooks';
import { useStore } from '../store.js';
import { reminders } from '../progress.js';
import { useSession, activity, addFriend, removeFriend, dmRoom, getSession } from '../api.js';
import { Top, Section, Icon, Avatar, toast } from '../ui.jsx';
import { useLoad, optimistic, SkelList, ErrorState, ago, markRead, readAt, dropCache } from '../kit.jsx';
import { refreshLive } from '../live.js';

const WHAT = { request: 'sent you a friend request', respect: 'gave respect to your win', message: 'sent you a message' };

export default function Activity() {
  const s = useStore(), ses = useSession(), rem = reminders(s);
  const { data, error, loading, reload, setData } = useLoad(ses ? 'activity' : '', activity, [ses && ses.token]);
  const seen = readAt('activity');
  useEffect(() => { if (data) { const t = setTimeout(() => { markRead('activity'); refreshLive(); }, 600); return () => clearTimeout(t); } }, [data]);
  const drop = (x) => setData(d => ({ ...d, items: d.items.filter(i => i !== x) }));
  const accept = async x => { try { await optimistic(() => drop(x), () => addFriend({ id: x.user.id }), () => reload()); toast(`You and ${x.user.name} are now friends.`); dropCache('friends'); } catch {} };
  const decline = async x => { try { await optimistic(() => drop(x), () => removeFriend(x.user.id), () => reload()); } catch {} };
  const href = x => x.kind === 'message' ? `#/room?r=${x.room}&n=${encodeURIComponent(x.user.name)}` : x.kind === 'respect' ? '#/community' : `#/u?id=${x.user.id}`;
  const items = data ? data.items : [];
  return <div class="page">
    <Top back="home" title="Activity" />
    {rem.length > 0 && <Section title="Today">
      <div class="card flush">{rem.map(r => <a class="li" href={r.href}><span class="ic"><Icon n={r.icon || 'bell'} /></span><span class="tx"><b style={{ fontWeight: 500 }}>{r.text}</b></span><span class="chev"><Icon n="chevR" size={18} /></span></a>)}</div>
    </Section>}
    <Section title="From people">
      {!ses ? <div class="card"><p class="body">Friend requests, messages and respect on your wins show up here once you have an account.</p><a class="btn secondary sm" style={{ marginTop: 12 }} href="#/settings">Create account</a></div>
        : loading && !data ? <SkelList n={4} />
        : error && !data ? <ErrorState error={error} onRetry={reload} />
        : items.length === 0 ? <div class="card empty"><Icon n="bell" size={26} /><b>All quiet</b><p class="body">When someone adds you, messages you or respects a win you shared, you’ll see it here.</p><a class="btn secondary sm" href="#/community">Find people</a></div>
        : <div class="card flush act-list">{items.map(x => <div class={'li act' + (x.ts > seen ? ' new' : '')}>
            <a class="li-main" href={href(x)}><Avatar name={x.user.name} pic={x.user.avatar} size={40} />
              <span class="tx"><b>{x.user.name} <span class="faint act-what">{WHAT[x.kind]}</span></b>{x.text && <small class="clip">“{x.text}”</small>}</span></a>
            {x.kind === 'request' ? <span class="act-btns"><button class="btn primary xs" onClick={() => accept(x)}>Accept</button><button class="icon-btn sm" aria-label={`Decline ${x.user.name}`} onClick={() => decline(x)}><Icon n="x" size={16} /></button></span>
              : <time class="faint">{ago(x.ts)}</time>}
          </div>)}</div>}
    </Section>
  </div>;
}
