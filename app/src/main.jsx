import { render } from 'preact';
import './styles.css';
import { App } from './app.jsx';
import { settleDays } from './store.js';
import { refreshMe, pushScore } from './api.js';

settleDays();
render(<App />, document.getElementById('app'));
refreshMe();
document.addEventListener('visibilitychange', () => { if (!document.hidden) { settleDays(); refreshMe(); } else pushScore(true); });
addEventListener('online', () => { refreshMe(); pushScore(true); });
if ('serviceWorker' in navigator && import.meta.env.PROD) addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}));
