# Shop setup — connecting Wix

The shop is built so that **the client adds, edits and removes products in
Wix**, never in this repo. This is what has to happen once to switch it on.

Right now the site builds from a local fallback list of the seven pieces in
`glowtribe_merch/`. Nothing breaks while Wix is unconnected — the shop shows
that list, the bag and the cart work, and checkout says it isn't connected
yet rather than failing silently.

---

## How a sale works today

**There is no payment gateway, by decision.** Checkout hands the order to a
salesperson on WhatsApp.

```
customer                 this site                      WhatsApp
   │                        │                              │
   ├─ add to bag ──────────▶│ localStorage                 │
   ├─ review order ────────▶│ names, sizes, quantities      │
   ├─ Continue on WhatsApp ─┼─────────────────────────────▶│ 0913 048 6169
   │                        │                              ├─ sizes
   │                        │                              ├─ delivery
   │                        └─ bag kept, nothing charged   └─ payment
```

The message carries **names, sizes and quantities — never prices.** The
total is computed in a browser and a WhatsApp prefill is editable before
it is sent, so quoting money there would turn a tamperable number into
something that reads like an agreed price. The total is shown *on the
page*, beside the line prices that justify it, where it can be checked.

The number lives in two places, both public information printed on the
page anyway: `src/data/merch.ts` and `public/scripts/whatsapp.js`.

**Nothing on this site takes a payment.** No gateway, no secret key, no
webhook, no card field, no PCI question, no monthly plan.

---

## When Paystack comes back

Not now, client's decision. The pieces that make it cheap later are
already here, so this is a note rather than a plan:

- **`/shop/prices.json`** still exists and is still the server-computed
  price list. That was the hard part — a checkout must never price an
  order from numbers the browser handed it, and this is what a payment
  endpoint would read to total an order itself.
- **The bag** (`public/scripts/shop-cart.js`) is unchanged and already
  stores slugs, sizes and quantities only. No prices in localStorage.
- **The Apps Script endpoint** that initialised a Paystack transaction,
  verified the webhook signature, logged orders to a sheet and emailed the
  customer is in git history — `git show 3678fb6^:site/paystack-script.gs`.
  It was working code, not a sketch; it just has nothing to do until
  there is a reason to charge a card.

What you would need at that point: a Paystack account (a **Starter
Business** is enough — BVN and a personal bank account, no CAC, capped at
₦8,000,000 lifetime), the secret key in Script Properties, and the
checkout button pointed back at the endpoint instead of `wa.me`.

---

## Setting up Wix

### Wix — 20 minutes

1. **Create a Headless project** at
   [manage.wix.com](https://manage.wix.com) and add the **Stores** app.
2. **Settings → Headless settings → OAuth apps.** Create one:
   - **Client ID** → goes in `.env` as `WIX_CLIENT_ID`. Safe to share.
   - **Client Secret** → only needed for writing orders back to Wix. Keep
     it; don't paste it into chat.
3. **Store settings → currency → NGN.** Prices come back in dollars
   otherwise.
4. **Add the seven products** (table below). Two fields matter beyond the
   obvious:
   - **Brand** — exactly `The Glow Tribe` or `Omnidot`. This is what sets
     the price on this site.
   - **Slug** — match the slugs in the table, so links land correctly.

### The SDK

**Done.** `@wix/sdk` and `@wix/stores` are in `package.json`, written
against their real type definitions — the V3 catalogue
(`productsV3.searchProducts`), not the V1 API most tutorials still show.

### The client ID

`site/.env` — gitignored, never committed:

```
WIX_CLIENT_ID=xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx
```

Add it to Vercel's environment variables too. The shop routes render on
demand, so this is read on every regeneration, not only at build — if it
is missing in production the shop quietly serves the fallback list in
`src/data/merch.ts` and looks fine while being wrong.

`WIX_API_KEY` and `WIX_SITE_ID` are admin credentials for
`scripts/wix-seed.mjs`. They belong in `.env` only — never in Vercel,
never in the browser, never prefixed `PUBLIC_`. If that key leaks, someone
can delete the catalogue.

### The products

| Product | Brand | Slug | Price |
|---|---|---|---|
| Not Hidden | The Glow Tribe | `not-hidden` | ₦25,000 |
| Created for Good Works | The Glow Tribe | `created-for-good-works` | ₦25,000 |
| Lights Camera Shine | The Glow Tribe | `lights-camera-shine` | ₦25,000 |
| Not Of This World | Omnidot | `not-of-this-world` | ₦20,000 |
| King of Kings | Omnidot | `king-of-kings` | ₦20,000 |
| One God One Majesty | Omnidot | `one-god-one-majesty` | ₦20,000 |
| Omnidot Hoodie | Omnidot | `omnidot-hoodie` | ₦20,000 |

Images are web-ready in `site/public/img/shop/`.

### Keeping the catalogue current

Nothing to wire. The shop routes render on demand and cache for 60
seconds (`astro.config.mjs`), so a change in Wix is live within a minute
with no rebuild, no deploy hook and no button.

`.github/workflows/refresh-catalogue.yml` still runs daily as a safety
net; it is not what makes edits appear.

For an instant purge, a `HEAD` request to a shop URL carrying
`x-prerender-revalidate: $ISR_BYPASS_TOKEN` regenerates that page
immediately. Set `ISR_BYPASS_TOKEN` in Vercel's environment variables to
any random string.

## Open questions for the client

These are in the code as `unconfirmed` and should be settled before the
shop goes live:

1. **The Omnidot hoodie** (`OMNIDOT-2.jpg`) — the yellow panel graphic is
   set vertically in brushed caps and does not resolve at mockup
   resolution. It is listed as "Omnidot Hoodie" because guessing a product
   name wrong is worse than a plain one. What does it say?
2. **King of Kings** — `OMNIDOT-3` is a chess-king print on a black tee;
   `OMNIDOT-5` is a folded darker garment with a *different*, circular
   "King of Kings" print and a **"wearit"** hangtag. Filed as two images of
   one product. Are they one piece or two? And whose brand is "wearit"?
3. **Sizes** — every product currently lists XS/S/M/L, carried over from the
   placeholder build. What was actually printed? (Wix will own this once
   connected.)
4. **Delivery** — the product page now says "Lagos and Warri in 2–4 days,
   elsewhere in 5–7". Invented. What are the real windows and rates?
5. **Two brands, one shop** — The Glow Tribe's shop currently sells Omnidot
   merch alongside its own. Deliberate?
