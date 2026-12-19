import { Snow } from './xmas.jsx';
import { xmas } from './season.js';
try { document.documentElement.classList.toggle('xmas', !!xmas()); } catch {}
import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { Sky, installPointerLight } from './fx.jsx';
import { useStore } from './store.js';
import { Nav, Toaster, setUnreadMsgs, goBack } from './ui.jsx';
import { Boundary, NetBanner } from './kit.jsx';
import { useLive, unreadMessages, newActivity, syncAppBadge } from './live.js';
import Onboard from './screens/Onboard.jsx';
import Opening from './screens/Opening.jsx';
import { BannerDefs } from './banners.jsx';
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
import Help from './screens/Help.jsx';
import { Streak, Xp } from './screens/Progress.jsx';
import Lesson from './screens/Lesson.jsx';
import Review from './screens/Review.jsx';
import Story from './screens/Story.jsx';
import Home from './screens/Home.jsx';
import Challenges from './screens/Challenges.jsx';
import Badges from './screens/Badges.jsx';
import { Arrival } from './screens/Opening.jsx';
import { AuthLink } from './screens/Auth.jsx';
import { startAutoSync } from './api.js';
import { Celebrations, celebrate } from './celebrate.jsx';
import { collect } from './progress.js';
import { dk, update } from './store.js';
import { InstallGate, shouldOfferInstall } from './install.jsx';

// route: [screen, tab it belongs to, is a tab root]. Five tabs; everything else is a page pushed on top of one.
// Messages opens from the envelope in every app bar (with an unread count), so it is a page, not a tab.
const ROUTES = {
  home: [Home, 'home', 1], goals: [Goals, 'home', 1], mentor: [Mentor, 'mentor', 1], community: [Community, 'community', 1], challenges: [Challenges, 'challenges', 1],
  messages: [Messages, 'home'],
  plan: [Plan, 'home'], lesson: [Lesson, 'home'], story: [Story, 'home'],
  mentors: [Library, 'mentor'], call: [Call, 'mentor'],
  u: [UserProfile, 'community'], room: [Room, 'home'],
  profile: [MyProfile, 'home'], badges: [Badges, 'home'], activity: [Activity, 'home'],
  settings: [Settings, 'home'], plans: [Plans, 'home'], review: [Review, 'home'], legal: [LegalDoc, 'home'], report: [Report, 'home'], help: [Help, 'home'], streak: [Streak, 'home'], xp: [Xp, 'home']
};
// old addresses (bookmarks, links in emails, installed shortcuts) keep working
const ALIAS = { '': 'home', challenge: 'challenges', drill: 'lesson', today: 'home', sky: 'home', score: 'goals', learn: 'goals', league: 'community', leagues: 'community', social: 'community', chat: 'messages', you: 'profile', me: 'profile' };
const read = () => { const r = location.hash.replace(/^#\/?/, '').split('?')[0]; return ALIAS[r] ?? (ROUTES[r] ? r : 'home'); };
const NO_NAV = new Set(['call', 'lesson', 'room']);

export function App() {
  const s = useStore(), live = useLive();
  const [route, setRoute] = useState(read());
  // the address a screen was opened with; screens may tidy the address bar (replaceState) without being remounted
  const [opened, setOpened] = useState(location.hash);
  const unread = unreadMessages(live), fresh = newActivity(live);
  useEffect(() => { syncAppBadge(unread + fresh); setUnreadMsgs(unread); }, [unread, fresh]);
  const prev = useRef(route), tx = useRef('tx-tab');
  if (prev.current !== route) { const a = ROUTES[prev.current], b = ROUTES[route]; tx.current = !b[2] ? 'tx-push' : !a[2] && a[1] === b[1] ? 'tx-pop' : 'tx-tab'; prev.current = route; }
  // Tabs stay alive once opened: switching back shows the same screen, data and scroll position instantly,
  // with no rebuild and no reload. Pages pushed on top (profiles, settings, rooms) are built fresh each time.
  const alive = useRef(new Set()), scrolls = useRef({}), last = useRef(route);
  if (ROUTES[route][2]) alive.current.add(route);
  // the quote shows once when the app is opened, never again on a refresh (sessionStorage survives reloads, not a fresh launch)
  const [opening, setOpening] = useState(() => { try { return localStorage.getItem('proof.noOpening') !== '1' && sessionStorage.getItem('proof.opened') !== '1'; } catch { return true; } });  // flag only used by automated tests
  useEffect(() => { installPointerLight(); startAutoSync(); }, []);
  // one rAF-throttled scroll listener drives the compact bars (--sc: 0 at the top, 1 once the large title has gone)
  useEffect(() => { let q = 0; const root = document.documentElement;
    const f = () => { if (q) return; q = requestAnimationFrame(() => { q = 0; root.style.setProperty('--sc', Math.min(1, Math.max(0, (scrollY - 18) / 42)).toFixed(2)); }); };
    addEventListener('scroll', f, { passive: true }); f(); return () => removeEventListener('scroll', f); }, []);
  // swipe from the left edge to go back on pushed screens, like a native app
  const routeRef = useRef(route); routeRef.current = route;
  useEffect(() => {
    let st = null;
    const pushed = () => document.querySelector('.shell>main:not(.tabroot)');
    const down = e => { const t = e.touches[0], r = ROUTES[routeRef.current]; if (e.touches.length !== 1 || t.clientX > 24 || !r || r[2] || NO_NAV.has(routeRef.current)) return; const el = pushed(); if (el) st = { x: t.clientX, y: t.clientY, el, dx: 0, t: Date.now(), on: false }; };
    const move = e => { if (!st) return; const t = e.touches[0], dx = t.clientX - st.x, dy = t.clientY - st.y;
      if (!st.on) { if (Math.abs(dy) > 12 && Math.abs(dy) > dx) { st = null; return; } if (dx < 10) return; st.on = true; st.el.style.transition = 'none'; st.el.style.animation = 'none'; }
      st.dx = Math.max(0, dx); st.el.style.transform = `translate3d(${st.dx}px,0,0)`; st.el.style.opacity = String(1 - Math.min(.5, st.dx / innerWidth)); };
    const up = () => { if (!st) return; const { el, dx, t, on } = st; st = null; if (!on) return;
      const go = dx > innerWidth * .33 || (dx > 50 && dx / (Date.now() - t) > .5);
      el.style.transition = 'transform .22s cubic-bezier(.2,.8,.2,1),opacity .22s';
      if (go) { el.style.transform = 'translate3d(100%,0,0)'; el.style.opacity = '0'; setTimeout(() => goBack(ROUTES[routeRef.current][1])(), 160); }
      else { el.style.transform = ''; el.style.opacity = ''; } };
    addEventListener('touchstart', down, { passive: true }); addEventListener('touchmove', move, { passive: true }); addEventListener('touchend', up); addEventListener('touchcancel', up);
    return () => { removeEventListener('touchstart', down); removeEventListener('touchmove', move); removeEventListener('touchend', up); removeEventListener('touchcancel', up); };
  }, []);
  const [, bump] = useState(0);
  useEffect(() => { const f = () => { scrolls.current[last.current] = scrollY; setRoute(read()); setOpened(location.hash); bump(x => x + 1); }; addEventListener('hashchange', f); return () => removeEventListener('hashchange', f); }, []);
  // a tab comes back where you left it; a page opens at the top
  useLayoutEffect(() => { if (last.current === route) return; last.current = route; scrollTo(0, ROUTES[route][2] ? scrolls.current[route] || 0 : 0); }, [route, opened]);
  const [arrive, setArrive] = useState(false);
  // opened from a link on a phone browser: offer to install first (one tap on Android, two-tap guide on iPhone)
  const [gate, setGate] = useState(shouldOfferInstall);
  // milestones: check after changes settle, celebrate each new one once
  useEffect(() => { if (!s.onboarded || opening || arrive) return; const t = setTimeout(() => celebrate(collect()), 1200); return () => clearTimeout(t); }, [s.updatedAt, opening, arrive]);
  const link = /^#\/(verify|reset)\?/.exec(location.hash);
  if (link) return <><Sky /><Snow /><div class="shell"><main class="tx-tab"><AuthLink kind={link[1]} onClose={() => { setRoute(read()); bump(x => x + 1); }} /></main><Toaster /></div></>;
  if (gate) return <><Sky /><Snow /><InstallGate onSkip={() => setGate(false)} /></>;
  if (opening) return <><Sky /><Snow /><Opening onDone={() => { try { sessionStorage.setItem('proof.opened', '1'); } catch {} setOpening(false); if (s.onboarded && s.lastArrival !== dk()) setArrive(true); }} /></>;
  if (arrive) return <><Sky /><Snow /><Arrival onDone={() => { update(d => { d.lastArrival = dk(); }, { touch: false }); setArrive(false); location.hash = '#/home'; }} /></>;
  if (!s.onboarded) return <><Sky /><Snow /><div class="shell"><NetBanner /><main class="tx-tab"><Onboard /></main><Toaster /></div></>;
  const [Screen, tab] = ROUTES[route];
  return <><Sky /><Snow /><BannerDefs /><div class="topscrim" aria-hidden="true" /><div class="shell">
    <NetBanner />
    {[...alive.current].map(r => { const S = ROUTES[r][0], on = r === route;
      return <main key={r} class={'tabroot' + (on ? ' ' + tx.current : '')} hidden={!on}><Boundary><S /></Boundary></main>; })}
    {!ROUTES[route][2] && <main class={tx.current} key={route + opened}><Boundary key={route}><Screen /></Boundary></main>}
    {!NO_NAV.has(route) && <Nav tab={tab} />}
    <Toaster />
    <Celebrations />
  </div></>;
}
