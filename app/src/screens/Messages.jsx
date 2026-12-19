// Messages: private conversations (newest first, unread marked) and group chats.
import { useEffect } from 'preact/hooks';
import { useStore, LEAGUES } from '../store.js';
import { useSession, friends, dmRoom } from '../api.js';
import { AppBar, Section, Icon, Avatar, Empty, Row } from '../ui.jsx';
import { LeagueTag, LeagueBadge } from '../leagues.jsx';
import { useLoad, SkelList, ErrorState, readAt, useReadTick, ago } from '../kit.jsx';
import { useLive, newActivity, refreshLive } from '../live.js';
import { AuthForm } from './Auth.jsx';

export default function Messages() {
  const s = useStore(), ses = useSession(), live = useLive(); useReadTick();
  const fr = useLoad(ses ? 'friends' : '', () => friends());
  useEffect(() => { refreshLive(); }, []);
  const bar = <AppBar back="home" noMsg title="Messages" signedIn={!!ses} bell={newActivity(live)} name={ses ? ses.user.name : s.profile.name} />;
  if (!ses) return <div class="page">{bar}
    <div class="card"><p class="body">Private messages with your friends, the World chat and a lounge for your league. Create a free account to start.</p></div>
    <Section title="Join"><AuthForm /></Section>
  </div>;
  const my = ses.user.league, threads = (live.threads || []).filter(t => !s.blocked.includes(t.user.id));
  const withThread = new Set(threads.map(t => t.user.id));
  const quiet = fr.data ? fr.data.friends.filter(u => !withThread.has(u.id)) : [];
  const roomHref = u => `#/room?r=${dmRoom(ses.user.id, u.id)}&n=${encodeURIComponent(u.name)}`;
  return <div class="page">{bar}
    {fr.data && fr.data.incoming.length > 0 && <a class="card reqbar" href="#/community?t=people"><Icon n="userPlus" size={18} /><span>{fr.data.incoming.length} friend {fr.data.incoming.length === 1 ? 'request' : 'requests'} waiting</span><Icon n="chevR" size={16} /></a>}
    <Section title="Conversations">
      {live.threads === null && !fr.data ? <SkelList n={3} label="Loading conversations" />
        : threads.length === 0 && quiet.length === 0 ? (fr.error ? <ErrorState error={fr.error} onRetry={fr.reload} /> : <div class="card"><Empty icon="msg" title="No conversations yet" text="You can message anyone who’s your friend. Find people in Community → People."><a class="btn primary sm" href="#/community?t=people">Find people</a></Empty></div>)
        : <div class="card flush">
          {threads.map(t => { const unread = !t.lastMine && t.ts > readAt(t.room);
            return <a class={'li thread' + (unread ? ' unread' : '')} href={roomHref(t.user)}>
              <Avatar name={t.user.name} pic={t.user.avatar} size={42} />
              <span class="tx"><b>{t.user.name}</b><small>{t.lastMine ? 'You: ' : ''}{t.last}</small></span>
              <span class="th-meta"><time>{ago(t.ts)}</time>{unread && <i class="udot" aria-label="Unread" />}</span>
            </a>; })}
          {quiet.map(u => <a class="li thread" href={roomHref(u)}><Avatar name={u.name} pic={u.avatar} size={42} /><span class="tx"><b>{u.name}</b><small class="faint">Say hi. You’re friends.</small></span><span class="chev"><Icon n="chevR" size={18} /></span></a>)}
        </div>}
    </Section>
    <Section title="Groups">
      <div class="card flush">
        <Row href="#/room?r=world" icon="globe" title="World" sub="Everyone, every league" />
        <Row href={`#/room?r=league-${my}`} lead={<span class="ic lg-lead"><LeagueBadge l={my} size={28} /></span>} title={`${LEAGUES[my]} lounge`} sub="Your league. Only members post here." />
      </div>
    </Section>
    {my < LEAGUES.length - 1 && <Section title="Lounges above you"><div class="card flush">
      {LEAGUES.map((l, i) => i > my && <Row href={`#/room?r=league-${i}`} lead={<span class="ic lg-lead locked"><LeagueBadge l={i} size={28} /></span>} title={`${l} lounge`} sub="Read only until you reach it" />)}
    </div></Section>}
  </div>;
}
