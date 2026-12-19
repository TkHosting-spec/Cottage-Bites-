import { useEffect, useRef, useState } from 'preact/hooks';
import { Sky, installPointerLight } from './fx.jsx';
import { useStore } from './store.js';
import { Nav, Toaster } from './ui.jsx';
import { Boundary, NetBanner } from './kit.jsx';
import { useLive, unreadMessages, newActivity, syncAppBadge } from './live.js';
import Onboard from './screens/Onboard.jsx';
import Opening from './screens/Opening.jsx';
import Plan from './screens/Plan.jsx';
import Mentor from './screens/Mentor.jsx';
import Library from './screens/Library.jsx';
import Call from './screens/Call.jsx';
import Room from './screens/Chat.jsx';
import { Plans } from './screens/Me.jsx';
import Goals from './screens/Goals.jsx';
import Community from './screens/Community.jsx';
import Messages from './screens/Messages.jsx';
import { MyProfile, UserProfile } from './screens/Profile.jsx';
import Settings from './screens/Settings.jsx';
import Activity from './screens/Activity.jsx';
import { LegalDoc, Report } from './screens/Legal.jsx';
import Lesson from './screens/Lesson.jsx';
import Review from './screens/Review.jsx';
import Story from './screens/Story.jsx';
import Home from './screens/Home.jsx';
import Badges from './screens/Badges.jsx';
import { Arrival } from './screens/Opening.jsx';
import { AuthLink } from './screens/Auth.jsx';
import { startAutoSync } from './api.js';
import { Celebrations, celebrate } from './celebrate.jsx';
import { collect } from './progress.js';
import { dk, update } from './store.js';

// route: [screen, tab it belongs to, is a tab root]. Five tabs; everything else is a page pushed on top of one.
const ROUTES = {
  home: [Home, 'home', 1], goals: [Goals, 'goals', 1], mentor: [Mentor, 'mentor', 1], community: [Community, 'community', 1], messages: [Messages, 'messages', 1],
  plan: [Plan, 'goals'], lesson: [Lesson, 'goals'], story: [Story, 'goals'],
  mentors: [Library, 'mentor'], call: [Call, 'mentor'],
  u: [UserProfile, 'community'], room: [Room, 'messages'],
  profile: [MyProfile, 'home'], badges: [Badges, 'home'], activity: [Activity, 'home'],
  settings: [Settings, 'home'], plans: [Plans, 'home'], review: [Review, 'home'], legal: [LegalDoc, 'home'], report: [Report, 'home']
};
// old addresses (bookmarks, links in emails, installed shortcuts) keep working
const ALIAS = { '': 'home', drill: 'lesson', today: 'home', sky: 'home', score: 'goals', learn: 'goals', league: 'community', leagues: 'community', social: 'community', chat: 'messages', you: 'profile', me: 'profile' };
const read = () => { const r = location.hash.replace(/^#\/?/, '').split('?')[0]; return ALIAS[r] ?? (ROUTES[r] ? r : 'home'); };
const NO_NAV = new Set(['call', 'lesson', 'room']);

export function App() {
  const s = useStore(), live = useLive();
  const [route, setRoute] = useState(read());
  // the address a screen was opened with; screens may tidy the address bar (replaceState) without being remounted
  const [opened, setOpened] = useState(location.hash);
  const unread = unreadMessages(live), fresh = newActivity(live);
  useEffect(() => { syncAppBadge(unread + fresh); }, [unread, fresh]);
  const prev = useRef(route), tx = useRef('tx-tab');
  if (prev.current !== route) { const a = ROUTES[prev.current], b = ROUTES[route]; tx.current = !b[2] ? 'tx-push' : !a[2] && a[1] === b[1] ? 'tx-pop' : 'tx-tab'; prev.current = route; }
  const [opening, setOpening] = useState(() => { try { return localStorage.getItem('proof.noOpening') !== '1'; } catch { return true; } });  // flag only used by automated tests
  useEffect(() => { installPointerLight(); startAutoSync(); }, []);
  const [, bump] = useState(0);
  useEffect(() => { const f = () => { setRoute(read()); setOpened(location.hash); bump(x => x + 1); scrollTo(0, 0); }; addEventListener('hashchange', f); return () => removeEventListener('hashchange', f); }, []);
  const [arrive, setArrive] = useState(false);
  // milestones: check after changes settle, celebrate each new one once
  useEffect(() => { if (!s.onboarded || opening || arrive) return; const t = setTimeout(() => celebrate(collect()), 1200); return () => clearTimeout(t); }, [s.updatedAt, opening, arrive]);
  const link = /^#\/(verify|reset)\?/.exec(location.hash);
  if (link) return <><Sky /><div class="shell"><main class="tx-tab"><AuthLink kind={link[1]} onClose={() => { setRoute(read()); bump(x => x + 1); }} /></main><Toaster /></div></>;
  if (opening) return <><Sky /><Opening onDone={() => { setOpening(false); if (s.onboarded && s.lastArrival !== dk()) setArrive(true); }} /></>;
  if (arrive) return <><Sky /><Arrival onDone={() => { update(d => { d.lastArrival = dk(); }, { touch: false }); setArrive(false); location.hash = '#/home'; }} /></>;
  if (!s.onboarded) return <><Sky /><div class="shell"><NetBanner /><main class="tx-tab"><Onboard /></main><Toaster /></div></>;
  const [Screen, tab] = ROUTES[route];
  return <><Sky /><div class="shell">
    <NetBanner />
    <main class={tx.current} key={route + opened}><Boundary key={route}><Screen /></Boundary></main>
    {!NO_NAV.has(route) && <Nav tab={tab} badges={{ messages: unread }} />}
    <Toaster />
    <Celebrations />
  </div></>;
}
