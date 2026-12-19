// Accounts: create account, log in, forgot password, the email verification and reset links,
// the "confirm your email" banner and the account card on the You tab.
import { useEffect, useRef, useState } from 'preact/hooks';
import { googleConfig, googleLogin, signup, login, forgotPassword, verifyEmail, resetPassword, resendVerify, changePassword, addEmail, logout, deleteAccount, refreshMe, useSession, errText, passwordIssue, emailOk } from '../api.js';
import { Icon, toast, Spin } from '../ui.jsx';

function Pw({ label, value, onInput, auto, show, setShow, invalid, id }) {
  return <label class="field af-field"><span>{label}</span>
    <span class="af-pw">
      <input id={id} aria-label={label} class={'input' + (invalid ? ' bad' : '')} type={show ? 'text' : 'password'} autocomplete={auto} value={value} onInput={e => onInput(e.currentTarget.value)} maxLength={128} aria-invalid={invalid ? 'true' : 'false'} />
      {setShow && <button type="button" class="af-eye" onClick={() => setShow(!show)} aria-label={show ? 'Hide password' : 'Show password'}>{show ? 'Hide' : 'Show'}</button>}
    </span>
  </label>;
}
const strength = pw => { let n = 0; if (pw.length >= 10) n++; if (pw.length >= 14) n++; if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) n++; if (/[0-9]/.test(pw)) n++; if (/[^A-Za-z0-9]/.test(pw)) n++; return Math.min(4, n); };

// mode: signup | login | forgot
// Continue with Google: Google's own button (Google Identity Services). Hidden until the app has a Google client ID.
let gisLoad = null;
const loadGis = () => gisLoad || (gisLoad = new Promise((ok, no) => {
  if (window.google?.accounts?.id) return ok();
  const sc = document.createElement('script'); sc.src = 'https://accounts.google.com/gsi/client'; sc.async = true;
  sc.onload = ok; sc.onerror = () => { gisLoad = null; no(); }; document.head.appendChild(sc);
}));
function GoogleButton({ mode, onDone, setMsg }) {
  const box = useRef(null), [ready, setReady] = useState(false), [busy, setBusy] = useState(false);
  useEffect(() => {
    let live = true;
    (async () => {
      const id = await googleConfig(); if (!id || !live) return;
      try { await loadGis(); } catch { return; }
      if (!live || !box.current) return;
      google.accounts.id.initialize({ client_id: id, ux_mode: 'popup', cancel_on_tap_outside: true, callback: async r => {
        setBusy(true); setMsg('');
        try { const res = await googleLogin(r.credential); toast(res.created ? 'Account created with Google.' : 'Welcome back.'); onDone && onDone(res.created ? 'signup' : 'login'); }
        catch (er) { setMsg(errText(er)); } finally { setBusy(false); }
      } });
      const w = Math.min(400, Math.max(220, box.current.clientWidth || 320));
      google.accounts.id.renderButton(box.current, { theme: 'filled_black', size: 'large', shape: 'pill', text: mode === 'login' ? 'signin_with' : 'continue_with', width: w, logo_alignment: 'center' });
      setReady(true);
    })();
    return () => { live = false; };
  }, [mode]);
  return <div class={'af-google' + (ready ? ' on' : '')} aria-busy={busy}>
    <div class="af-gbtn" ref={box} />
    {ready && <div class="af-or"><span>or use your email</span></div>}
  </div>;
}

export function AuthForm({ initial = 'signup', onDone, compact }) {
  const [mode, setMode] = useState(initial), [name, setName] = useState(''), [email, setEmail] = useState(''), [pw, setPw] = useState(''), [pw2, setPw2] = useState('');
  const [show, setShow] = useState(false), [busy, setBusy] = useState(false), [msg, setMsg] = useState(''), [sent, setSent] = useState(false), [touched, setTouched] = useState(false);
  const issue = mode === 'signup' && pw ? passwordIssue(pw, email, name) : '';
  const mism = mode === 'signup' && pw2 && pw !== pw2;
  const go = async e => {
    e.preventDefault(); setTouched(true); setMsg('');
    if (mode === 'signup') {
      if (name.trim().length < 2) return setMsg('Type your full name.');
      if (!emailOk(email)) return setMsg('That email address doesn’t look right. Check it and try again.');
      if (issue) return setMsg('Password: ' + issue.toLowerCase() + '.');
      if (pw !== pw2) return setMsg('The two passwords don’t match.');
    } else if (!emailOk(email) && !(mode === 'login' && email.trim().length >= 3 && !email.includes('@'))) return setMsg('Type the email address for your account.');
    setBusy(true);
    try {
      if (mode === 'signup') { const r = await signup(name.trim(), email.trim(), pw, pw2); toast(r.emailSent ? 'Account created. Check your email to confirm it.' : 'Account created.'); onDone && onDone('signup'); }
      else if (mode === 'login') { await login(email.trim(), pw); toast('Welcome back.'); onDone && onDone('login'); }
      else { await forgotPassword(email.trim()); setSent(true); }
    } catch (er) { setMsg(errText(er)); } finally { setBusy(false); }
  };
  const sw = m => { setMode(m); setMsg(''); setSent(false); setTouched(false); };
  if (mode === 'forgot' && sent) return <div class={'card af' + (compact ? ' compact' : '')}>
    <span class="af-ic"><Icon n="send" size={22} /></span>
    <h2 class="af-h">Check your email</h2>
    <p class="af-p">If there’s an account for <b>{email.trim()}</b>, we’ve sent a link to reset the password. It works once and expires in 60 minutes. Check your spam folder if it isn’t there in a few minutes.</p>
    <button class="btn secondary block" onClick={() => sw('login')}>Back to log in</button>
  </div>;
  const st = strength(pw);
  return <form class={'card af' + (compact ? ' compact' : '')} onSubmit={go} noValidate>
    {mode !== 'forgot' && <div class="af-tabs" role="tablist">
      <button type="button" role="tab" aria-selected={mode === 'signup'} class={mode === 'signup' ? 'on' : ''} onClick={() => sw('signup')}>Create account</button>
      <button type="button" role="tab" aria-selected={mode === 'login'} class={mode === 'login' ? 'on' : ''} onClick={() => sw('login')}>Log in</button>
    </div>}
    {mode !== 'forgot' && <GoogleButton mode={mode} onDone={onDone} setMsg={setMsg} />}
    {mode === 'forgot' && <><h2 class="af-h">Reset your password</h2><p class="af-p">Type the email for your account and we’ll send you a secure link to choose a new password.</p></>}
    {mode === 'signup' && <label class="field af-field"><span>Full name</span><input class={'input' + (touched && name.trim().length < 2 ? ' bad' : '')} autocomplete="name" value={name} maxLength={80} onInput={e => setName(e.currentTarget.value)} /></label>}
    <label class="field af-field"><span>Email address</span><input class={'input' + (touched && !emailOk(email) && mode !== 'login' ? ' bad' : '')} type="email" inputMode="email" autocomplete={mode === 'login' ? 'username' : 'email'} autocapitalize="off" spellcheck={false} value={email} maxLength={254} onInput={e => setEmail(e.currentTarget.value)} /></label>
    {mode !== 'forgot' && <Pw label="Password" value={pw} onInput={setPw} auto={mode === 'signup' ? 'new-password' : 'current-password'} show={show} setShow={setShow} invalid={touched && !!issue} />}
    {mode === 'signup' && pw && <div class="af-meter" aria-live="polite"><span class="af-bars">{[0, 1, 2, 3].map(i => <i class={i < st ? 'on s' + st : ''} />)}</span><small class={issue ? 'warn' : 'ok'}>{issue || ['Weak', 'Fair', 'Good', 'Strong', 'Very strong'][st]}</small></div>}
    {mode === 'signup' && <Pw label="Confirm password" value={pw2} onInput={setPw2} auto="new-password" show={show} invalid={!!mism} />}
    {mism && <small class="af-err-inline">The passwords don’t match yet.</small>}
    {mode === 'login' && <button type="button" class="link-btn af-forgot" onClick={() => sw('forgot')}>Forgot password?</button>}
    {msg && <p role="alert" class="af-msg">{msg}</p>}
    <button class="btn primary block af-go" disabled={busy}>{busy ? <><Spin />{mode === 'signup' ? 'Creating your account' : mode === 'login' ? 'Logging in' : 'Sending'}</> : mode === 'signup' ? 'Create my account' : mode === 'login' ? 'Log in' : 'Send reset link'}</button>
    {mode === 'forgot' && <button type="button" class="link-btn" style={{ alignSelf: 'center' }} onClick={() => sw('login')}>Back to log in</button>}
    {mode === 'signup' && <p class="af-note"><Icon n="lock" size={13} /> Your password is encrypted and never stored as text. Your story, goals and progress are private to your account. 13+ only.</p>}
  </form>;
}

// the page shown before the discovery for people without an account
export function AuthGate({ onDone, onOffline }) {
  const [mode] = useState(() => (location.hash.includes('login') ? 'login' : 'signup'));
  const offline = typeof navigator !== 'undefined' && navigator.onLine === false;
  return <div class="page nonav auth-page">
    <header class="pr-brand"><span class="op-crown sm"><i class="orbit o1" /><img src="/icons/crown.png" alt="" /></span><span class="op-div" /><span class="op-word"><b>PROOF</b><small>MILLIONAIRE HABITS OS</small></span></header>
    <div class="auth-intro">
      <h1 class="pr-h" style={{ fontSize: 28 }}>Your story deserves a safe place.</h1>
      <p class="pr-p">Create your account so your goals, answers, progress and conversations are saved to you, on every device.</p>
    </div>
    {offline ? <div class="card af"><h2 class="af-h">You’re offline</h2><p class="af-p">Connect to the internet to create your account or log in. You can also start now on this phone and add your account later.</p>
      <button class="btn secondary block" onClick={onOffline}>Start on this phone for now</button></div>
      : <AuthForm initial={mode} onDone={onDone} />}
  </div>;
}

// #/verify?t=… and #/reset?t=… (opened from the emails)
export function AuthLink({ kind, onClose }) {
  const t = new URLSearchParams(location.hash.split('?')[1] || '').get('t') || '';
  const [state, setState] = useState(kind === 'verify' ? 'working' : 'form'), [msg, setMsg] = useState('');
  const [pw, setPw] = useState(''), [pw2, setPw2] = useState(''), [show, setShow] = useState(false), [busy, setBusy] = useState(false);
  useEffect(() => { if (kind !== 'verify') return; verifyEmail(t).then(() => { setState('done'); refreshMe(); }).catch(e => { setState('error'); setMsg(errText(e)); }); }, []);
  const close = () => { history.replaceState(null, '', location.pathname + '#/home'); onClose(); };
  const reset = async e => {
    e.preventDefault(); setMsg('');
    const iss = passwordIssue(pw); if (iss) return setMsg('Password: ' + iss.toLowerCase() + '.');
    if (pw !== pw2) return setMsg('The two passwords don’t match.');
    setBusy(true);
    try { await resetPassword(t, pw, pw2); setState('done'); } catch (er) { setMsg(errText(er)); if (er.code === 'bad_link') setState('error'); } finally { setBusy(false); }
  };
  return <div class="page nonav auth-page">
    <header class="pr-brand"><span class="op-crown sm"><i class="orbit o1" /><img src="/icons/crown.png" alt="" /></span><span class="op-div" /><span class="op-word"><b>PROOF</b><small>MILLIONAIRE HABITS OS</small></span></header>
    <div class="card af">
      {kind === 'verify' && state === 'working' && <><h2 class="af-h">Confirming your email…</h2><p class="af-p">One moment.</p></>}
      {kind === 'verify' && state === 'done' && <><span class="af-ic ok"><Icon n="check" size={22} sw={2.6} /></span><h2 class="af-h">Email confirmed</h2><p class="af-p">Thanks. Your account is fully set up, and you can post in the community.</p><button class="btn primary block" onClick={close}>Open Proof</button></>}
      {kind === 'reset' && state === 'form' && <form onSubmit={reset} noValidate style={{ display: 'contents' }}>
        <h2 class="af-h">Choose a new password</h2><p class="af-p">This signs you out on every other device.</p>
        <Pw label="New password" value={pw} onInput={setPw} auto="new-password" show={show} setShow={setShow} />
        {pw && <small class={'af-hint ' + (passwordIssue(pw) ? 'warn' : 'ok')}>{passwordIssue(pw) || 'Looks good'}</small>}
        <Pw label="Confirm new password" value={pw2} onInput={setPw2} auto="new-password" show={show} invalid={pw2 && pw !== pw2} />
        {msg && <p role="alert" class="af-msg">{msg}</p>}
        <button class="btn primary block af-go" disabled={busy}>{busy ? <><Spin />Saving</> : 'Save new password'}</button>
      </form>}
      {kind === 'reset' && state === 'done' && <><span class="af-ic ok"><Icon n="check" size={22} sw={2.6} /></span><h2 class="af-h">Password changed</h2><p class="af-p">You’re logged in on this device. Every other device has been signed out.</p><button class="btn primary block" onClick={close}>Open Proof</button></>}
      {state === 'error' && <><span class="af-ic bad"><Icon n="x" size={22} sw={2.6} /></span><h2 class="af-h">That link didn’t work</h2><p class="af-p">{msg || 'This link has expired or has already been used.'} {kind === 'reset' ? 'Ask for a new one from the log in screen.' : 'You can send a new one from the You tab.'}</p><button class="btn secondary block" onClick={close}>Open Proof</button></>}
    </div>
  </div>;
}

export function VerifyBanner() {
  const ses = useSession(), [busy, setBusy] = useState(false), [sent, setSent] = useState(false);
  useEffect(() => { if (ses && ses.user && !ses.user.verified) { const f = () => !document.hidden && refreshMe(); addEventListener('visibilitychange', f); return () => removeEventListener('visibilitychange', f); } }, [ses && ses.user && ses.user.verified]);
  if (!ses || !ses.user || ses.user.verified || !ses.user.email) return null;
  const send = async () => { setBusy(true); try { await resendVerify(); setSent(true); toast('Sent. Check your inbox.'); } catch (e) { toast(errText(e)); } finally { setBusy(false); } };
  return <div class="card vbanner">
    <span class="af-ic sm"><Icon n="send" size={16} /></span>
    <span class="tx"><b>Confirm your email</b><small>We sent a link to {ses.user.email}. Confirming keeps your account safe and unlocks posting in the community.</small></span>
    <button class="btn sm secondary" disabled={busy || sent} onClick={send}>{sent ? 'Sent' : 'Resend'}</button>
  </div>;
}

// You tab: who's signed in, and everything to manage the account
export function AccountCard() {
  const ses = useSession(), u = ses && ses.user;
  const [open, setOpen] = useState(''), [cur, setCur] = useState(''), [pw, setPw] = useState(''), [pw2, setPw2] = useState(''), [em, setEm] = useState(''), [nm, setNm] = useState(''), [busy, setBusy] = useState(false), [msg, setMsg] = useState('');
  if (!u) return null;
  const run = async fn => { setBusy(true); setMsg(''); try { await fn(); } catch (e) { setMsg(errText(e)); } finally { setBusy(false); } };
  const savePw = e => { e.preventDefault(); const iss = passwordIssue(pw, u.email, u.fullName); if (iss) return setMsg('New password: ' + iss.toLowerCase() + '.'); if (pw !== pw2) return setMsg('The two passwords don’t match.');
    run(async () => { await changePassword(cur, pw, pw2); setOpen(''); setCur(''); setPw(''); setPw2(''); toast('Password changed. Other devices were signed out.'); }); };
  const saveEmail = e => { e.preventDefault(); if (!emailOk(em)) return setMsg('That email address doesn’t look right.');
    run(async () => { const r = await addEmail(nm.trim() || u.fullName, em.trim(), cur); await refreshMe(); setOpen(''); setCur(''); toast(r.emailSent ? 'Saved. Check your email to confirm it.' : 'Saved.'); }); };
  return <div class="card acct">
    <div class="acct-h"><span class="tx"><b>{u.fullName || u.name}</b><small>{u.email || 'No email on this account yet'}</small></span>
      {u.email && <span class={'acct-badge' + (u.verified ? ' ok' : '')}>{u.verified ? 'Verified' : 'Not confirmed'}</span>}</div>
    <p class="acct-note">Public name in leagues and chat: <b>{u.name}</b>. Your email is never shown to anyone.</p>
    {!u.email && <button class="btn primary block" onClick={() => setOpen(open === 'email' ? '' : 'email')}>Add your email</button>}
    {open === 'email' && <form class="acct-form" onSubmit={saveEmail} noValidate>
      <label class="field af-field"><span>Full name</span><input class="input" autocomplete="name" value={nm} onInput={e => setNm(e.currentTarget.value)} /></label>
      <label class="field af-field"><span>Email address</span><input class="input" type="email" autocomplete="email" autocapitalize="off" value={em} onInput={e => setEm(e.currentTarget.value)} /></label>
      <Pw label="Current password" value={cur} onInput={setCur} auto="current-password" />
      {msg && <p role="alert" class="af-msg">{msg}</p>}
      <button class="btn primary block" disabled={busy}>Save</button>
    </form>}
    <div class="acct-rows">
      <button class="li" onClick={() => { setOpen(open === 'pw' ? '' : 'pw'); setMsg(''); }}><span class="ic"><Icon n="lock" /></span><span class="tx"><b>Change password</b><small>Signs out your other devices</small></span><Icon n="chevR" size={18} /></button>
      {open === 'pw' && <form class="acct-form" onSubmit={savePw} noValidate>
        <Pw label="Current password" value={cur} onInput={setCur} auto="current-password" />
        <Pw label="New password" value={pw} onInput={setPw} auto="new-password" />
        {pw && <small class={'af-hint ' + (passwordIssue(pw, u.email, u.fullName) ? 'warn' : 'ok')}>{passwordIssue(pw, u.email, u.fullName) || 'Looks good'}</small>}
        <Pw label="Confirm new password" value={pw2} onInput={setPw2} auto="new-password" invalid={pw2 && pw !== pw2} />
        {msg && <p role="alert" class="af-msg">{msg}</p>}
        <button class="btn primary block" disabled={busy}>{busy ? <><Spin />Saving</> : 'Change password'}</button>
      </form>}
      <button class="li" onClick={async () => { await logout(); toast('Logged out. Your data is saved in your account.'); location.hash = '#/'; }}><span class="ic"><Icon n="out" /></span><span class="tx"><b>Log out</b><small>Saves everything to your account, then clears this phone</small></span></button>
      <button class="li" onClick={async () => { if (!confirm('Log out on every device, including this one?')) return; await logout(true); toast('Logged out everywhere.'); location.hash = '#/'; }}><span class="ic"><Icon n="globe" /></span><span class="tx"><b>Log out everywhere</b><small>Ends every session on every device</small></span></button>
      <button class="li danger" onClick={async () => { if (!confirm('Delete your account and everything saved in it? This can’t be undone.')) return; try { await deleteAccount(); toast('Account deleted.'); location.hash = '#/'; } catch (e) { toast(errText(e)); } }}><span class="ic"><Icon n="trash" /></span><span class="tx"><b>Delete account</b><small>Permanently removes your account, story, progress and posts</small></span></button>
    </div>
  </div>;
}
