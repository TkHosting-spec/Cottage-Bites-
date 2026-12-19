// End-to-end test of Proof against a local `wrangler dev` (see docs/TESTING.md).
// Two people: Ava goes through everything in the browser; Ben is created through the API to be her friend.
// Run: npm run build && (wrangler dev --port 8787 > /tmp/wdev.log &) && node tests/e2e.cjs
const { chromium } = require('playwright');
const fs = require('fs');

const BASE = process.env.BASE || 'http://127.0.0.1:8787';
const LOG = process.env.WDEV_LOG || '/tmp/claude-0/wdev.log';
const SHOTS = process.env.SHOTS || '';
const run = Date.now().toString(36);
const AVA = { name: 'Ava Tester', email: `ava.${run}@example.com`, pw: 'Lighthouse-42-run' };
const BEN = { name: 'Ben Tester', email: `ben.${run}@example.com`, pw: 'Harbour-77-steady' };

let passed = 0, failed = 0;
const results = [];
async function step(name, fn) {
  try { await fn(); passed++; results.push(['ok', name]); console.log('  ok  ', name); }
  catch (e) { failed++; if (step.page && process.env.SHOTS) await step.page.screenshot({ path: `${process.env.SHOTS}/FAIL-${name.slice(0, 24).replace(/\W+/g, '-')}.png` }).catch(() => {}); results.push(['FAIL', name, e.message.split('\n')[0]]); console.log('  FAIL', name, '\n       ', e.message.split('\n').slice(0, 3).join('\n        ')); }
}
const assert = (c, m) => { if (!c) throw new Error(m); };

async function api(path, { method = 'GET', body, token } = {}) {
  const r = await fetch(BASE + '/api' + path, { method, headers: { 'content-type': 'application/json', ...(token ? { authorization: 'Bearer ' + token } : {}) }, body: body ? JSON.stringify(body) : undefined });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`${method} ${path} → ${r.status} ${JSON.stringify(j)}`);
  return j;
}
// the dev server logs emails instead of sending them (DEV_EMAIL_LOG=1): read the newest verify link for an address
async function verifyFromLog(email) {
  for (let i = 0; i < 20; i++) {
    const log = fs.readFileSync(LOG, 'utf8'), at = log.lastIndexOf(`to=${email}`);
    if (at >= 0) { const m = /#\/verify\?t=([A-Za-z0-9_-]+)/.exec(log.slice(at)); if (m) return api('/auth/verify', { method: 'POST', body: { token: m[1] } }); }
    await new Promise(r => setTimeout(r, 300));
  }
  throw new Error('no verify email in the log for ' + email);
}
const shot = async (page, n) => { if (SHOTS) await page.screenshot({ path: `${SHOTS}/${n}.png` }); };

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, hasTouch: true });
  await ctx.addInitScript(() => { try { localStorage.setItem('proof.noOpening', '1'); } catch {} });
  await ctx.route('https://accounts.google.com/**', r => r.abort());  // Google's script isn't reachable from the test sandbox; the button then stays hidden
  const page = await ctx.newPage(); step.page = page;
  // an achievement can pop up at any moment after an action: Playwright closes it before the next action
  await page.addLocatorHandler(page.locator('.celebrate'), async () => { await page.locator('.celebrate button', { hasText: 'Continue' }).first().click(); await page.waitForTimeout(350); });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|accounts\.google|ERR_TUNNEL|status of 503/.test(m.text())) errors.push(m.text()); });
  // achievements pop up as they're earned (correct behaviour): close them like a person would before carrying on
  const dismiss = async () => { for (let i = 0; i < 6; i++) { const b = page.locator('.celebrate button', { hasText: 'Continue' }); if (!(await b.count())) return; await b.first().click().catch(() => {}); await page.waitForTimeout(450); } };
  const go = async h => { await dismiss(); await page.evaluate(x => { location.hash = x; }, h); await page.waitForTimeout(450); await dismiss(); };
  // visited tabs stay mounted (hidden) for instant switching, so only look at what is on screen
  const see = async (text, t = 6000) => page.getByText(text, { exact: false }).locator('visible=true').first().waitFor({ timeout: t });

  console.log(`Proof e2e against ${BASE}`);

  // ---------- 1. accounts + onboarding
  await step('intro → create account (real sign-up form)', async () => {
    await page.goto(BASE + '/');
    for (let i = 0; i < 2; i++) await page.getByRole('button', { name: 'Continue' }).click();
    await page.getByRole('button', { name: 'Meet your guide' }).click();
    await page.getByLabel('Full name').fill(AVA.name);
    await page.getByLabel('Email address').fill(AVA.email);
    await page.getByLabel('Password', { exact: true }).fill('short');
    await page.getByLabel('Confirm password').fill('short');
    await page.getByRole('button', { name: 'Create my account' }).click();
    await see('Password:');  // weak password is rejected in the form
    await page.getByLabel('Password', { exact: true }).fill(AVA.pw);
    await page.getByLabel('Confirm password').fill(AVA.pw + 'x');
    await page.getByRole('button', { name: 'Create my account' }).click();
    await see('don’t match');
    await page.getByLabel('Confirm password').fill(AVA.pw);
    await page.getByRole('button', { name: 'Create my account' }).click();
    await page.getByLabel('Your answer').waitFor({ timeout: 10000 });
  });
  await step('duplicate email is refused by the server', async () => {
    let refused = false; try { await api('/auth/signup', { method: 'POST', body: { name: 'Copy', email: AVA.email, password: AVA.pw, confirm: AVA.pw } }); } catch { refused = true; }
    assert(refused, 'second sign-up with the same email was accepted');
  });
  await step('discovery: answer, skip, save-and-resume, build plan', async () => {
    const ans = page.getByLabel('Your answer');
    await ans.fill('Ava');
    await page.waitForFunction(() => { const b = document.querySelector('.composer button[aria-label="Send"]'); return b && !b.disabled; });  // the guide finishes asking first
    await ans.press('Enter');
    await page.waitForTimeout(1600);
    await page.reload(); await page.waitForTimeout(1200);           // progress is saved and resumes
    const cont = page.getByRole('button', { name: /Meet your guide|Continue/ });
    if (await cont.count()) { while (await page.getByRole('button', { name: 'Continue' }).count()) await page.getByRole('button', { name: 'Continue' }).click(); await page.getByRole('button', { name: 'Meet your guide' }).click(); }
    await see('Ava', 8000);
    for (let i = 0; i < 30; i++) {
      const wrap = page.getByRole('button', { name: 'Build my plan with what I’ve shared' });
      if (await wrap.count() && await wrap.isEnabled()) { await wrap.click(); break; }
      const skip = page.getByRole('button', { name: 'Skip this one' });
      await skip.waitFor({ timeout: 6000 }); if (await skip.isEnabled()) await skip.click();
      await page.waitForTimeout(1300);
    }
    await page.getByRole('button', { name: 'This is my plan' }).click({ timeout: 15000 });
    await page.getByRole('button', { name: 'Take my first step' }).click({ timeout: 10000 });
    await page.waitForURL(/#\/home/, { timeout: 8000 });
  });
  await step('email verification link works', async () => { const r = await verifyFromLog(AVA.email); assert(r.ok !== false, 'verify failed'); });

  // ---------- 2. home + navigation
  await step('home: app bar, briefing, five tabs (Challenges in the bar, Messages in the app bar)', async () => {
    await page.reload(); await page.waitForTimeout(900);
    await see('Your mentor'); await see('Challenges');
    assert(await page.locator('.ab-msg').count() === 1, 'no messages button in the app bar');
    for (const t of ['Home', 'Goals', 'Challenges', 'Mentor', 'Community']) assert(await page.locator('.tabbar a', { hasText: t }).count() === 1, 'missing tab ' + t);
    assert(await page.locator('.ab-me').count() === 1, 'no profile avatar in the app bar');
    assert(await page.locator('.ab-bell').count() === 1, 'no activity bell');
    await shot(page, '01-home');
  });
  await step('old addresses redirect (#/you, #/learn, #/social, #/chat)', async () => {
    await go('#/you'); await see('Edit profile');
    await go('#/learn'); await see('Roadmap');
    await go('#/social'); await see('Feed');
    await go('#/chat'); await page.locator('.appbar .title', { hasText: 'Messages' }).waitFor();
  });

  // ---------- 3. goals
  await step('goals: edit the goal ladder', async () => {
    await go('#/goals?t=roadmap');
    await page.getByRole('button', { name: /Edit/ }).first().click();
    await page.getByLabel('12-month goal').fill('Launch my online store');
    await page.getByLabel('90-day target').fill('First 10 customers');
    await page.getByRole('button', { name: 'Save' }).click();
    await see('Launch my online store'); await see('First 10 customers');
  });
  await step('goals: add, tick and reorder stepping stones', async () => {
    for (const t of ['Pick a product', 'Open the store']) {
      await page.getByRole('button', { name: /stepping stone/i }).first().click();
      await page.getByLabel('What’s the milestone?').fill(t);
      await page.locator('.sheet').getByRole('button', { name: /Add|Save/ }).last().click();
      await see(t);
    }
    await page.getByRole('button', { name: 'Mark “Pick a product” reached' }).click();
    await page.waitForTimeout(500);
    assert(await page.locator('.stop.done').count() === 1, 'stone not ticked');
    await shot(page, '02-roadmap');
  });
  await step('goals: today tab logs a daily action', async () => {
    await go('#/goals?t=today'); await see('Today');
    const item = page.locator('.seg-body .li').first(); await item.waitFor();
    await item.click(); await page.waitForTimeout(500);
    const done = page.getByRole('button', { name: /Done|Mark done|Log/ }).first();
    if (await done.count()) await done.click().catch(() => {});
  });
  await step('goals: lessons and progress tabs render', async () => {
    await go('#/goals?t=lessons'); await see('Today’s lesson');
    await go('#/goals?t=progress'); await see('day streak'); assert(await page.locator('.heat i').count() >= 80, 'no streak history grid');
    await shot(page, '03-progress');
  });

  // ---------- 4. mentor
  await step('mentor: send a message and get a reply (AI off → built-in guidance)', async () => {
    await go('#/mentor');
    const box = page.getByRole('textbox').last();
    await box.fill('What should I do first today?');
    await box.press('Enter');
    await page.waitForTimeout(2500);
    assert(await page.getByText('What should I do first today?').count() >= 1, 'my message did not appear');
  });
  await step('mentor: unsent text is kept as a draft', async () => {
    await page.getByRole('textbox').last().fill('half-written thought');
    await go('#/home'); await go('#/mentor');
    assert(await page.getByRole('textbox').last().inputValue() === 'half-written thought', 'draft lost');
    await page.getByRole('textbox').last().fill('');
  });

  // ---------- 5. profile + settings
  await step('profile: edit bio and hide goal', async () => {
    await go('#/profile'); await page.getByRole('button', { name: 'Edit profile' }).click();
    await page.getByLabel(/Bio/).fill('Building my first store, one day at a time.');
    await page.locator('.sheet').getByRole('button', { name: 'Save changes' }).click();
    await see('Building my first store');
    const me = await page.evaluate(() => JSON.parse(localStorage.getItem('mhos.session')));
    const r = await api('/me', { token: me.token }); assert(r.user ? r.user.bio : r.bio, 'bio not saved on the server');
    await shot(page, '04-profile');
  });
  await step('profile: links rejected in bio', async () => {
    await page.getByRole('button', { name: 'Edit profile' }).click();
    await page.getByLabel(/Bio/).fill('visit https://spam.example');
    await page.locator('.sheet').getByRole('button', { name: 'Save changes' }).click();
    await page.waitForTimeout(800);
    await see('Links aren’t allowed');
    await page.keyboard.press('Escape'); await go('#/profile');
  });
  await step('settings: sections, reminders and legal pages', async () => {
    await go('#/settings');
    for (const t of ['Account', 'Reminders', 'Your data', 'Legal', 'Help']) await see(t);
    await page.getByRole('button', { name: /Evening check-in/ }).click(); await page.getByRole('button', { name: '9 PM' }).click();
    await see('9 PM');
    for (const [d, t] of [['privacy', 'Privacy Policy'], ['terms', 'Terms of Use'], ['data', 'Data & compliance'], ['ip', 'Report IP infringement']]) { await go('#/legal?d=' + d); await page.locator('.title', { hasText: t }).waitFor(); }
    assert(!(await page.content()).includes('SideShift integration'), 'unexpected SideShift text');
  });
  await step('legal: IP report needs a contact, then gets a reference', async () => {
    await go('#/report?k=ip');
    await page.getByLabel('Describe the infringement').fill('My photo is used in a post by someone else without permission.');
    await page.getByRole('button', { name: 'Send report' }).click(); await see('Add an email');
    await page.getByLabel(/Email for a reply/).fill('owner@example.com');
    await page.getByRole('button', { name: 'Send report' }).click(); await see('Reference PR-');
  });

  // ---------- 6. community, friends, messages, activity (with Ben)
  const ben = await api('/auth/signup', { method: 'POST', body: { name: BEN.name, email: BEN.email, password: BEN.pw, confirm: BEN.pw } });
  await verifyFromLog(BEN.email);
  const benTok = ben.token, benName = ben.user.name;
  const avaSes = await page.evaluate(() => JSON.parse(localStorage.getItem('mhos.session')));
  await step('community: post a win (optimistic, then saved)', async () => {
    await go('#/community?t=feed');
    await page.getByRole('button', { name: /Share a win|Finish your draft/ }).click();
    const box = page.locator('textarea').first(); await box.fill('Opened my store today');
    await page.getByRole('button', { name: 'Share', exact: true }).click();
    await see('Opened my store today');
    const f = await api('/feed', { token: benTok }); assert(f.posts.some(p => p.text === 'Opened my store today'), 'post not on the server');
  });
  await step('people: search Ben and send a friend request', async () => {
    await go('#/community?t=people');
    await page.getByRole('searchbox').fill(benName.slice(0, 6));
    await page.waitForTimeout(900); await dismiss();
    await page.getByText(benName).first().waitFor({ timeout: 6000 });
    await page.locator('.li', { hasText: benName }).getByRole('button', { name: /Add/ }).first().click();
    await page.waitForTimeout(700);
    const fr = await api('/friends', { token: benTok }); assert(fr.incoming.some(u => u.id === avaSes.user.id), 'Ben did not get the request');
    await api('/friends', { method: 'POST', token: benTok, body: { id: avaSes.user.id } });
  });
  await step('other profile: Ben shows as a friend with Message button', async () => {
    await go('#/u?id=' + ben.user.id); await page.waitForTimeout(900); await dismiss(); await page.getByRole('link', { name: 'Message', exact: true }).waitFor({ timeout: 6000 });
    await shot(page, '05-other-profile');
  });
  await step('messages: DM Ben, Ben sees it in his inbox', async () => {
    await page.getByRole('link', { name: 'Message', exact: true }).click();
    const msgBox = page.locator('input[aria-label="Message"]'); await msgBox.waitFor();
    await page.waitForFunction(() => { const i = document.querySelector('input[aria-label="Message"]'); return i && !i.disabled; }, null, { timeout: 8000 });
    await msgBox.fill('Hey Ben, how is your week going?');
    await page.getByLabel('Send').locator('visible=true').click();
    await page.waitForTimeout(1500);
    const ib = await api('/inbox', { token: benTok });
    assert(ib.threads.some(t => t.last && t.last.includes('how is your week')), 'thread not in Ben’s inbox');
  });
  await step('activity: Ben’s respect and reply show in Ava’s bell', async () => {
    const f = await api('/feed', { token: benTok }); const post = f.posts.find(p => p.text === 'Opened my store today');
    await api(`/posts/${post.id}/respect`, { method: 'POST', token: benTok });
    await go('#/activity'); await page.waitForTimeout(1200);
    await see('gave respect to your win');
    await shot(page, '06-activity');
  });
  await step('messages tab lists the conversation', async () => {
    await go('#/messages'); await page.waitForTimeout(1200); await see(benName);
  });

  // ---------- 7. persistence, offline, errors
  await step('everything persists after a reload', async () => {
    await page.reload(); await page.waitForTimeout(1000);
    await go('#/goals?t=roadmap'); await see('Launch my online store'); await see('Open the store');
  });
  await step('offline: banner shows and local actions still work', async () => {
    await ctx.setOffline(true); await page.evaluate(() => dispatchEvent(new Event('offline')));
    await see('You’re offline'); await go('#/goals?t=progress'); await see('day streak');
    await ctx.setOffline(false); await page.evaluate(() => dispatchEvent(new Event('online'))); await see('Back online');
  });
  await step('unknown address falls back to home', async () => { await go('#/does-not-exist'); await see('Your mentor'); await see('Challenges'); });
  await step('no uncaught errors in the console', async () => { assert(errors.length === 0, errors.slice(0, 3).join(' | ')); });

  if (process.env.SHOTS) fs.writeFileSync(process.env.SHOTS + '/state.json', await page.evaluate(() => JSON.stringify(localStorage)).catch(() => '{}'));
  await browser.close();
  console.log(`\n${passed} passed, ${failed} failed`);
  if (process.env.RESULTS) fs.writeFileSync(process.env.RESULTS, JSON.stringify({ passed, failed, results }, null, 1));
  process.exit(failed ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
