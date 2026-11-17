# Shop setup — connecting Wix

The shop is built so that **the client adds, edits and removes products in
Wix**, never in this repo. This is what has to happen once to switch it on.

Right now the site builds from a local fallback list of the seven pieces in
`glowtribe_merch/`. Nothing breaks while Wix is unconnected — the shop shows
that list, the bag and the cart work, and checkout says it isn't connected
yet rather than failing silently.

---

## Wix and Paystack are not alternatives

They are two different jobs, and in this build they never touch each other's.

| Layer | Job | Cost |
|---|---|---|
| **Wix Headless** | The catalogue. Where the client adds, edits and removes products. | **Free.** |
| **Paystack** | The money. Card, transfer, USSD, Verve. | **1.5%** per transaction. |
| **Apps Script** | The backend a static site doesn't have. Decides the amount, verifies the charge. | **Free.** |

**No Wix Premium.** Premium is what Wix charges to run *its own* checkout.
This shop doesn't use it — the bag is on this site and the payment is
Paystack's, so Wix's payment plan never enters into it. Wix is a CMS here,
nothing more.

(Worth knowing: Wix Payments doesn't operate in Nigeria anyway. Even on
Premium you'd be connecting Paystack, DPO, SeerBit or PayPal. So the only
thing Premium would buy is Wix's cart — which we've replaced.)

---

## WHAT YOU NEED TO GET

Two accounts. Both free to open.

### Paystack — 15 minutes

1. **Create an account** at [paystack.com](https://paystack.com).

   A **Starter Business** is enough to run this shop — BVN and a personal
   bank account, no CAC. It caps **lifetime** collections at ₦8,000,000
   (roughly 320-400 pieces at these prices) and withholds Transfers,
   Terminals and Identity Verification, none of which this shop uses.
   Upgrading to a Registered Business later keeps the same account and
   keys, so nothing here breaks.

   The thing to decide before opening it: a Starter settles to a *personal*
   account matching the BVN, so the tribe's merch revenue lands in one
   individual's account. Legal and common, but worth agreeing with the
   client rather than defaulting into.
2. **Settings → API Keys & Webhooks**, copy the **Secret Key**.
   - `sk_test_…` while we're testing
   - `sk_live_…` when you go live
   - The **Public Key is not needed** — the secret key lives on the server
     and the browser never gets a key at all.
3. **Set the webhook URL** on that same page to the Apps Script `/exec` URL
   from step 3 below, with `?signature=` on the end.

**Send me the TEST secret key only.** I'll prove a full transaction end to
end with Paystack's test card. Don't send me a live key — swap that in
yourself at the end.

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

### What I need from you

| | |
|---|---|
| Paystack **test** secret key | to prove a real transaction completes |
| Wix **client ID** | to switch the catalogue over from the fallback list |
| Where the site is deployed | Netlify / Vercel / something else — for the rebuild hook |

Nothing else. I don't need your live key, your Wix password, or your bank
details, and I won't ask for them.

---

## 1. The SDK

**Done.** `@wix/sdk` and `@wix/stores` are in `package.json`, written
against their real type definitions — the V3 catalogue
(`productsV3.searchProducts`), not the V1 API most tutorials still show.

## 2. Deploy the payment endpoint

`paystack-script.gs` is the backend. It is the reason a customer cannot
change what they are charged.

1. Open the Google Sheet that already holds registrations →
   **Extensions → Apps Script**.
2. Add a new file, paste in `paystack-script.gs`.
3. **Project Settings → Script Properties**, add:

   | Property | Value |
   |---|---|
   | `PAYSTACK_SECRET_KEY` | `sk_test_…` then `sk_live_…` |
   | `SITE_URL` | `https://theglowtribe.com` |
   | `WIX_CLIENT_ID` | *(optional — for writing orders back)* |
   | `WIX_CLIENT_SECRET` | *(optional — same)* |

4. **Deploy → New deployment → Web app.**
   - Execute as: **Me**
   - Who has access: **Anyone**

   That second setting is the trap `REGISTRATION_SETUP.md` already warns
   about — "Anyone with Google account" silently fails for logged-out
   visitors.
5. Copy the `/exec` URL into `site/.env`:

   ```
   PUBLIC_PAY_ENDPOINT=https://script.google.com/macros/s/…/exec
   ```

6. Paste the same URL (plus `?signature=`) into Paystack's webhook field.

## 3. The Wix client ID

`site/.env` — gitignored, never committed:

```
WIX_CLIENT_ID=xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx
PUBLIC_PAY_ENDPOINT=https://script.google.com/macros/s/…/exec
```

Add both to the host's environment settings too, or production builds
won't see them.

## 4. The products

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

## 5. Wire the rebuild

The catalogue is read **at build time**, so a Wix edit appears after a
rebuild.

1. Get a deploy hook URL from the host (Netlify: *Build & deploy → Build
   hooks*; Vercel: *Settings → Git → Deploy Hooks*).
2. Wix → *Settings → Webhooks* → point *Product Created / Updated /
   Deleted* at it.

Client edits a product → site rebuilds → live in about a minute.

---

## How a sale actually flows

```
customer           this site              Apps Script          Paystack
   │                   │                       │                  │
   ├─ add to bag ─────▶│ localStorage           │                  │
   │                   │ (slugs + sizes only)   │                  │
   ├─ checkout ───────▶├── slugs + qty ────────▶│                  │
   │                   │                       ├─ reads prices.json
   │                   │                       ├─ totals it ITSELF │
   │                   │                       ├─ initialize ─────▶│
   │◀────────────────────── authorization_url ─┤                  │
   ├─ pays ───────────────────────────────────────────────────────▶│
   │                                           │◀─ webhook ────────┤
   │                                           ├─ verify ─────────▶│
   │                                           ├─ write to Sheet
   │                                           ├─ email customer
   │                                           └─ create order in Wix*
   │◀─ redirect to /shop/confirmation
```

\* best effort. Admin writes need the Wix client secret, and whether a
free headless project may create orders is **not documented either way**.
If it fails, the payment has already succeeded and the order is already in
the Sheet — only the Wix-side record is missing. Money first, bookkeeping
second.

### Why there is an endpoint and not a Paystack popup

Paystack's popup takes its amount from the page. Anyone with devtools can
change ₦25,000 to ₦100 before it opens, and without a secret key you cannot
verify afterwards what was really paid. So the browser here sends **slugs
and quantities, never a price**, and the endpoint re-reads
`/shop/prices.json` and totals the order itself.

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
