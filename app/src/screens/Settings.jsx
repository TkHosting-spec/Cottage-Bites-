// Settings: one place for account, privacy, reminders, plan, data, legal and support, grouped in that order.
import { useState } from 'preact/hooks';
import { useStore, update, getState, replaceState, resetAll } from '../store.js';
import { useSession, errText, syncNow, isPro } from '../api.js';
import { AuthForm, AccountCard } from './Auth.jsx';
import { Top, Section, Row, Icon, Sheet, toast } from '../ui.jsx';
import { StreakPicker, FIGS, figureOf } from '../streakfig.jsx';
import { streaks } from '../store.js';
import { statsOff, setStatsOff } from '../telemetry.js';

const HOURS = [7, 9, 12, 15, 18, 19, 20, 21];
const hourText = h => new Date(2000, 0, 1, h).toLocaleTimeString(undefined, { hour: 'numeric' });

export default function Settings() {
  const [stats, setStats] = useState(statsOff());
  const s = useStore(), ses = useSession(), pro = isPro(), u = ses && ses.user;
  const rm = s.reminders || { on: true, hour: 19 };
  const [remOpen, setRemOpen] = useState(false), [figOpen, setFigOpen] = useState(false);
  const setRem = p => update(d => { d.reminders = { ...(d.reminders || { on: true, hour: 19 }), ...p }; });
  const exportData = () => { const b = new Blob([JSON.stringify(getState(), null, 1)], { type: 'application/json' }); const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'proof-record.json'; a.click(); toast('Saved to your downloads.'); };
  const importData = e => { const f = e.currentTarget.files[0]; if (!f) return; f.text().then(t => { try { const d = JSON.parse(t); if (d.v !== 2) throw 0; replaceState(d); toast('Record restored.'); } catch { toast('That file isn’t a Proof record.'); } }); };
  return <div class="page">
    <Top back="profile" title="Settings" />
    <StreakPicker open={figOpen} onClose={() => setFigOpen(false)} s={s} n={streaks(s).current} />

    <Section title="Account">{ses ? <AccountCard /> : <>
      <div class="card" style={{ marginBottom: 10 }}><p class="body">Right now everything is saved only on this phone. A free account backs it up, works on every device, and unlocks your mentor, leagues, friends and messages.</p></div>
      <AuthForm />
    </>}</Section>

    <Section title="Your goals and mentor">
      <div class="card flush">
        <Row href="#/story" icon="heart" title="My story" sub="Your dreams, goals and answers. Edit or delete any time" />
        <Row href="#/goals" icon="target" title="Goal roadmap" sub={s.profile.goal || 'Set your goal and stepping stones'} />
        <Row href="#/plan" icon="list" title="Daily actions" sub={`${s.plan.filter(p => !p.archived).length} actions count toward your score`} />
        <Row href="#/mentors" icon="mentor" title="Mentor style" sub="Choose who coaches you" />
        <Row icon="flame" title="Streak symbol" sub="What your streak looks like: coins, medal, car, fame and more" value={FIGS[figureOf(s)][0]} onClick={() => setFigOpen(true)} />
      </div>
    </Section>

    <Section title="Reminders">
      <div class="card flush">
        <label class="li toggle-row"><span class="ic"><Icon n="bell" /></span><span class="tx"><b>Daily nudges in the app</b><small>What’s left today, shown on Home and in the bell</small></span>
          <input type="checkbox" class="sw" checked={rm.on} onChange={e => setRem({ on: e.currentTarget.checked })} aria-label="Daily nudges" /></label>
        <Row icon="clock" title="Evening check-in" sub="When Home reminds you to close out the day" value={hourText(rm.hour)} onClick={() => setRemOpen(true)} />
      </div>
      <p class="note">Reminders show while you use the app and on the installed app’s icon badge. Phone notifications when the app is closed aren’t available yet.</p>
    </Section>

    {ses && <Section title="Privacy">
      <div class="card flush">
        <Row href="#/profile" icon="users" title="Public profile" sub={u.showGoal === false ? 'Your goal is hidden from others' : 'Others can see your username, league, bio, goal and shared wins'} />
        <Row icon="lock" title="Blocked people" sub={s.blocked.length ? `${s.blocked.length} blocked on this phone` : 'Nobody blocked'} chev={false} value={s.blocked.length ? 'Unblock all' : ''}
          onClick={() => { if (s.blocked.length && confirm('Unblock everyone you’ve blocked?')) { update(d => { d.blocked = []; }); toast('Unblocked.'); } }} />
      </div>
    </Section>}

    <Section title="Plan">
      <div class="card flush">
        <Row href="#/plans" icon="bolt" title={pro ? 'Proof Pro' : 'Proof Free'} sub={pro ? 'Voice calls, Learn from mode, themes' : 'See what Pro adds'} value={pro ? 'Active' : 'Upgrade'} />
        {u && u.admin && <Row href="#/review" icon="shield" title="Admin review" sub="Learn from requests and reports" />}
      </div>
    </Section>

    <Section title="Your data">
      <div class="card flush">
        {ses && <Row icon="sync" title="Back up now" sub={s.syncedAt ? `Last saved ${new Date(s.syncedAt).toLocaleString(undefined, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}` : 'Saves automatically while you’re online'} chev={false} onClick={async () => { try { toast((await syncNow()) === 'pulled' ? 'Synced from your other device.' : 'Backed up.'); } catch (e) { toast(errText(e)); } }} />}
        <Row icon="down" title="Export my record" sub={`${Object.keys(s.log).length} days logged · JSON file`} chev={false} onClick={exportData} />
        <label class="li" style={{ cursor: 'pointer' }}><span class="ic"><Icon n="up" /></span><span class="tx"><b>Import a record</b><small>Restore from an exported file</small></span><input type="file" accept="application/json" onChange={importData} style={{ display: 'none' }} /></label>
        <Row cls="danger" icon="trash" title="Erase this phone" sub={ses ? 'Your account keeps its saved copy' : 'Deletes your record from this device'} chev={false} onClick={() => { if (confirm(ses ? 'Erase this phone? Your account keeps its saved copy.' : 'Erase everything on this phone? This can’t be undone.')) { resetAll(); location.hash = '#/'; } }} />
      </div>
      {ses && <p class="note">To delete your account and everything saved with it, use Delete account under Account above.</p>}
    </Section>

    <Section title="Legal">
      <div class="card flush">
        <Row href="#/legal?d=privacy" icon="lock" title="Privacy Policy" />
        <Row href="#/legal?d=terms" icon="doc" title="Terms of Use" />
        <Row href="#/legal?d=data" icon="shield" title="Data & compliance" />
        <Row href="#/legal?d=ip" icon="flag" title="Report IP infringement" />
      </div>
    </Section>

    <Section title="Privacy">
      <div class="card flush">
        <Row icon="shield" title="Anonymous usage stats" sub="Counts and crash reports that help us fix problems. No account or content." value={stats ? 'Off' : 'On'} pressed={!stats} onClick={() => { setStatsOff(!stats); setStats(!stats); toast(stats ? 'Usage stats on.' : 'Usage stats off.'); }} />
      </div>
    </Section>

    <Section title="Help">
      <div class="card flush">
        <Row href="#/help" icon="msg" title="Help centre" sub="Answers, bug reports, feedback and your requests" />
        <Row href="#/report?k=safety" icon="flag" title="Report a safety problem" />
        <Row href="#/report?k=privacy" icon="lock" title="Privacy request" sub="Access, correction or deletion" />
      </div>
    </Section>

    <div style={{ textAlign: 'center', marginTop: 30 }}>
      <img src="/icons/crown.png" alt="" style={{ width: 28, opacity: .8 }} />
      <p class="note" style={{ margin: '8px 0 0' }}>Proof · by Millionaire Habits OS<br />The AI mentor gives general guidance, not financial, legal or medical advice.</p>
    </div>

    <Sheet open={remOpen} onClose={() => setRemOpen(false)} title="Evening check-in">
      <div class="chips">{HOURS.map(h => <button class={'chip' + (rm.hour === h ? ' on' : '')} aria-pressed={rm.hour === h} onClick={() => { setRem({ hour: h }); setRemOpen(false); }}>{hourText(h)}</button>)}</div>
    </Sheet>
  </div>;
}
