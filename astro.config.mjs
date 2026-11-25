// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import vercel from '@astrojs/vercel';

/* OUTPUT STAYS STATIC. The home, conference and work pages have no reason
   to run on a server -- they are the same bytes for everybody and should
   be served from the edge as files.

   The SHOP routes opt out individually with `export const prerender =
   false`, which hands them to ISR. That inverts the economics of keeping
   the catalogue current:

     client-side polling   2 Wix requests per visitor per minute
     ISR                   1 Wix request per minute, for everyone

   At 1,000 visitors an hour that is ~2,000 requests against ~60. Wix's
   documented ceiling is around 200 requests a minute per app, so the
   polling version ran out of headroom at roughly a hundred people
   browsing at once -- which is a conference crowd sharing a link, not a
   hypothetical.

   It also deletes a hack: with the product route rendered on demand, a
   product added in Wix has a working page immediately, because the route
   resolves the slug at request time instead of at build. No vercel.json
   rewrite, no client-rendered fallback page.

   ISR_BYPASS_TOKEN is the on-demand purge. A HEAD request to any shop URL
   carrying `x-prerender-revalidate: <token>` rebuilds that page now
   rather than at the next expiry, which is what makes a real "publish"
   button possible later. It is a secret: set it in Vercel's environment
   variables, never in the repo. */
export default defineConfig({
  site: 'https://theglowtribe.com',
  integrations: [sitemap()],
  adapter: vercel({
    isr: {
      /* 60s: the shop is correct within a minute of a Wix edit, and a
         burst of traffic still costs one upstream request. */
      expiration: 60,
      /* The bag, the checkout and the confirmation are per-visitor: they
         render from localStorage, so there is nothing worth caching and
         plenty worth getting wrong.

         /shop/prices.json is deliberately NOT excluded. It is what the
         payment endpoint trusts when it totals an order, and the risk to
         avoid is not staleness -- it is DISAGREEMENT. A live till against
         a 60s-cached shop would quote one price and charge another; both
         on the same 60s cache can only ever be stale together, which is
         the failure nobody notices or minds. */
      exclude: ['/shop/cart', '/shop/checkout', '/shop/confirmation'],
      bypassToken: process.env.ISR_BYPASS_TOKEN,
    },
  }),
});
