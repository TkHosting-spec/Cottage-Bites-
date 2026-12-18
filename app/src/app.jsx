import { useEffect, useState } from 'preact/hooks';
import { useStore } from './store.js';
import { Nav, Toaster } from './ui.jsx';
import Sky from './screens/Sky.jsx';
import Promises from './screens/Promises.jsx';
import Onboard from './screens/Onboard.jsx';
import Bill from './screens/Bill.jsx';
import Decide from './screens/Decide.jsx';
import Reach from './screens/Reach.jsx';
import Shutdown from './screens/Shutdown.jsx';
import Streak from './screens/Streak.jsx';
import League from './screens/League.jsx';
import Chat from './screens/Chat.jsx';
import Me from './screens/Me.jsx';
import { Plans, Modules, Report, FirstHour, Graveyard, Raise, Claps, Partner } from './screens/Pro.jsx';

const ROUTES = { sky: Sky, promises: Promises, bill: Bill, decide: Decide, reach: Reach, shutdown: Shutdown, streak: Streak, league: League, chat: Chat, me: Me, plans: Plans, modules: Modules, 'pro/report': Report, 'm/first-hour': FirstHour, 'm/graveyard': Graveyard, 'm/raise': Raise, 'm/claps': Claps, partner: Partner };
const TABS = ['sky', 'bill', 'decide', 'league', 'chat'];
const read = () => location.hash.replace(/^#\/?/, '').split('?')[0] || 'sky';

export function App() {
  const s = useStore();
  const [route, setRoute] = useState(read());
  useEffect(() => { const f = () => { setRoute(read()); scrollTo(0, 0); }; addEventListener('hashchange', f); return () => removeEventListener('hashchange', f); }, []);
  if (!s.onboarded) return <div class="shell"><Onboard /><Toaster /></div>;
  const Screen = ROUTES[route] || Sky;
  return <div class="shell" key={route}>
    <main class="enter"><Screen /></main>
    {TABS.includes(route) && <Nav route={route} />}
    <Toaster />
  </div>;
}
