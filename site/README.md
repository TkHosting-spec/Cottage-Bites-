# Millionaire Habits OS website

Static site: `index.html` + `assets/`. No build tools needed to host it.

## Edit products, prices and links
Open `page.html` and find the `EDIT HERE` block near the bottom:
- `STORE` is your Payhip store (https://payhip.com/mhos). Every Buy button uses it.
- For each guide, set `link` to that product's own Payhip link (e.g. `https://payhip.com/b/AbC1`) so Buy goes straight to it,
  and `price` to what you want shown (e.g. `"$12"`). Leave either empty to fall back to the store / hide the price.
Then run `python3 build.py` to regenerate `index.html`.

## Put it online (free)
- **Netlify Drop:** go to app.netlify.com/drop and drag this `site` folder in. You get a live link; add your own domain later.
- **Cloudflare Pages / Vercel / GitHub Pages:** point them at this folder; no build command, output folder = `site`.

`page.html` is the source used for the claude.ai preview; `index.html` is the same page wrapped for normal hosting.
