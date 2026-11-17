/* WIX HEADLESS — the catalogue source. 3 Nov 2026.

   Client requirement, verbatim: "the user should be able to edit add and
   remove items from the store through wix". So Wix owns the catalogue and
   this site renders it. Nobody edits a .ts file to add a t-shirt.

   WHY HEADLESS AND NOT A WIX SITE. The Glow Tribe already has a site, and
   it is this one. Wix Headless is the arrangement where Wix runs the
   back of the shop -- products, images, variants, stock, orders, checkout
   -- and hands the front to whatever you have already built. Wix Headless
   is free to connect: no API fees, no developer tier. Taking real money
   needs a Wix Premium plan (from ~$29/mo); building and reading the
   catalogue does not.

   WHEN THE CATALOGUE UPDATES. This is a static build, so products are
   fetched at BUILD time, not in the visitor's browser. That keeps the shop
   as fast and as crawlable as the rest of the site. The cost is that a
   change in the Wix dashboard appears after a rebuild, so the host needs a
   deploy hook wired to Wix's "product updated" webhook. See SHOP_SETUP.md.

   UNTIL IT IS CONNECTED. No WIX_CLIENT_ID means no Wix call: merch.ts
   falls back to the seven pieces the client supplied as mockups, and the
   site builds exactly as it does today. The import below is dynamic and
   wrapped, so a missing package or a bad key degrades to that fallback
   instead of failing the build. A shop that silently shows last week's
   catalogue is recoverable; a shop that will not build is not. */

import type { Product, Brand } from './merch';

/* Wix Collections carry the brand. Two collections, named exactly this in
   the Wix dashboard, are what split ₦25,000 from ₦20,000 on this site.
   A product in neither lands in `omnidot` and is flagged in the build log
   rather than dropped -- losing a product silently is the worse failure. */
const COLLECTION_TO_BRAND: Record<string, Brand> = {
  'the glow tribe': 'glowtribe',
  'glow tribe': 'glowtribe',
  glowtribe: 'glowtribe',
  omnidot: 'omnidot',
};

const slugify = (s: string) =>
  s.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export interface WixFetchResult {
  products: Product[];
  source: 'wix' | 'fallback';
  note?: string;
}

export async function fetchWixProducts(): Promise<WixFetchResult | null> {
  const clientId = import.meta.env.WIX_CLIENT_ID;
  if (!clientId) return null;

  try {
    const { createClient, OAuthStrategy } = await import('@wix/sdk');
    const { products: wixProducts, collections } = await import('@wix/stores');

    const wix = createClient({
      modules: { products: wixProducts, collections },
      auth: OAuthStrategy({ clientId }),
    });

    const [{ items }, collectionList] = await Promise.all([
      wix.products.queryProducts().limit(100).find(),
      wix.collections.queryCollections().limit(100).find(),
    ]);

    /* collection id -> brand, resolved once rather than per product */
    const brandOf = new Map<string, Brand>();
    for (const c of collectionList.items ?? []) {
      const key = (c.name ?? '').toLowerCase().trim();
      if (c._id && COLLECTION_TO_BRAND[key]) brandOf.set(c._id, COLLECTION_TO_BRAND[key]);
    }

    const unmapped: string[] = [];

    const mapped: Product[] = (items ?? []).map(p => {
      const name = p.name ?? 'Untitled';
      const ids: string[] = (p.collectionIds ?? []) as string[];
      const brand = ids.map(id => brandOf.get(id)).find(Boolean) as Brand | undefined;
      if (!brand) unmapped.push(name);

      /* Wix media come back as full CDN URLs; merch.ts's imageSrc() only
         prefixes bare local filenames, so anything starting with http is
         passed through untouched. */
      const images = (p.media?.items ?? [])
        .map(m => m.image?.url)
        .filter((u): u is string => Boolean(u));

      return {
        slug: p.slug ?? slugify(name),
        name,
        brand: brand ?? 'omnidot',
        category: /hood|sweat|crew/i.test(name) ? 'Hoodies & Sweats' : 'T-shirts',
        card: images[0] ?? '',
        images: images.length ? images : [''],
        /* Wix's own price wins once Wix is the source of truth. The flat
           brand rule stays as the fallback for anything left at zero. */
        price: p.priceData?.price ?? undefined,
        sizes:
          p.productOptions
            ?.find(o => /size/i.test(o.name ?? ''))
            ?.choices?.map(c => c.description ?? c.value ?? '')
            .filter(Boolean) ?? ['S', 'M', 'L', 'XL'],
        wixId: p._id ?? undefined,
      } as Product;
    });

    if (!mapped.length) {
      return { products: [], source: 'fallback', note: 'Wix returned no products' };
    }

    return {
      products: mapped,
      source: 'wix',
      note: unmapped.length
        ? `In neither brand collection, filed under Omnidot: ${unmapped.join(', ')}`
        : undefined,
    };
  } catch (err) {
    /* Never fail the build on the shop's account. */
    return {
      products: [],
      source: 'fallback',
      note: `Wix fetch failed (${(err as Error).message}); using the local catalogue`,
    };
  }
}
