import { useEffect, useState } from 'preact/hooks';

// Installing Proof from a link.
// Android Chrome: the browser hands us an install prompt; one tap on our button opens the phone's own "Install" sheet.
// iPhone: Apple allows no install button, so we show the two taps (Share, then Add to Home Screen).
// In-app browsers (Instagram, TikTok, Facebook, Snapchat...) cannot install, so we send people to Chrome or Safari.

let deferred = null; const subs = new Set();
const emit = () => subs.forEach(f => f());
if (typeof window !== 'undefined') {
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferred = e; emit(); });
  addEventListener('appinstalled', () => { deferred = null; try { localStorage.setItem('proof.installed', '1'); } catch {} emit(); });
}

const ua = typeof navigator !== 'undefined' ? navigator.userAgent : '';
export const isIOS = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && typeof navigator !== 'undefined' && navigator.maxTouchPoints > 1);
export const isAndroid = /Android/.test(ua);
const inApp = /Instagram|FBAN|FBAV|FB_IAB|musical_ly|BytedanceWebview|TikTok|Snapchat|Line\/|LinkedInApp|Twitter|Pinterest|GSA\//.test(ua);
export const standalone = () => { try { return matchMedia('(display-mode: standalone)').matches || navigator.standalone === true; } catch { return false; } };

// show the install screen on a phone, in a browser, unless they chose to carry on in the browser
export function shouldOfferInstall() {
  if (typeof navigator === 'undefined' || navigator.webdriver || standalone()) return false;
  if (!isIOS && !isAndroid) return false;
  try { if (sessionStorage.getItem('proof.installSkip') === '1') return false; } catch {}
  return true;
}
export const canPrompt = () => !!deferred;
export async function promptInstall() {
  if (!deferred) return 'unavailable';
  const e = deferred; deferred = null; emit();
  e.prompt(); const r = await e.userChoice.catch(() => ({ outcome: 'dismissed' }));
  return r.outcome;
}
function useCanPrompt() { const [, f] = useState(0); useEffect(() => { const s = () => f(x => x + 1); subs.add(s); return () => subs.delete(s); }, []); return !!deferred; }

const here = () => location.origin + '/';
const chromeIntent = () => `intent://${location.host}/#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=${encodeURIComponent(here())};end`;

const ShareGlyph = () => <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12M8 7l4-4 4 4M6 11H5a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-8a1 1 0 0 0-1-1h-1" /></svg>;
const PlusGlyph = () => <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="4" /><path d="M12 8v8M8 12h8" /></svg>;

export function InstallGate({ onSkip }) {
  const ready = useCanPrompt(), [state, setState] = useState('idle'), [waited, setWaited] = useState(false), [copied, setCopied] = useState(false);
  useEffect(() => { const t = setTimeout(() => setWaited(true), 3500); return () => clearTimeout(t); }, []);
  const skip = () => { try { sessionStorage.setItem('proof.installSkip', '1'); } catch {} onSkip(); };
  const install = async () => { setState('asking'); const r = await promptInstall(); setState(r === 'accepted' ? 'done' : 'idle'); };
  const copy = async () => { try { await navigator.clipboard.writeText(here()); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch {} };

  let body;
  if (state === 'done') body = <>
    <p class="ig-lead">Installed. Proof is on your home screen.</p>
    <p class="ig-small">Open it from there: it runs full screen, like any app.</p>
  </>;
  else if (inApp && isAndroid) body = <>
    <p class="ig-lead">This app’s browser can’t install apps. Open Proof in Chrome to install it.</p>
    <a class="btn primary ig-btn" href={chromeIntent()}>Open in Chrome</a>
  </>;
  else if (inApp && isIOS) body = <>
    <p class="ig-lead">This app’s browser can’t install apps. Open Proof in Safari first.</p>
    <ol class="ig-steps">
      <li><span class="ig-n">1</span><span class="ig-t">Tap <b>•••</b> (top or bottom corner)</span></li>
      <li><span class="ig-n">2</span><span class="ig-t">Choose <b>Open in Safari</b> (or <b>Open in browser</b>)</span></li>
    </ol>
    <button class="btn secondary ig-btn" onClick={copy}>{copied ? 'Link copied' : 'Copy link'}</button>
  </>;
  else if (isIOS) body = <>
    <p class="ig-lead">Add Proof to your home screen in two taps.</p>
    <ol class="ig-steps">
      <li><span class="ig-n">1</span><span class="ig-t">Tap <span class="ig-chip"><ShareGlyph /> Share</span> in Safari’s toolbar <small>(on newer iPhones it’s inside the <b>•••</b> menu)</small></span></li>
      <li><span class="ig-n">2</span><span class="ig-t">Tap <span class="ig-chip"><PlusGlyph /> Add to Home Screen</span>, then <b>Add</b></span></li>
    </ol>
    <div class="ig-arrow" aria-hidden="true" />
  </>;
  else body = <>
    <p class="ig-lead">Install Proof on your phone. It’s free and takes one tap.</p>
    {ready ? <button class="btn primary ig-btn" onClick={install} disabled={state === 'asking'}>{state === 'asking' ? 'Installing…' : 'Install app'}</button>
      : !waited ? <button class="btn primary ig-btn" disabled><span class="spin" /> Getting ready…</button>
      : <><ol class="ig-steps">
          <li><span class="ig-n">1</span><span class="ig-t">Tap <b>⋮</b> at the top right of Chrome</span></li>
          <li><span class="ig-n">2</span><span class="ig-t">Tap <b>Install app</b> (or <b>Add to Home screen</b>)</span></li>
        </ol></>}
  </>;

  return <div class="install-gate" role="dialog" aria-modal="true" aria-labelledby="ig-title">
    <div class="ig-card">
      <span class="op-crown ig-crown"><i class="orbit o1" /><i class="orbit o2" /><img src="/icons/crown.png" alt="" /></span>
      <h1 id="ig-title">Proof</h1>
      <p class="ig-by">by Millionaire Habits OS</p>
      <p class="ig-pitch">Your AI mentor learns what you want, then keeps score of what you actually do.</p>
      {body}
      {state !== 'done' && <button class="ig-skip" onClick={skip}>Continue in the browser</button>}
    </div>
  </div>;
}
