# Millionaire Habits OS website

Live site: https://themhos.netlify.app (Netlify project "themhos").

Static site: `index.html` + `assets/`. No build tools needed to host it.

## Waitlist (current mode)
Every guide shows "Join the waitlist". Sign-ups are collected by **Netlify Forms** (form name `waitlist`, fields: name, email, interest).
1. Deploy on Netlify (drag this `site` folder onto app.netlify.com/drop).
2. In the Netlify dashboard: Forms → enable form detection, then redeploy (drag the folder in again).
3. Sign-ups appear under Forms → waitlist. Turn on email notifications there to get each one in your inbox, or export as CSV.
Not on Netlify? Create a free Formspree form and paste its URL into `FORM_ENDPOINT` in `page.html`.

New subscribers instantly get `assets/free/millionaire-mindset-free-preview.pdf` (first 4 pages of Millionaire Mindset).

## Launch day
In `page.html`, in the `EDIT HERE` block: set `LAUNCHED = true`, and give each guide its Payhip `link` and `price`.
Buttons switch to "Buy now". Then run `python3 build.py` and redeploy.

`page.html` is the source used for the claude.ai preview; `index.html` is the same page wrapped for normal hosting. The 3D world uses three.js (r128) and Lenis from public CDNs, with an automatic fallback if WebGL is unavailable.

## Store / checkout page (`checkout.html`)
Standalone store page: complete-system bundle, nine guide cards with descriptions and sample pages, trust strip, how it works, FAQ.
Payments run on Payhip (card, Apple Pay, Google Pay, PayPal); each Buy button opens that product's Payhip checkout in a new tab.
Fill the `EDIT HERE` block in `checkout.html`: `price` and `link` for each guide, `BUNDLE.price/was/link`, and `FOUNDING_CODE` (the Payhip coupon for the 20% founding discount).
Buttons stay "Coming soon" (disabled) until a link is set. Add `checkout.html` to the upload zip next to `index.html`.
