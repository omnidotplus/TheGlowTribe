# vercel.json

One rewrite, and it is load-bearing.

```json
{ "source": "/shop/product/:slug", "destination": "/shop/product/live" }
```

A product added in Wix gets a card on the shop grids immediately —
`public/scripts/shop-live.js` refreshes those in place after load — but it
has no static page until the next build, because every other product page
is generated at build time from the catalogue as it stood then. A live
listing that links to a 404 is worse than no live listing.

**Vercel checks the filesystem before it applies a rewrite.** So the eight
built product pages keep serving as static HTML exactly as before, and
only an unknown slug falls through to `src/pages/shop/product/live.astro`,
which fetches that one product from Wix in the browser and renders it.

That page is deliberately not crawlable and not instant. It covers the
window between "added in Wix" and "site rebuilt"; the daily build in
`.github/workflows/refresh-catalogue.yml` turns each one into a real
static page.

Do not add a `comment` key to a rewrite object — Vercel validates
`vercel.json` against its schema and rejects unknown keys, which fails the
deploy rather than warning.
