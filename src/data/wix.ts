/* WIX HEADLESS — the catalogue source. 3 Nov 2026.

   Client requirement, verbatim: "the user should be able to edit add and
   remove items from the store through wix". So Wix owns the catalogue and
   this site renders it. Nobody edits a .ts file to add a t-shirt.

   THE THREE LAYERS, because they get confused for each other:
     Wix Headless  the catalogue, the CMS, the cart, the checkout page.
                   Free to connect -- no API fees, no developer tier.
     Wix Premium   the right to take money at all. From ~$29/mo. Required
                   before ANY payment provider can be connected.
     Paystack      the gateway that actually clears the Naira. An official
                   Wix payment provider in Nigeria, connected inside the
                   Wix dashboard, not from this codebase.
   Paystack is not an alternative to Wix here; it is what makes Wix able to
   charge in NGN. The repo's original comment had it right all along: "the
   Wix-hosted payment handoff ... once Paystack clears the charge".

   WHEN THE CATALOGUE UPDATES. This is a static build, so products are
   fetched at BUILD time, not in the visitor's browser. That keeps the shop
   as fast and as crawlable as the rest of the site. The cost is that a
   change in the Wix dashboard appears after a rebuild, so the host needs a
   deploy hook wired to Wix's product webhook. See SHOP_SETUP.md.

   UNTIL IT IS CONNECTED. No WIX_CLIENT_ID means no Wix call: merch.ts
   falls back to the seven pieces the client supplied as mockups, and the
   site builds exactly as it does today. The import below is dynamic and
   wrapped, so a missing package, an expired key or a bad response degrades
   to that fallback instead of failing the build. A shop showing last
   week's catalogue is recoverable; a shop that will not build is not.

   Written against the installed @wix/stores types (V3 catalogue --
   productsV3.searchProducts, not the V1 products.queryProducts the older
   tutorials show), not from memory. */

import type { Product, Brand } from './merch';

/* BRAND comes from Wix's own Brand field on the product -- one field the
   client sets from a dropdown, rather than collection membership that has
   to be mapped by name and silently mis-prices anything filed wrong.
   Brand is what sets the price on this site, so it has to be the hardest
   thing in the dashboard to get wrong. */
const BRAND_BY_NAME: Record<string, Brand> = {
  'the glow tribe': 'glowtribe',
  'glow tribe': 'glowtribe',
  glowtribe: 'glowtribe',
  tgt: 'glowtribe',
  omnidot: 'omnidot',
};

/* WIX MEDIA ARE NOT URLS. Measured against the live catalogue: `url` comes
   back undefined and the real field is `image`, holding

     wix:image://v1/<mediaId>/<filename>#originWidth=3000&originHeight=3000

   which no <img> can load. The mediaId is the only part that matters; the
   rest is a display name and the source dimensions.

   Running it through Wix's own CDN transform rather than linking the
   original is not a nicety: the first demo product's untouched file is
   4.6MB, and the same image filled to 800x1000 is 98KB. `enc_auto`
   negotiates WebP from the Accept header, so browsers get WebP and
   anything older still gets a JPEG. */
const wixImage = (raw: string | undefined, w: number, h: number): string => {
  if (!raw) return '';
  if (/^https?:\/\//.test(raw)) return raw;        /* already a URL */
  const id = raw.replace(/^wix:image:\/\/v1\//, '').split('/')[0].split('#')[0];
  if (!id) return '';
  return `https://static.wixstatic.com/media/${id}` +
         `/v1/fill/w_${w},h_${h},al_c,q_80,enc_auto/file.webp`;
};

/* The card slot is 4:5 and the gallery reuses the ratio, so both crops are
   the same shape at two sizes rather than two shapes to reason about. */
const CARD = [800, 1000] as const;
const FULL = [1200, 1500] as const;

const slugify = (s: string) =>
  s.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export interface WixFetchResult {
  products: Product[];
  source: 'wix' | 'fallback';
  note?: string;
  debug?: string;
}

/* The observed failure is not auth, it is the network: undici throws
   `TypeError: System error occurred: {}` out of OAuthStrategy's token
   fetch, intermittently, on an otherwise working key. Falling back on the
   first blip means one bad second during a deploy ships a stale catalogue
   and nobody notices. Three tries with a short backoff turns that from a
   coin flip into something that effectively does not happen. */
const RETRIES = 3;
const pause = (ms: number) => new Promise(r => setTimeout(r, ms));

export async function fetchWixProducts(): Promise<WixFetchResult | null> {
  const clientId = import.meta.env.WIX_CLIENT_ID;
  if (!clientId) return null;

  let lastErr: unknown = null;
  for (let attempt = 1; attempt <= RETRIES; attempt++) {
    try {
      return await attemptFetch(clientId);
    } catch (err) {
      lastErr = err;
      if (attempt < RETRIES) {
        console.warn(`[shop] Wix attempt ${attempt} failed, retrying`);
        await pause(attempt * 600);
      }
    }
  }

  return {
    products: [],
    source: 'fallback',
    note: `Wix fetch failed after ${RETRIES} tries ` +
          `(${(lastErr as Error)?.message}); using the local catalogue`,
  };
}

async function attemptFetch(clientId: string): Promise<WixFetchResult> {
  {
    const { createClient, OAuthStrategy } = await import('@wix/sdk');
    const { productsV3 } = await import('@wix/stores');

    /* Visitor auth needs only the client ID -- no secret, nothing to leak
       into a static build. The SDK mints its own anonymous token on the
       first call. */
    const wix = createClient({
      modules: { productsV3 },
      auth: OAuthStrategy({ clientId }),
    });

    /* MEDIA_ITEMS_INFO and URL are opt-in on V3 -- without them the
       response carries only the main image and no product URL. There is
       deliberately no 'BRAND' here: it is not one of the RequestedFields
       values (checked against the installed enum, which would have failed
       the request), because brand comes back on every product by default. */
    const res = await wix.productsV3.searchProducts(
      { cursorPaging: { limit: 100 } },
      { fields: ['MEDIA_ITEMS_INFO', 'URL', 'CURRENCY'] },
    );

    const items = res.products ?? [];
    if (!items.length) {
      return { products: [], source: 'fallback', note: 'Wix returned no products' };
    }

    const unbranded: string[] = [];

    const mapped: Product[] = items.map(w => {
      const name = w.name ?? 'Untitled';
      const brand = BRAND_BY_NAME[(w.brand?.name ?? '').toLowerCase().trim()];
      if (!brand) unbranded.push(name);

      /* media.main is the card; itemsInfo.items is the gallery. `url` is
         preferred where Wix provides it and `image` is the wix:image://
         URI it actually sends -- see wixImage above. */
      const gallery = (w.media?.itemsInfo?.items ?? [])
        .map(m => wixImage(m.url ?? m.image, FULL[0], FULL[1]))
        .filter(Boolean);
      const main = wixImage(w.media?.main?.url ?? w.media?.main?.image, CARD[0], CARD[1])
                || gallery[0] || '';

      /* actualPriceRange.minValue.amount is a STRING ("25000.00"). Number()
         on undefined is NaN, which would render "₦NaN", so an unparseable
         price falls through to the brand rule instead. */
      const raw = w.actualPriceRange?.minValue?.amount;
      const parsed = raw != null ? Number(raw) : NaN;

      const sizes = w.options
        ?.find(o => /size/i.test(o.name ?? ''))
        ?.choicesSettings?.choices?.map(c => c.name ?? '')
        .filter(Boolean);

      return {
        slug: w.slug ?? slugify(name),
        name,
        brand: brand ?? 'omnidot',
        category: /hood|sweat|crew/i.test(name) ? 'Hoodies & Sweats' : 'T-shirts',
        card: main,
        images: gallery.length ? gallery : [main],
        price: Number.isFinite(parsed) ? parsed : undefined,
        sizes: sizes?.length ? sizes : ['S', 'M', 'L', 'XL'],
        wixId: w._id ?? undefined,
        wixUrl: w.url ?? undefined,
        inStock: w.inventory?.availabilityStatus
          ? w.inventory.availabilityStatus !== 'OUT_OF_STOCK'
          : undefined,
      } as Product;
    });

    /* THE BLACKOUT GUARD.
       A Wix store with no locations and no inventory records -- which is
       what a Headless project looks like until someone configures stock in
       the dashboard -- reports availabilityStatus OUT_OF_STOCK for every
       single product. Trusting that marks the entire shop sold out and the
       business takes nothing, which is a far worse failure than showing one
       sold-out tee as available.

       So: every product out of stock is read as "stock was never set up",
       not as "we sold everything". A partial sell-out is believed, because
       that can only come from real tracking. */
    const allOut = mapped.length > 0 && mapped.every(p => p.inStock === false);
    if (allOut) {
      console.warn('[shop] every product reports OUT_OF_STOCK — reading that as ' +
                   'inventory not configured in Wix, and ignoring stock. Set ' +
                   'stock per product in the Wix dashboard to enable sold-out states.');
      for (const p of mapped) p.inStock = undefined;
    }

    return {
      products: mapped,
      source: 'wix',
      note: unbranded.length
        ? `No recognised Brand set, priced as Omnidot: ${unbranded.join(', ')}`
        : undefined,
    };
  }
}
