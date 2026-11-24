/* THE PRICE MANIFEST — 3 Nov 2026.

   The one thing a checkout must never trust is the browser. The cart in
   localStorage holds slugs and quantities; it does NOT hold prices, and
   the payment endpoint does not read a price from the request. It reads
   this file.

   Generated at build from whatever merch.ts resolved to — Wix when it is
   connected, the local fallback when it is not — so there is exactly one
   place a price is decided. The Apps Script endpoint fetches this, totals
   the order itself, and hands Paystack a figure the customer never
   touched. Change a price in Wix, rebuild, and the till agrees with the
   shop in the same moment the shop changes.

   Public on purpose: it is the same prices already printed on every
   product page. Nothing here is a secret. */
import type { APIRoute } from 'astro';
import { loadProducts, priceOf, imageSrc } from '../../data/merch';

export const prerender = true;

export const GET: APIRoute = async () => {
  const products = await loadProducts();

  const body = {
    currency: 'NGN',
    generatedAt: new Date().toISOString(),
    items: Object.fromEntries(
      products.map(p => [
        p.slug,
        {
          name: p.name,
          amount: priceOf(p),
          sizes: p.sizes,
          wixId: p.wixId ?? null,
          /* 24 Nov: the bag and the checkout recap had no thumbnails,
             because the manifest was built for pricing and the pages read
             nothing else. Recognising what you are buying is most of what
             a cart is for. */
          image: imageSrc(p.card),
        },
      ]),
    ),
  };

  return new Response(JSON.stringify(body, null, 2), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      /* Short cache: the manifest only changes on a rebuild, but a stale
         copy would misprice an order, and that is the one thing worth a
         round trip. */
      'Cache-Control': 'public, max-age=60',
    },
  });
};
