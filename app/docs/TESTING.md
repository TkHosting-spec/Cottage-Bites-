# Testing Proof

## The quick check (run before every deploy)

```bash
cd app
npx vite build                      # the dev server serves dist/
npx wrangler dev --port 8787 > /tmp/wdev.log 2>&1 &   # local Worker + local D1 (uses .dev.vars)
bash tests/reset-local-limits.sh    # clears LOCAL sign-up rate limits only
WDEV_LOG=/tmp/wdev.log SHOTS=/tmp/shots node tests/e2e.cjs
```

`.dev.vars` must set `DEV_EMAIL_LOG=1` (verification emails are written to the log instead of sent),
`ADMIN_KEY` and a test `GOOGLE_CLIENT_ID`. Don't rebuild `dist/` while the suite is running.

`tests/e2e.cjs` drives two real accounts (Ava through the UI, Ben through the API) across 26 steps:
sign-up validation, duplicate emails, discovery with skip and resume, email verification, every tab,
old addresses, goals, stepping stones, daily actions, lessons, the mentor and drafts, profile editing,
link rejection, settings and legal pages, IP reports, community posts, people search, friend requests,
profiles, direct messages, activity, persistence after reload, offline mode, unknown routes, and
"no uncaught errors in the console". A failing step saves `FAIL-<step>.png` in `SHOTS`.

## What we check, and how

| Area | How |
|---|---|
| Functionality | The e2e suite above, plus a click-through of any screen that changed. |
| Security | Passwords are PBKDF2 hashed; sessions expire after 180 days unused; rate limits on sign-up and login; links refused in bios; server checks every request's session; IPs stored only as salted daily hashes. Re-check these on any change to `worker/`. |
| Outages | Simulate with Playwright (`route('**/api/**', 503)`) and `context.setOffline(true)`: the status strip and sheet must appear, local features keep working, and recovery shows "Back online". |
| Performance | `npx vite build` output stays small (one JS bundle, one CSS file); the sky animation pauses when reduced motion is on. |
| Compatibility | 390×844 (phone) and a wide desktop window; iOS Safari and Android Chrome once per release. |
| Usability | Screenshot every main screen with a realistic account and review them side by side: one type scale, no wrapped titles, no "undefined", clear button labels, visible focus rings. |
| Accessibility | Every input has a label, icon buttons have `aria-label`, focus is visible, reduced motion is respected. |

## Releasing

1. Run the quick check (all steps pass).
2. Bump `V` in `public/sw.js` so phones pick up the new version.
3. Run any new migration on the live database (`npx wrangler d1 execute mhos --remote --file=worker/<migration>.sql -y`).
4. `npm run deploy:inline`, then open the live app and check Home, Goals and Messages.

## Mentor messaging (tests/mentor.cjs)

Drives the Mentor screen against a stand-in for the AI service (`tests/ai-stub.cjs`) that records every request and can be made slow, failing or "bad key".
It checks: typing indicator, reply shown without refresh, personal context and full history sent, follow-ups, one message per rapid Enter/click,
leaving mid-reply, refresh keeps history, AI error / network error / cut-off by refresh → "Not sent · Tap to retry" with no duplicate on retry,
blank messages never sent, honest "not switched on" when the key is wrong, the daily free-limit notice (offers Pro, visible above the composer), desktop width.
Setup is in the file's header. The stub is for tests only: production talks to the real Claude API (`AI_BASE_URL` stays unset there).
