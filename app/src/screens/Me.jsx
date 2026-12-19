// Shared account pieces and the Pro plans page (profile and settings live in Profile.jsx / Settings.jsx).
import { useState } from 'preact/hooks';
import { useSession, errText, checkout } from '../api.js';
import { Top, Section, Icon, Seg, toast } from '../ui.jsx';

export { AuthForm as AccountForm } from './Auth.jsx';

export function Plans() {
  const ses = useSession();
  const [plan, setPlan] = useState('year'), [busy, setBusy] = useState(false);
  const go = async () => {
    if (!ses) { location.hash = '#/settings'; toast('Create a free account first.'); return; }
    setBusy(true);
    try { const r = await checkout(plan); if (r.url) { toast('Opening secure checkout…'); location.href = r.url; } } catch (e) { toast(errText(e)); } finally { setBusy(false); }
  };
  const P = { year: ['$39.99', 'for 1 year', '$3.33 a month, two months free'], month: ['$4.99', 'for 1 month', 'Pay once, no auto-renew'] };
  const rows = [['Scoreboard: day, month, year', 1, 1, 1], ['Daily plan and streaks', 1, 1, 1], ['Works offline', 1, 1, 1], ['AI mentor chat', 0, '8/day', '150/day'], ['Leagues, friends, groups', 0, 1, 1], ['Voice calls with your mentor', 0, 0, 1], ['Learn from mode', 0, 0, 1], ['Profile themes', 0, 0, 1], ['Saved to your account, every device', 0, 1, 1]];
  return <div class="page">
    <Top back="settings" title="Proof Pro" sub="Talk to your mentor out loud, learn from the people you look up to, and make your profile yours." />
    <Seg value={plan} onChange={setPlan} label="Billing" options={[['year', 'Yearly'], ['month', 'Monthly']]} />
    <div class="card" style={{ marginTop: 12 }}>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}><span class="big-num">{P[plan][0]}</span><span class="muted">{P[plan][1]}</span></div>
      <p class="accent" style={{ margin: '8px 0 0', fontSize: 14 }}>{P[plan][2]}</p>
      <button class="btn primary block" style={{ marginTop: 18 }} disabled={busy} onClick={go}>{busy ? 'One moment…' : 'Start Pro'}</button>
    </div>
    <Section title="Compare">
      <div class="card flush plan-cmp">
        <div class="li" style={{ minHeight: 44 }}><span class="tx" /><span style={{ display: 'flex', gap: 4 }}>{['Offline', 'Free', 'Pro'].map(h => <span class="faint" style={{ width: 46, textAlign: 'center', fontSize: 12, fontWeight: 600 }}>{h}</span>)}</span></div>
        {rows.map(([t, ...v]) => <div class="li" style={{ minHeight: 48 }}><span class="tx"><b style={{ fontSize: 14.5, fontWeight: 500 }}>{t}</b></span>
          <span style={{ display: 'flex', gap: 4 }}>{v.map((x, i) => <span style={{ width: 46, display: 'grid', placeItems: 'center', fontSize: 12, fontWeight: 600, color: x ? (i === 2 ? '#5B96FF' : '#C9D1DE') : '#3A4459' }}>{x === 1 ? <Icon n="check" size={18} sw={2.4} /> : x || '–'}</span>)}</span></div>)}
      </div>
      <p class="note">Free just needs an account. Pro is a one-time pass paid securely on our Shopify store. It never renews by itself, and your record stays yours when it ends. Learn from mode teaches public figures’ publicly known approach. It never impersonates them and isn’t endorsed by them.</p>
    </Section>
  </div>;
}
