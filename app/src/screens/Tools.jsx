import { useStore, billSummary, fmtMin, streaks, dk } from '../store.js';
import { isPro, useSession } from '../api.js';
import { Top, Section, Row, Icon } from '../ui.jsx';

export default function Tools() {
  const s = useStore(); useSession();
  const pro = isPro(), b = billSummary(s), st = streaks(s), k = dk();
  const P = (href, icon, title, sub, value) => <Row href={pro ? href : '#/plans'} icon={icon} title={title} sub={sub} value={pro ? value : <span class="badge pro">Pro</span>} />;
  return <div class="page">
    <Top title="Tools" sub="Everything in Kept, in one place." />
    <Section title="Every day">
      <div class="card flush">
        <Row href="#/promises" icon="list" title="Promises" sub="What you’ve committed to" value={s.promises.filter(p => !p.archived).length} />
        <Row href="#/shutdown" icon="moon" title="Close the day" sub="Review tonight, plan tomorrow" value={s.shutdowns[k] ? 'Done' : null} />
        <Row href="#/reach" icon="phone" title="The Reach" sub="A 90-second reset when you reach for your phone" />
      </div>
    </Section>
    <Section title="Accountability">
      <div class="card flush">
        <Row href="#/bill" icon="bill" title="The Bill" sub="Time owed for skipped promises" value={fmtMin(b.balance)} />
        <Row href="#/decide" icon="rule" title="Decide Once" sub="Rules you stop debating" value={s.rules.length} />
        <Row href="#/streak" icon="flame" title="Streak" sub="Days in a row with a kept promise" value={`${st.current}d`} />
      </div>
    </Section>
    <Section title="Pro" action={!pro && <a href="#/plans">See Pro</a>}>
      <div class="card flush">
        {P('#/pro/report', 'chart', 'Pattern report', 'When you break promises most')}
        {P('#/m/first-hour', 'sunrise', 'First Hour', 'Own the first hour of your day')}
        {P('#/m/graveyard', 'box', 'Subscription Graveyard', 'Money you pay for and never use')}
        {P('#/m/raise', 'pie', 'Raise Split', 'Give every raise a job')}
        {P('#/m/claps', 'spark', 'Nobody Claps', 'A private log of the quiet work', s.wins.length || null)}
        {P('#/partner', 'users', 'Partner', 'One person who sees your day')}
      </div>
    </Section>
  </div>;
}
