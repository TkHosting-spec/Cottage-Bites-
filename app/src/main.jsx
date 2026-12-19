import { render } from 'preact';
import './styles.css';
import { App } from './app.jsx';
import { refreshMe, pushScore } from './api.js';
import { startTelemetry } from './telemetry.js';

startTelemetry();
render(<App />, document.getElementById('app'));
// launch screen: fade out as soon as the first frame of the app is painted (no added delay)
requestAnimationFrame(() => requestAnimationFrame(() => { const sp = document.getElementById('splash'); if (!sp) return; sp.classList.add('out'); setTimeout(() => sp.remove(), 500); }));
refreshMe();
document.addEventListener('visibilitychange', () => { if (!document.hidden) refreshMe(); else pushScore(true); });
addEventListener('online', () => { refreshMe(); pushScore(true); });
if ('serviceWorker' in navigator && import.meta.env.PROD) addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}));
