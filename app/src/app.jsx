import { useEffect, useState } from 'preact/hooks';
import { useStore } from './store.js';
import { Nav, Toaster } from './ui.jsx';
import Onboard from './screens/Onboard.jsx';
import Score from './screens/Score.jsx';
import Plan from './screens/Plan.jsx';
import Mentor from './screens/Mentor.jsx';
import Library from './screens/Library.jsx';
import Call from './screens/Call.jsx';
import League from './screens/League.jsx';
import Social from './screens/Social.jsx';
import Room from './screens/Chat.jsx';
import You, { Plans } from './screens/Me.jsx';

// route: [screen, tab it belongs to, is a tab root]
const ROUTES = {
  score: [Score, 'score', 1], mentor: [Mentor, 'mentor', 1], leagues: [League, 'leagues', 1], social: [Social, 'social', 1], you: [You, 'you', 1],
  plan: [Plan, 'score'], mentors: [Library, 'mentor'], call: [Call, 'mentor'], room: [Room, 'social'], plans: [Plans, 'you']
};
const ALIAS = { '': 'score', today: 'score', sky: 'score', league: 'leagues', chat: 'social', me: 'you' };
const read = () => { const r = location.hash.replace(/^#\/?/, '').split('?')[0]; return ALIAS[r] ?? (ROUTES[r] ? r : 'score'); };

export function App() {
  const s = useStore();
  const [route, setRoute] = useState(read());
  useEffect(() => { const f = () => { setRoute(read()); scrollTo(0, 0); }; addEventListener('hashchange', f); return () => removeEventListener('hashchange', f); }, []);
  if (!s.onboarded) return <div class="shell"><Onboard /><Toaster /></div>;
  const [Screen, tab] = ROUTES[route];
  return <div class="shell">
    <main class="enter" key={route + location.hash}><Screen /></main>
    {route !== 'call' && <Nav tab={tab} />}
    <Toaster />
  </div>;
}
