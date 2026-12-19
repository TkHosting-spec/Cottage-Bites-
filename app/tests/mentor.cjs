// Mentor messaging test against local wrangler dev + the stand-in AI (tests/ai-stub.cjs on 8791).
// Setup: add ANTHROPIC_API_KEY=local-test-not-a-key and AI_BASE_URL=http://127.0.0.1:8791 to .dev.vars, start the stub and wrangler dev,
// then: sh tests/reset-local-limits.sh && PRO=1 node tests/mentor.cjs /tmp   (run once without PRO to check the free-limit notice)
const { chromium } = require('playwright');
const BASE = 'http://127.0.0.1:8787', STUB = 'http://127.0.0.1:8791', SHOTS = process.argv[2] || '/tmp';
const run = Date.now().toString(36), U = { name: 'Mia Tester', email: `mia.${run}@example.com`, pw: 'Lantern-58-quiet' };
let passed = 0, failed = 0;
const assert = (c, m) => { if (!c) throw new Error(m); };
async function step(n, fn) { try { await fn(); passed++; console.log('  ok  ', n); } catch (e) { failed++; console.log('  FAIL', n, '\n       ', e.message.split('\n')[0]); await step.page?.screenshot({ path: `${SHOTS}/mFAIL-${n.slice(0, 20).replace(/\W+/g, '-')}.png` }).catch(() => {}); } }
const mode = (m, reset) => fetch(`${STUB}/_mode?m=${m}${reset ? '&reset=1' : ''}`);
const reqs = async () => (await fetch(`${STUB}/_reqs`)).json();
async function api(path, body, token) {
  const r = await fetch(BASE + '/api' + path, { method: body ? 'POST' : 'GET', headers: { 'content-type': 'application/json', ...(token ? { authorization: 'Bearer ' + token } : {}) }, body: body ? JSON.stringify(body) : undefined });
  const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(path + ' ' + r.status + ' ' + JSON.stringify(j)); return j;
}

(async () => {
  const su = await api('/auth/signup', { name: U.name, email: U.email, password: U.pw, confirm: U.pw });
  if (process.env.PRO) require('child_process').execSync(`npx wrangler d1 execute mhos --local --command "UPDATE users SET pro_until = 9999999999999 WHERE id = ${su.user.id}"`, { stdio: 'ignore', env: { ...process.env, WRANGLER_SEND_METRICS: 'false' } });
  const now = Date.now();
  const state = { v: 2, createdAt: now, updatedAt: now, onboarded: true, owner: su.user.id, lastArrival: new Date().toISOString().slice(0, 10),
    profile: { name: 'Mia', goal: 'Sell 20 handmade candles online by March', why: 'Pay off my course fees', doing: 'Making candles on weekends', blocker: 'I freeze before posting', category: 'business' },
    plan: [], log: {}, threads: {}, wins: [], blocked: [], milestones: [] };
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true });
  await ctx.addInitScript(([ses, st]) => { if (!sessionStorage.getItem('seeded')) { sessionStorage.setItem('seeded', '1'); localStorage.setItem('proof.noOpening', '1'); localStorage.setItem('mhos.session', JSON.stringify(ses)); localStorage.setItem('proof.v1', JSON.stringify(st)); } }, [{ token: su.token, user: su.user }, state]);
  await ctx.route('https://accounts.google.com/**', r => r.abort());
  const page = await ctx.newPage(); step.page = page;
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|accounts\.google|ERR_TUNNEL|ERR_FAILED/.test(m.text())) errors.push(m.text()); });
  await page.addLocatorHandler(page.locator('.celebrate'), async () => { await page.locator('.celebrate button', { hasText: 'Continue' }).first().click(); await page.waitForTimeout(300); });
  const box = page.getByLabel('Message your mentor'), sendBtn = page.locator('.composer button:not([type=button])');
  const bubbles = () => page.locator('.bub.me, .bub.ai:not(.typing-bub)').allInnerTexts();
  const userBubs = () => page.locator('.bub.me').count();
  console.log('Mentor messaging test');
  await mode('ok', true);
  await page.goto(BASE + '/#/mentor'); await page.waitForTimeout(1200);

  await step('send → typing indicator → genuine reply from the AI endpoint appears', async () => {
    await mode('slow', true);
    await box.fill('How do I stop freezing before I post?');
    await box.press('Enter');
    await page.locator('.typing-bub').waitFor({ timeout: 2000 });
    assert(await sendBtn.isDisabled(), 'send button should be locked while the mentor replies');
    await page.locator('.bub.ai', { hasText: 'Reply 1 to: How do I stop freezing' }).waitFor({ timeout: 10000 });
    assert(!(await page.locator('.typing-bub').count()), 'typing indicator still showing after the reply');
    await page.screenshot({ path: `${SHOTS}/m1-reply.png` });
  });
  await step('server got the user\'s goal, blocker and the message (personal context)', async () => {
    const r = (await reqs())[0]; const sys = r.body.system.map(x => x.text).join('\n');
    assert(/Sell 20 handmade candles/.test(sys) && /freeze before posting/.test(sys), 'context missing from system prompt');
    assert(r.body.messages.length === 1 && r.body.messages[0].role === 'user', 'unexpected history: ' + JSON.stringify(r.body.messages));
    assert(r.body.model === 'claude-opus-5-5', 'model ' + r.body.model);
  });
  await step('follow-up carries the previous turns', async () => {
    await mode('ok');
    await box.fill('And what should I post first?'); await box.press('Enter');
    await page.locator('.bub.ai', { hasText: 'Reply 2 to: And what should I post first' }).waitFor({ timeout: 8000 });
    const m = (await reqs())[1].body.messages.map(x => x.role + ':' + x.content.slice(0, 20));
    assert(m.length === 3 && m[0].startsWith('user:How do I stop') && m[1].startsWith('assistant:Reply 1') && m[2].startsWith('user:And what'), 'history ' + JSON.stringify(m));
  });
  await step('rapid Enter + click + Enter sends exactly one message and one reply', async () => {
    await mode('slow', true);
    await box.fill('Quick one');
    await Promise.all([box.press('Enter'), sendBtn.click({ force: true }).catch(() => {}), box.press('Enter')]);
    await page.waitForTimeout(150); await box.press('Enter');
    await page.locator('.bub.ai', { hasText: 'Reply 1 to: Quick one' }).waitFor({ timeout: 10000 });
    await page.waitForTimeout(800);
    assert((await reqs()).length === 1, 'requests sent: ' + (await reqs()).length);
    const t = await bubbles(); assert(t.filter(x => x === 'Quick one').length === 1, 'duplicate user bubble');
  });
  await step('leave mid-reply and come back: reply is there, no refresh needed', async () => {
    await mode('slow', true);
    await box.fill('Leaving now'); await box.press('Enter');
    await page.waitForTimeout(300);
    await page.locator('.tabbar a', { hasText: 'Home' }).click(); await page.waitForTimeout(3200);
    await page.locator('.tabbar a', { hasText: 'Mentor' }).click();
    await page.locator('.bub.ai', { hasText: 'Reply 1 to: Leaving now' }).waitFor({ timeout: 3000 });
  });
  await step('refresh keeps the whole conversation', async () => {
    const before = await bubbles(); await page.reload(); await page.waitForTimeout(1500);
    const after = await bubbles(); assert(after.length === before.length && after.length >= 6, `before ${before.length} after ${after.length}`);
  });
  await step('AI error → "Not sent · Tap to retry", no outage banner; retry sends the same message once', async () => {
    await mode('error', true);
    const n0 = await userBubs();
    await box.fill('Will this fail?'); await box.press('Enter');
    await page.locator('.bub-fail').waitFor({ timeout: 15000 });
    assert(!(await page.locator('.netbar, .net-banner, [class*=netbar]').filter({ hasText: /trouble|down|outage/i }).count()), 'outage banner shown for an AI error');
    await page.screenshot({ path: `${SHOTS}/m2-failed.png` });
    await mode('ok', true);
    await page.locator('.bub-fail').click();
    await page.locator('.bub.ai', { hasText: 'Reply 1 to: Will this fail?' }).waitFor({ timeout: 8000 });
    assert(await userBubs() === n0 + 1, 'retry duplicated the message');
    assert(!(await page.locator('.bub-fail').count()), 'failed marker still shown');
    const m = (await reqs())[0].body.messages; assert(m.at(-1).content === 'Will this fail?' && m.filter(x => x.content === 'Will this fail?').length === 1, 'retry history wrong');
  });
  await step('network failure → clear message and retry works', async () => {
    await page.route('**/api/mentor', r => r.abort('internetdisconnected'));
    await box.fill('Offline test'); await box.press('Enter');
    await page.locator('.bub-fail', { hasText: /connection|offline|reach/i }).waitFor({ timeout: 6000 });
    await page.unroute('**/api/mentor'); await mode('ok', true);
    await page.locator('.bub-fail').click();
    await page.locator('.bub.ai', { hasText: 'Reply 1 to: Offline test' }).waitFor({ timeout: 8000 });
  });
  await step('refresh while a message is sending → marked not sent with retry (no stuck spinner)', async () => {
    await mode('slow', true);
    await box.fill('Cut off'); await box.press('Enter'); await page.waitForTimeout(400);
    await page.reload(); await page.waitForTimeout(1500);
    await page.locator('.bub-fail').waitFor({ timeout: 3000 });
    assert(!(await page.locator('.typing-bub').count()), 'typing indicator stuck after refresh');
    assert(await sendBtn.isDisabled() === true, 'empty composer should keep send disabled');
    await page.locator('.bub-fail').click();
    await page.locator('.bub.ai', { hasText: 'Cut off' }).waitFor({ timeout: 8000 });
  });
  await step('empty or whitespace message never sends', async () => {
    await mode('ok', true);
    await box.fill('   '); await box.press('Enter'); await page.waitForTimeout(600);
    assert((await reqs()).length === 0, 'blank message was sent');
  });
  await step('invalid AI key on the server → honest "not switched on" message', async () => {
    await mode('auth', true);
    await box.fill('Key test'); await box.press('Enter');
    await page.locator('.bub-fail', { hasText: 'isn’t switched on' }).waitFor({ timeout: 8000 });
    await mode('ok', true); await page.locator('.bub-fail').click();
    await page.locator('.bub.ai', { hasText: 'Key test' }).waitFor({ timeout: 8000 });
  });
  await step('desktop width: composer and bubbles usable', async () => {
    await page.setViewportSize({ width: 1280, height: 860 }); await page.waitForTimeout(400);
    await box.fill('Desktop check'); await box.press('Enter');
    await page.locator('.bub.ai', { hasText: 'Desktop check' }).waitFor({ timeout: 8000 });
    await page.screenshot({ path: `${SHOTS}/m3-desktop.png` });
  });
  await step('daily free limit → clear limit message, visible above the composer', async () => {
    await page.setViewportSize({ width: 390, height: 844 }); await page.waitForTimeout(300);
    for (let i = 0; i < 12 && !(await page.locator('.bub-fail', { hasText: 'free mentor messages' }).count()); i++) {
      await box.fill('Limit ' + i); await box.press('Enter'); await page.waitForTimeout(900);
    }
    const f = page.locator('.bub-fail', { hasText: 'free mentor messages' }).last(); await f.waitFor({ timeout: 5000 }); await page.waitForTimeout(900);
    const fb = await f.boundingBox(), cb = await page.locator('.composer input').boundingBox();
    assert(/See Pro/.test(await f.innerText()), 'limit notice should offer Pro, not a retry'); assert(fb.y + fb.height <= cb.y + 2, `limit message hidden behind the composer (${fb.y + fb.height} > ${cb.y})`);
    await page.screenshot({ path: `${SHOTS}/m4-limit.png` });
  });
  await step('no page errors', async () => assert(!errors.length, errors.slice(0, 3).join(' | ')));
  console.log(`\n${passed} passed, ${failed} failed`);
  await browser.close(); process.exit(failed ? 1 : 0);
})();
