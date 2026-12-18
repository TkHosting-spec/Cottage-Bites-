import { useEffect, useRef, useState } from 'preact/hooks';
import { Sky, installPointerLight } from './fx.jsx';
import { useStore } from './store.js';
import { Nav, Toaster } from './ui.jsx';
import Onboard from './screens/Onboard.jsx';
import Opening from './screens/Opening.jsx';
import Score from './screens/Score.jsx';
import Plan from './screens/Plan.jsx';
import Mentor from './screens/Mentor.jsx';
import Library from './screens/Library.jsx';
import Call from './screens/Call.jsx';
import League from './screens/League.jsx';
import Social from './screens/Social.jsx';
import Room from './screens/Chat.jsx';
import You, { Plans } from './screens/Me.jsx';
import Learn from './screens/Learn.jsx';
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

// route: [screen, tab it belongs to, is a tab root]
const ROUTES = {
  home: [Home, 'home', 1], learn: [Learn, 'learn', 1], score: [Score, 'home'], badges: [Badges, 'home'], mentor: [Mentor, 'mentor', 1], leagues: [League, 'leagues', 1], social: [Social, 'social', 1], you: [You, 'you', 1],
  plan: [Plan, 'home'], mentors: [Library, 'mentor'], call: [Call, 'mentor'], room: [Room, 'social'], plans: [Plans, 'you'], lesson: [Lesson, 'learn'], review: [Review, 'you'], story: [Story, 'you']
};
const ALIAS = { '': 'home', drill: 'lesson', today: 'home', sky: 'home', league: 'leagues', chat: 'social', me: 'you' };
const read = () => { const r = location.hash.replace(/^#\/?/, '').split('?')[0]; return ALIAS[r] ?? (ROUTES[r] ? r : 'home'); };

export function App() {
  const s = useStore();
  const [route, setRoute] = useState(read());
  const prev = useRef(route), tx = useRef('tx-tab');
  if (prev.current !== route) { const a = ROUTES[prev.current], b = ROUTES[route]; tx.current = !b[2] ? 'tx-push' : !a[2] && a[1] === b[1] ? 'tx-pop' : 'tx-tab'; prev.current = route; }
  const [opening, setOpening] = useState(() => { try { return localStorage.getItem('proof.noOpening') !== '1'; } catch { return true; } });  // flag only used by automated tests
  useEffect(() => { installPointerLight(); startAutoSync(); }, []);
  const [, bump] = useState(0);
  useEffect(() => { const f = () => { setRoute(read()); bump(x => x + 1); scrollTo(0, 0); }; addEventListener('hashchange', f); return () => removeEventListener('hashchange', f); }, []);
  const [arrive, setArrive] = useState(false);
  // milestones: check after changes settle, celebrate each new one once
  useEffect(() => { if (!s.onboarded || opening || arrive) return; const t = setTimeout(() => celebrate(collect()), 1200); return () => clearTimeout(t); }, [s.updatedAt, opening, arrive]);
  const link = /^#\/(verify|reset)\?/.exec(location.hash);
  if (link) return <><Sky /><div class="shell"><main class="tx-tab"><AuthLink kind={link[1]} onClose={() => { setRoute(read()); bump(x => x + 1); }} /></main><Toaster /></div></>;
  if (opening) return <><Sky /><Opening onDone={() => { setOpening(false); if (s.onboarded && s.lastArrival !== dk()) setArrive(true); }} /></>;
  if (arrive) return <><Sky /><Arrival onDone={() => { update(d => { d.lastArrival = dk(); }, { touch: false }); setArrive(false); location.hash = '#/home'; }} /></>;
  if (!s.onboarded) return <><Sky /><div class="shell"><main class="tx-tab"><Onboard /></main><Toaster /></div></>;
  const [Screen, tab] = ROUTES[route];
  return <><Sky /><div class="shell">
    <main class={tx.current} key={route + location.hash}><Screen /></main>
    {route !== 'call' && route !== 'lesson' && <Nav tab={tab} />}
    <Toaster />
    <Celebrations />
  </div></>;
}
