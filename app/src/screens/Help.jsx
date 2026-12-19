// Help centre: answers to the questions people actually ask, ways to reach us, and the status of what you sent.
import { useEffect, useState } from 'preact/hooks';
import { Top, Section, Row, Icon, Empty } from '../ui.jsx';
import { useSession, myRequests, errText } from '../api.js';
import { Skel } from '../kit.jsx';

const FAQ = [
  ['How does my streak work?', 'Your streak goes up on each day you finish a lesson section. Opening the app doesn’t count. Miss a day and it waits for you; skip more than 4 days in a row and it starts again from zero.'],
  ['What works without internet?', 'Your goals, stepping stones, plan, past lessons’ progress and achievements are saved on this phone and open offline. Changes save on the phone straight away and upload to your account when you’re back online. New lessons, the AI mentor, leagues, messages and the community need a connection.'],
  ['Is my data synced between devices?', 'Yes, when you’re signed in. Your progress uploads a few seconds after each change and when you leave the app. Settings shows when it last synced.'],
  ['Who is the AI mentor?', 'An AI that uses what you told it about your goals and progress. “Learn from” mentors teach a public figure’s publicly known approach; they are not that person and aren’t affiliated with or endorsed by them. Its guidance is general, not financial, legal or medical advice.'],
  ['How do leagues work?', 'Each week you race people in your league on points from lessons and challenges. The top of the table moves up a league when the week ends; the bottom moves down.'],
  ['How do I pay for Pro, and can I cancel?', 'Pro is bought on our Shopify store. Shopify handles your card; Proof never sees or stores card details. Your receipt comes from Shopify by email. Contact us below for refunds or questions about an order.'],
  ['How do I delete my account?', 'Settings → Delete account removes your account, story, progress and posts. You can also send a privacy request below.']
];
const KIND = { contact: 'Question', bug: 'Bug report', feedback: 'Feedback', safety: 'Safety report', privacy: 'Privacy request', ip: 'IP report' };

function Requests() {
  const [r, setR] = useState(null), [e, setE] = useState('');
  useEffect(() => { myRequests().then(x => setR(x.items)).catch(x => setE(errText(x))); }, []);
  if (e) return <p class="note">{navigator.onLine ? e : 'Connect to the internet to see your requests.'}</p>;
  if (!r) return <div class="card"><Skel h={16} w="60%" /><Skel h={12} w="40%" style={{ marginTop: 10 }} /></div>;
  if (!r.length) return <div class="card"><Empty row icon="msg" title="Nothing sent yet" text="Requests you send appear here with their status." /></div>;
  return <div class="card flush">{r.map(x => <div class="li" key={x.ref} style={{ cursor: 'default' }}>
    <span class="tx"><b>{x.subject || KIND[x.kind] || 'Request'}</b><small>{x.ref} · {KIND[x.kind] || x.kind} · {new Date(x.at).toLocaleDateString()}</small></span>
    <span class={'req-st ' + x.status}>{x.status === 'open' ? 'Received' : 'Resolved'}</span></div>)}</div>;
}

export default function Help() {
  const ses = useSession(), [open, setOpen] = useState(-1);
  return <div class="page">
    <Top back="settings" title="Help" sub="Answers, support and the status of anything you’ve sent us." />
    <Section title="Common questions">
      <div class="card flush faq">{FAQ.map(([q, a], i) => <div class={'faq-i' + (open === i ? ' on' : '')} key={i}>
        <button class="li" aria-expanded={open === i} onClick={() => setOpen(open === i ? -1 : i)}><span class="tx"><b>{q}</b></span><span class="chev"><Icon n="chevR" size={18} /></span></button>
        {open === i && <p class="faq-a selectable">{a}</p>}</div>)}</div>
    </Section>
    <Section title="Get in touch">
      <div class="card flush">
        <Row href="#/report?k=bug" icon="bolt" title="Report a bug" sub="What you tapped and what happened" />
        <Row href="#/report?k=feedback" icon="spark" title="Send feedback or an idea" />
        <Row href="#/report?k=contact" icon="msg" title="Ask a question" />
        <Row href="#/report?k=safety" icon="flag" title="Report a person or content" sub="Posts, messages or profiles" />
        <Row href="#/report?k=privacy" icon="lock" title="Privacy request" sub="Access, correction or deletion" />
      </div>
    </Section>
    {ses && <Section title="Your requests"><Requests /></Section>}
  </div>;
}
