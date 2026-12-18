import { useEffect, useState } from 'preact/hooks';
import { useStore } from './store.js';
import { Nav, Toaster } from './ui.jsx';
import Today from './screens/Sky.jsx';
import Tools from './screens/Tools.jsx';
import Promises from './screens/Promises.jsx';
import Onboard from './screens/Onboard.jsx';
import Bill from './screens/Bill.jsx';
import Decide from './screens/Decide.jsx';
import Reach from './screens/Reach.jsx';
import Shutdown from './screens/Shutdown.jsx';
import Streak from './screens/Streak.jsx';
import League from './screens/League.jsx';
import Chat from './screens/Chat.jsx';
import You from './screens/Me.jsx';
import { Plans, Report, FirstHour, Graveyard, Raise, Claps, Partner } from './screens/Pro.jsx';

// route: [screen, tab it belongs to (highlighted in the bar), show tab bar]
const ROUTES = {
  today: [Today, 'today', 1], tools: [Tools, 'tools', 1], league: [League, 'league', 1], chat: [Chat, 'chat', 1], you: [You, 'you', 1],
  promises: [Promises, 'today'], reach: [Reach, 'today'], shutdown: [Shutdown, 'today'], streak: [Streak, 'today'],
  bill: [Bill, 'tools'], decide: [Decide, 'tools'], 'pro/report': [Report, 'tools'], 'm/first-hour': [FirstHour, 'tools'], 'm/graveyard': [Graveyard, 'tools'],
  'm/raise': [Raise, 'tools'], 'm/claps': [Claps, 'tools'], partner: [Partner, 'tools'], plans: [Plans, 'you']
};
const ALIAS = { sky: 'today', me: 'you', modules: 'tools', '': 'today' };
const read = () => { const r = location.hash.replace(/^#\/?/, '').split('?')[0]; return ALIAS[r] ?? (ROUTES[r] ? r : 'today'); };

export function App() {
  const s = useStore();
  const [route, setRoute] = useState(read());
  useEffect(() => { const f = () => { setRoute(read()); scrollTo(0, 0); }; addEventListener('hashchange', f); return () => removeEventListener('hashchange', f); }, []);
  if (!s.onboarded) return <div class="shell"><Onboard /><Toaster /></div>;
  const [Screen, tab, root] = ROUTES[route];
  return <div class="shell">
    <main class="enter" key={route}><div class={root ? '' : 'nonav-wrap'}><Screen /></div></main>
    <Nav tab={tab} />
    <Toaster />
  </div>;
}
