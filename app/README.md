# Millionaire Habits OS — the app

Installable web app (PWA). Works fully offline; going online adds weekly leagues, worldwide chat and Pro.

- `src/` — the app (Preact). Everything a person does is saved on their phone first (`localStorage`).
- `worker/` — one Cloudflare Worker: serves the app and the `/api`. Accounts, leagues, partner and sync live in D1; chat lives in a Durable Object (`ChatRoom`).
- `public/` — fonts (Inter Tight, OFL), icons, service worker, manifest.

## Run it locally

```
npm install
npm run db:local                                   # creates the local database
echo "ADMIN_KEY=any-long-test-key-123" > .dev.vars # local admin key (never commit)
npm run dev                                        # builds, then http://127.0.0.1:8787
```

## Put it live (your Cloudflare account, free plan is enough)

1. `npx wrangler login`
2. `npx wrangler d1 create mhos` and paste the `database_id` it prints into `wrangler.jsonc` (replace `REPLACE_WITH_YOUR_D1_ID`).
3. `npx wrangler d1 execute mhos --remote --file=worker/schema.sql`
4. `npx wrangler secret put ADMIN_KEY` (a long random string, 16+ characters; keep it private)
5. `npm run deploy`
6. Optional: in the Cloudflare dashboard, add a custom domain such as `app.yourdomain.com` to the `mhos-app` Worker.

People install it from the browser: iPhone Safari → Share → Add to Home Screen; Android Chrome → Install app.

## Pro and payments

Prices shown: $4.99 a month, $39.99 a year. Until a payment provider is connected, the Start Pro button says "Payments open soon".
To connect one, set `BILLING_PROVIDER` in `wrangler.jsonc` and fill in `/api/billing/checkout` and `/api/billing/webhook` in `worker/index.js` (the webhook sets `users.pro_until`).

Give someone Pro by hand (support, testers):

```
curl -X POST https://<your-app>/api/admin/grant -H "x-admin-key: <ADMIN_KEY>" -H "content-type: application/json" -d '{"username":"name","days":30}'
```

Also `/api/admin/ban` `{"username":"name"}` and `/api/admin/hide` `{"room":"world","id":"<message id>"}`.

## Chat safety

Links are blocked, one message every 3 seconds, 400 characters max, rude words masked, 3 reports hide a message automatically, people can block others on their phone. No private messages. Chat is for 13+.
