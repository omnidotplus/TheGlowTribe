# Shop setup — connecting Wix

The shop is built so that **the client adds, edits and removes products in
Wix**, never in this repo. This is what has to happen once to switch it on.

Right now the site builds from a local fallback list of the seven pieces in
`glowtribe_merch/`. Nothing breaks while Wix is unconnected — the shop just
shows that list and every buy button reads "Checkout opening soon".

---

## What this costs

| | Cost |
|---|---|
| Wix Headless — catalogue, CMS, APIs, reading products | **Free.** No API fees, no developer tier. |
| Taking an actual payment | **Wix Premium, from ~$29/mo.** |

Reading the catalogue is free. Clearing a card is not. The shop can go live
as a browsable showroom today and start taking money the day the Premium
plan is on.

---

## 1. Install the SDK

Not installed yet — the attempt timed out on this machine.

```
cd site
npm install @wix/sdk @wix/stores
```

The code already handles the package being missing (`src/data/wix.ts` uses a
dynamic import inside a try/catch), which is why the build currently passes
without it.

## 2. Create the Wix project

1. Sign in at [manage.wix.com](https://manage.wix.com) and create a
   **Headless** project.
2. Add the **Stores** app to it.
3. In **Settings → Headless settings**, create an **OAuth app** with
   *Visitor* permissions and copy the **Client ID**.

## 3. Add the Client ID

Create `site/.env` (it is gitignored — never commit it):

```
WIX_CLIENT_ID=xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx
```

Add the same variable to the host's environment settings so production
builds can read it.

## 4. Create the two collections

**This is the part that must be exact.** Brand is what sets the price on
this site, and brand is read from the Wix collection a product belongs to.
In Wix → Store Products → Collections, create exactly:

- **The Glow Tribe**
- **Omnidot**

Every product must be in one of them. A product in neither still appears —
it is filed under Omnidot and named in the build log — but it will be priced
wrong, so it is worth getting right.

## 5. Add the products

Seed it with the seven in `src/data/merch.ts` (`FALLBACK_PRODUCTS`). Images
are already web-ready in `site/public/img/shop/`.

| Product | Collection | Price |
|---|---|---|
| Not Hidden | The Glow Tribe | ₦25,000 |
| Created for Good Works | The Glow Tribe | ₦25,000 |
| Lights Camera Shine | The Glow Tribe | ₦25,000 |
| Not Of This World | Omnidot | ₦20,000 |
| King of Kings | Omnidot | ₦20,000 |
| One God One Majesty | Omnidot | ₦20,000 |
| Omnidot Hoodie | Omnidot | ₦20,000 |

Set the **product slug** in Wix to match the slug in `merch.ts`
(`not-hidden`, `created-for-good-works`, …) so the deep links from this site
land on the right Wix product page.

Set the currency to **NGN** in Wix → Settings → Store settings, or prices
will come back in dollars.

## 6. Paste the checkout URL

In `src/data/merch.ts`:

```ts
export const WIX_CHECKOUT_BASE = 'https://your-wix-site.com';
```

Buy buttons go live the moment this is non-empty.

## 7. Wire the rebuild

The catalogue is fetched **at build time**, so the site is fully static and
fast — the trade is that a change in Wix shows up after a rebuild.

1. Get a deploy hook URL from the host (Netlify: *Build & deploy → Build
   hooks*; Vercel: *Settings → Git → Deploy Hooks*).
2. In Wix → Settings → Webhooks, point *Product Created / Updated / Deleted*
   at it.

Then: client edits a product in Wix → site rebuilds → live in about a
minute. No code, no deploy, no developer.

---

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
