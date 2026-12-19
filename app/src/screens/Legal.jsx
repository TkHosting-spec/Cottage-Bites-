// Legal: Privacy Policy, Terms of Use, Data & compliance and IP infringement, written from what the app actually does
// (keep this in step with worker/index.js and worker/auth.js), plus one contact / report form for all requests.
import { useState } from 'preact/hooks';
import { useSession, sendLegal, errText } from '../api.js';
import { Top, Icon, toast, Spin } from '../ui.jsx';
import { useDraft } from '../kit.jsx';

const UPDATED = '19 December 2026';
const P = (...t) => t.map(x => <p>{x}</p>);
const L = (...t) => <ul>{t.map(x => <li>{x}</li>)}</ul>;
const Contact = ({ k = 'privacy', label = 'Send a privacy request' }) => <a class="btn secondary sm legal-cta" href={`#/report?k=${k}`}>{label}</a>;

const DOCS = {
  privacy: ['Privacy Policy', () => <>
    {P('Proof is made by Millionaire Habits OS. This policy explains what Proof stores, where, and what you can do about it. It covers the Proof app at mhos-app.mhos.workers.dev.')}
    <h2>Without an account</h2>
    {P('Everything you enter (your story and discovery answers, goals, daily actions, scores, lessons, streaks and wins) is stored only in your browser’s storage on that device. We can’t see it. Erasing the app or your browser data deletes it.')}
    <h2>With an account</h2>
    {P('When you create an account we store:')}
    {L('Your full name, username and email address. Your full name and email are never shown to other people.',
      'Your password, only as a salted PBKDF2 hash. We never store it as text.',
      'If you use Continue with Google: your Google account ID and email, used only to sign you in.',
      'A private backup of your record (the same data listed above) so it works on every device.',
      'Your weekly score and streak, used for leagues.',
      'What you choose to make public: your bio, goal (unless you hide it), shared wins and the respect they receive.',
      'Friends, friend requests and the last message of each private conversation (for your inbox).',
      'Requests you send to us, and reports you make about content.')}
    <h2>Messages and chat</h2>
    {P('Group lounges and private conversations keep the most recent 120 messages per room; older ones are deleted automatically. Anyone in a group can read it. Private conversations are visible to the two people in them. Messages are not end-to-end encrypted, so treat them like a public forum and never share passwords or payment details.')}
    <h2>The AI mentor, lessons and photo checks</h2>
    {P('The AI parts of Proof (mentor replies, your first conversation, lessons and photo checks) run on Cloudflare Workers AI. To write a reply, the message you send and the relevant parts of your record (your goals and recent progress) are sent to it. None of this is used to show you ads.')}
    {P('Photo proof: when a challenge asks for a photo of something you wrote, the photo is made smaller on your phone, sent once to be checked, and then discarded. It is not stored on our servers, not kept on your phone by Proof, and never shown to anyone else. Only the result (approved or not) is kept, as a completed challenge.')}
    <h2>Who processes your data</h2>
    {L('Cloudflare hosts the app and the database (Workers, D1 and Durable Objects) and runs the AI (Workers AI).',
      'Mailjet sends account emails (confirm your email, reset your password).',
      'Google, only if you choose Continue with Google.',
      'Anthropic, only if we switch the AI to Claude in future; this page will say so first.')}
    {P('We don’t sell your data, and there are no advertising trackers or third-party analytics in the app. To find and fix problems, the app sends anonymous first-party usage counts (for example “a lesson was finished”) and crash messages; they carry no account, message content or IP address, are stored only as daily totals, and you can switch them off in Settings → Privacy. Proof Pro is paid for on our Shopify store (mh-os-store.myshopify.com). Shopify and its payment providers handle your card and billing details; Proof never sees or stores them. We receive the order number, the email used, the plan bought and your Proof account number, so Pro can be switched on for the right account.')}
    <h2>How long we keep it</h2>
    {L('Account data: until you delete your account.', 'Sign-in sessions: they end after 180 days without use, or when you sign out.', 'Chat: the latest 120 messages per room.', 'Requests and reports: as long as needed to handle them.')}
    <h2>Your choices and rights</h2>
    {L('See and change your story and goals any time in My story.',
      'Export your whole record as a file, or import one, from Settings.',
      'Hide your goal from your profile, block people and report content.',
      'Delete your account in Settings → Account. This removes your profile, sessions, backup, scores, friends, posts and respect, mentor usage, requests and inbox entries straight away.')}
    {P('Depending on where you live (for example under the GDPR or UK GDPR), you may have the right to access, correct, delete or move your data, or to object to how it is used. Send a request below and we’ll respond within 30 days.')}
    <h2>Children</h2>
    {P('Proof is for people aged 13 and over. If you believe a child under 13 has created an account, let us know and we’ll delete it.')}
    <h2>Changes</h2>
    {P('If this policy changes in a way that matters, we’ll show a notice in the app before the change applies.')}
    <Contact />
  </>],

  terms: ['Terms of Use', () => <>
    {P('These terms are the agreement between you and Millionaire Habits OS for using Proof. By using the app you accept them.')}
    <h2>Who can use Proof</h2>
    {P('You must be 13 or older. Keep your sign-in details to yourself; you’re responsible for what happens on your account.')}
    <h2>What Proof is, and isn’t</h2>
    {P('Proof helps you set goals, take daily action and track your progress, with an AI mentor and a community. It gives general guidance only. It is not financial, investment, legal, medical or mental-health advice, and it doesn’t promise any result, income or outcome. Make your own decisions and get professional advice where it matters.')}
    {P('“Learn from” mode is based on what public figures have said publicly. It never pretends to be them, and they don’t endorse or have any connection with Proof.')}
    <h2>Community rules</h2>
    {L('Be respectful. No harassment, hate, threats or sexual content.',
      'No spam, scams, selling or links.',
      'Don’t pretend to be someone else.',
      'Only post things you have the right to share.',
      'Don’t try to break, overload or get around the app’s limits.')}
    {P('Posts and messages reported by several people are hidden automatically. We may remove content and suspend or close accounts that break these rules.')}
    <h2>Your content</h2>
    {P('What you write stays yours. You give us permission to store it and show it to the people you share it with, only so the app can work. Delete a post and it’s gone from the app.')}
    <h2>Our content</h2>
    {P('The Proof name, the Millionaire Habits OS brand and crown, the app’s design, lessons and text belong to Millionaire Habits OS. Please don’t copy or resell them.')}
    <h2>Pro plans</h2>
    {P('Proof Pro is sold as a one-time pass on our Shopify store: 1 month for $4.99 or 1 year for $39.99 (USD, plus any tax shown at checkout). It does not renew automatically and nothing is charged again unless you buy another pass, which adds its time to what you have left. Pro switches on for the account you were signed in with when you started checkout, or for the account with the email you paid with. Refund questions go through the store’s refund policy and the contact form.')}
    <h2>Availability</h2>
    {P('We work to keep Proof running, but we can’t promise it will always be available or error-free, and features may change. As far as the law allows, Proof is provided “as is” and we aren’t liable for indirect losses. Nothing here limits rights you have under consumer law where you live.')}
    <h2>Ending</h2>
    {P('You can stop using Proof and delete your account at any time. We may close accounts that seriously or repeatedly break these terms.')}
    <Contact k="contact" label="Contact us" />
  </>],

  data: ['Data & compliance', () => <>
    {P('A plain summary of how Proof handles data and keeps people safe.')}
    <h2>Security</h2>
    {L('All traffic uses HTTPS.',
      'Passwords are hashed with PBKDF2 (salted, 100,000 rounds) and never stored as text.',
      'Sign-in tokens are stored only as hashes and end after 180 days without use; you can sign out of every device from Account.',
      'Sign-up, sign-in, password resets and reports are rate-limited to slow down abuse.',
      'Accounts must confirm their email before adding friends or posting.')}
    <h2>Where data lives</h2>
    {P('On your device first. With an account, a copy is kept on Cloudflare’s network (D1 database and Durable Objects for chat). Cloudflare may process data in different countries.')}
    <h2>Moderation</h2>
    {L('Anyone can report a post, message or profile.', 'Content reported by 3 people is hidden automatically until it’s reviewed.', 'Blocking hides a person’s posts and messages on your device.', 'Links aren’t allowed in posts or chat.')}
    <h2>Payments</h2>
    {P('Pro is paid for on our Shopify store; Shopify and its payment providers process the payment, and Proof stores no card details. Shopify tells our server when an order is paid (order number, email, plan, account number) and the server adds the Pro time once per order. Proof has no connection with SideShift or any crypto payment service.')}
    <h2>Testing and quality</h2>
    {P('Each release is checked against an automated test suite (accounts, onboarding, goals, lessons, mentor, profiles, community, messages, settings, navigation, saving and offline use) and reviewed on phone-sized screens before it goes live.')}
    <h2>Requests</h2>
    {P('Privacy requests, safety reports and IP complaints come to us through the form in the app and get a reference number.')}
    <Contact />
  </>],

  ip: ['Report IP infringement', () => <>
    {P('If you believe something in Proof (a post, a message, a profile or the app itself) uses your copyright or trademark without permission, tell us and we’ll look into it promptly.')}
    <h2>Please include</h2>
    {L('Your name and an email we can reply to.',
      'The work you own, or a link to it.',
      'Where it appears in Proof (the username, the post or message text, or the screen).',
      'A statement that you believe in good faith the use isn’t authorised, and that the information is accurate and you are the owner or allowed to act for them.')}
    {P('We may remove the content while we review it, and we’ll let the person who posted it know. If your content was removed and you think that was a mistake, use the same form to tell us why.')}
    <a class="btn primary sm legal-cta" href="#/report?k=ip">Send an IP report</a>
  </>]
};

export function LegalDoc() {
  const d = new URLSearchParams(location.hash.split('?')[1] || '').get('d');
  const [title, Body] = DOCS[d] || DOCS.privacy;
  return <div class="page legal">
    <Top back="settings" title={title} sub={`Last updated ${UPDATED}`} />
    <article class="card legal-body"><Body /></article>
    <nav class="legal-nav">{Object.entries(DOCS).filter(([k]) => k !== d).map(([k, [t]]) => <a href={`#/legal?d=${k}`}>{t}</a>)}</nav>
  </div>;
}

const KINDS = {
  bug: ['Report a bug', 'What went wrong?', 'What you tapped, what you expected, and what happened instead. Your phone model helps too.'],
  feedback: ['Send feedback', 'What’s on your mind?', 'An idea, something you love, or something that gets in your way.'],
  contact: ['Contact support', 'What can we help with?', 'Describe the question, bug or idea. For a bug, say what you tapped and what happened.'],
  safety: ['Report a safety problem', 'What happened?', 'Who was involved (username), where (post, message or profile) and what was said or done.'],
  privacy: ['Privacy request', 'What would you like us to do?', 'For example: send me a copy of my data, correct something, or delete my account and data.'],
  ip: ['Report IP infringement', 'Describe the infringement', 'Your work, where it appears in Proof, and the good-faith statement described on the IP page.']
};

export function Report() {
  const q = new URLSearchParams(location.hash.split('?')[1] || ''), ses = useSession();
  const kind = KINDS[q.get('k')] ? q.get('k') : 'contact', [title, label, hint] = KINDS[kind];
  const [details, setDetails, clearDraft] = useDraft('report.' + kind);
  const [subject, setSubject] = useState(q.get('s') || ''), [contact, setContact] = useState(''), [busy, setBusy] = useState(false), [done, setDone] = useState(null), [err, setErr] = useState('');
  const send = async e => {
    e.preventDefault(); setErr('');
    if (details.trim().length < 10) return setErr('Add a little more detail (at least 10 characters).');
    if (kind === 'ip' && !contact.trim()) return setErr('Add an email so we can reply about your report.');
    setBusy(true);
    try { const r = await sendLegal({ kind, subject: subject.trim(), details: details.trim(), contact: contact.trim() }); clearDraft(); setDone(r.ref); }
    catch (x) { setErr(errText(x)); } finally { setBusy(false); }
  };
  if (done) return <div class="page"><Top back="settings" title={title} />
    <div class="card empty"><Icon n="check" size={28} sw={2.4} /><b>Sent. Reference {done}</b>
      <p class="body">{kind === 'contact' ? 'Thanks. We read every message.' : 'We’ll review it and act where needed.'} {contact || ses ? 'If we need to reply, we’ll use the details you gave.' : ''}</p>
      <a class="btn secondary sm" href="#/help">See your requests</a></div></div>;
  return <div class="page">
    <Top back="settings" title={title} sub={kind === 'ip' ? 'Rights holders don’t need an account.' : ses ? `Sent from your account (${ses.user.name}).` : 'You can send this without an account.'} />
    <form class="card" onSubmit={send} noValidate>
      <label class="field"><span>Subject <small class="faint">optional</small></span><input class="input" maxLength={300} value={subject} onInput={e => setSubject(e.currentTarget.value)} placeholder={kind === 'safety' ? 'e.g. Profile: username' : 'Short summary'} /></label>
      <label class="field"><span>{label}</span><textarea class="input" rows={6} maxLength={4000} value={details} onInput={e => setDetails(e.currentTarget.value)} placeholder={hint} style={{ height: 'auto', padding: 14, resize: 'vertical' }} required /></label>
      <label class="field"><span>Email for a reply {kind !== 'ip' && <small class="faint">{ses ? 'optional, we can use your account' : 'optional'}</small>}</span>
        <input class="input" type="email" autocomplete="email" inputmode="email" maxLength={254} value={contact} onInput={e => setContact(e.currentTarget.value)} placeholder="you@example.com" required={kind === 'ip'} /></label>
      {err && <p class="form-err" role="alert">{err}</p>}
      <button class="btn primary block" disabled={busy}>{busy ? <><Spin />Sending</> : 'Send report'}</button>
      <p class="note">Your draft is kept on this phone until you send it. {kind !== 'ip' && <>See the <a href="#/legal?d=privacy">Privacy Policy</a>.</>}</p>
    </form>
  </div>;
}
