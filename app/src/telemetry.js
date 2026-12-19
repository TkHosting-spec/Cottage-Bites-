// Anonymous usage counts and crash reports, to find where the app fails people. Only event names from a fixed list
// and error messages are sent (no account, no content, no IP stored); counted per day on the server. Off with one switch.
const KEY = 'proof.noStats', API = '/api/events';
let ev = {}, errs = [], seen = new Set(), timer = 0;
export const statsOff = () => { try { return localStorage.getItem(KEY) === '1'; } catch { return false; } };
export const setStatsOff = off => { try { off ? localStorage.setItem(KEY, '1') : localStorage.removeItem(KEY); } catch {} if (off) { ev = {}; errs = []; } };
const flush = beacon => {
  if (statsOff() || !navigator.onLine || (!Object.keys(ev).length && !errs.length)) return;
  const body = JSON.stringify({ events: ev, errors: errs }); ev = {}; errs = [];
  try { if (beacon && navigator.sendBeacon) navigator.sendBeacon(API, new Blob([body], { type: 'application/json' })); else fetch(API, { method: 'POST', headers: { 'content-type': 'application/json' }, body, keepalive: true }).catch(() => {}); } catch {}
};
export function track(name) { if (statsOff()) return; ev[name] = (ev[name] || 0) + 1; clearTimeout(timer); timer = setTimeout(flush, 20000); }
export function reportError(msg, src) {
  if (statsOff()) return; msg = String(msg || '').slice(0, 300); const sig = msg + '|' + src;
  if (!msg || seen.has(sig) || errs.length >= 5) return; seen.add(sig); errs.push({ msg, src: String(src || '').slice(0, 200) }); clearTimeout(timer); timer = setTimeout(flush, 3000);
}
export function startTelemetry() {
  addEventListener('error', e => reportError(e.message, e.filename ? e.filename.replace(location.origin, '') + ':' + e.lineno : ''));
  addEventListener('unhandledrejection', e => { const r = e.reason; if (r && (r.code || r.status)) return; reportError(r && (r.message || String(r)), 'promise'); });
  addEventListener('visibilitychange', () => document.hidden && flush(true));
  track('app_open');
}
