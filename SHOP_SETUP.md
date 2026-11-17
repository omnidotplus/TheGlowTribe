# Shop setup — connecting Wix

The shop is built so that **the client adds, edits and removes products in
Wix**, never in this repo. This is what has to happen once to switch it on.

Right now the site builds from a local fallback list of the seven pieces in
`glowtribe_merch/`. Nothing breaks while Wix is unconnected — the shop just
shows that list and every buy button reads "Checkout opening soon".

---

## Wix and Paystack are not alternatives

They are two layers of the same thing, and the original architecture note in
`checkout.astro` had it right: *"the Wix-hosted payment handoff … once
Paystack clears the charge."*

| Layer | What it does | Cost |
|---|---|---|
| **Wix Headless** | The catalogue, the CMS, the cart, the checkout page. The thing the client logs into to add a t-shirt. | **Free.** No API fees, no developer tier. |
| **Wix Premium** | The right to accept money at all. Required before *any* payment provider can be connected. | From **~$29/mo**. |
| **Paystack** | The gateway that actually clears the Naira. An official Wix payment provider in Nigeria. Connected inside the Wix dashboard — this codebase never sees a key. | **1.5%** per transaction. |

So Paystack is not a competitor to Wix here; it is what makes Wix able to
charge in NGN at all.

**It is also not optional.** Wix's own gateway, Wix Payments, is not
available in Nigeria. A Nigerian Wix store has exactly four providers to
choose from — PayPal, **Paystack**, DPO Group and SeerBit — and one of them
must be connected before a single order can be paid for. Paystack is the
one that takes local cards, Verve, USSD and bank transfer.

Neither layer is skippable: the free Wix plan cannot accept payment at all,
and Premium alone still cannot until a provider is connected.

Reading the catalogue is free. Clearing a card is not. The shop can go live
as a browsable showroom today and start taking money the day Premium is on.

---

## 1. Install the SDK

**Done.** `@wix/sdk` and `@wix/stores` are in `package.json`, and
`src/data/wix.ts` is written against their actual installed type
definitions — the V3 catalogue (`productsV3.searchProducts`), not the V1
`products.queryProducts` that most tutorials still show.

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

## 4. Set the Brand on every product

**This is the part that must be exact.** Brand is what sets the price on
this site, and it is read from Wix's own **Brand** field on the product —
not from collections, so there is no name-matching to get wrong and no
product that can fall between two collections.

In Wix → Store Products → (product) → **Brand**, use exactly:

- **The Glow Tribe** → ₦25,000
- **Omnidot** → ₦20,000

A product with no recognised brand still appears — filed under Omnidot and
named in the build log — but it will be priced wrong, so it is worth getting
right. (`The Glow Tribe`, `Glow Tribe`, `GlowTribe` and `TGT` are all
accepted; anything else is not.)

Note that once Wix is the source, **Wix's own price wins** — the flat brand
rule is only the fallback for a product whose price Wix cannot give us.

## 5. Add the products

Seed it with the seven in `src/data/merch.ts` (`FALLBACK_PRODUCTS`). Images
are already web-ready in `site/public/img/shop/`.

| Product | Brand | Price |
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

## 6. Connect Paystack, then paste the checkout URL

**Paystack** (Wix dashboard → *Accept Payments* → *See More Payment
Options* → *Connect* next to Paystack). Paste the Public and Secret keys
from Paystack → *Settings → API Keys & Webhooks*. Two things to watch:

- The site must already be on a **Premium plan** — Wix will not let you
  connect any provider otherwise.
- The **Wix currency and the Paystack currency must match (NGN)**, or
  transactions are declined. Set it in Wix → *Settings → Store settings*.
- Your Paystack account must be **verified** before payouts land.

Then, in `src/data/merch.ts`:

```ts
export const WIX_CHECKOUT_BASE = 'https://your-wix-site.com';
```

Buy buttons go live the moment this is non-empty. Products that arrive from
Wix carry their own product URL, so they become buyable even before this is
filled in.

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
