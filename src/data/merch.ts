/* THE REAL CATALOGUE — 3 Nov 2026.

   Replaces the placeholder inventory ("Bushel Overshirt", "Ply Hoodie",
   "Grain Scarf" ...) that was duplicated across shop.astro, shop/all,
   shop/category, shop/checkout and shop/confirmation. Five copies of the
   same list is how prices drift between the landing grid and the checkout
   recap of the same item, which the old comments kept warning about
   without fixing. One array, imported everywhere.

   SOURCE: glowtribe_merch/, nine mockups the client supplied.

   PRICING is per brand, flat, client's rule verbatim: "anything glowtribe
   is 25,000 naira and anything 20,000 is omnidot its in naira". There is
   no per-product price any more, so `price` is derived from `brand` rather
   than typed per row -- a typo cannot put one tee at a different price
   from its brandmates.

   COMMERCE BACKEND: Wix Headless (see wix.ts and SHOP_SETUP.md). Client
   requirement: "the user should be able to edit add and remove items from
   the store through wix" -- so Wix owns the catalogue and nobody edits
   this file to add a t-shirt. The list below is the FALLBACK, used while
   WIX_CLIENT_ID is unset and whenever a Wix fetch fails, so the shop can
   never be taken down by someone else's API. Nothing here ever touches a
   card detail; checkout is Wix's, which is the one line of the original
   architecture worth keeping. */

export type Brand = 'glowtribe' | 'omnidot';

export interface Product {
  /** URL-safe id; matches the Wix product slug, which is what makes the
      product deep link work. */
  slug: string;
  name: string;
  brand: Brand;
  category: 'T-shirts' | 'Hoodies & Sweats';
  /** The grid card image: every source cropped to a common 4:5 so the grid
      is one rhythm. The mockups' own backgrounds still differ -- that is the
      client's photography, not something to repaint. */
  card: string;
  /** Full mockups for the product page gallery, at their native ratios. */
  images: string[];
  /** TODO(client): real size runs. XS–L is carried over from the placeholder
      build; nobody has confirmed what was actually printed. */
  sizes: string[];
  /** Open question flagged to the client — see SHOP_SETUP.md. */
  unconfirmed?: string;
  /** Set by Wix. Overrides the flat brand price once Wix is the source. */
  price?: number;
  /** Wix product id, for the checkout handoff. */
  wixId?: string;
  /** Wix's own product-page URL. Preferred over a slug-built one when Wix
      gives it to us, since Wix owns its own routing. */
  wixUrl?: string;
  /** From Wix's availabilityStatus. Undefined means stock is not being
      tracked, which is NOT the same as sold out -- see wix.ts. */
  inStock?: boolean;
}

/* Brand is the price, so the price is never typed twice. */
export const BRAND_PRICE: Record<Brand, number> = {
  glowtribe: 25000,
  omnidot: 20000,
};

export const BRAND_LABEL: Record<Brand, string> = {
  glowtribe: 'The Glow Tribe',
  omnidot: 'Omnidot',
};

const TEE = ['XS', 'S', 'M', 'L'];

/* The seven pieces the client supplied as mockups (glowtribe_merch/).
   Seed Wix with these, then this array stops being read. */
export const FALLBACK_PRODUCTS: Product[] = [
  /* ---- The Glow Tribe — ₦25,000 ---- */
  {
    slug: 'not-hidden',
    card: 'card-not-hidden',
    name: 'Not Hidden',
    brand: 'glowtribe',
    category: 'T-shirts',
    images: ['gt-not-hidden-solo', 'gt-not-hidden-pair'],
    sizes: TEE,
  },
  {
    slug: 'created-for-good-works',
    card: 'card-good-works',
    name: 'Created for Good Works',
    brand: 'glowtribe',
    category: 'T-shirts',
    images: ['gt-good-works'],
    sizes: TEE,
  },
  {
    slug: 'lights-camera-shine',
    card: 'card-lights-camera-shine',
    name: 'Lights Camera Shine',
    brand: 'glowtribe',
    category: 'T-shirts',
    images: ['gt-lights-camera-shine'],
    sizes: TEE,
  },

  /* ---- Omnidot — ₦20,000 ---- */
  {
    slug: 'not-of-this-world',
    card: 'card-not-of-this-world',
    name: 'Not Of This World',
    brand: 'omnidot',
    category: 'T-shirts',
    images: ['od-not-of-this-world'],
    sizes: TEE,
  },
  {
    slug: 'king-of-kings',
    card: 'card-king-of-kings',
    name: 'King of Kings',
    brand: 'omnidot',
    category: 'T-shirts',
    images: ['od-king-of-kings-tee'],
    sizes: TEE,
  },
  {
    /* 24 Nov, client: "this hoodie is its own thing.. not with the king of
       king shirt". It was filed as a second image of the tee because both
       say King of Kings; they are two garments carrying one design. */
    slug: 'king-of-kings-hoodie',
    card: 'card-king-of-kings-folded',
    name: 'King of Kings Hoodie',
    brand: 'omnidot',
    category: 'Hoodies & Sweats',
    images: ['od-king-of-kings-folded'],
    sizes: TEE,
  },
  {
    slug: 'one-god-one-majesty',
    card: 'card-one-god-one-majesty',
    name: 'One God One Majesty',
    brand: 'omnidot',
    category: 'Hoodies & Sweats',
    images: ['od-one-god-one-majesty'],
    sizes: TEE,
  },
  {
    slug: 'omnidot-hoodie',
    card: 'card-omnidot-hoodie',
    name: 'Omnidot Hoodie',
    brand: 'omnidot',
    category: 'Hoodies & Sweats',
    images: ['od-hoodie-panel'],
    sizes: TEE,
    /* The yellow panel graphic is set vertically in brushed caps and does
       not resolve at mockup resolution. Named for the brand rather than
       guessed at, because a wrong product name is worse than a plain one. */
    unconfirmed: 'What does the yellow panel graphic say? Placeholder name.',
  },
];

/* ---- the checkout handoff ----------------------------------------------
   Wix hosts the cart and the payment. This site never collects a card.

   TODO(client): paste the Wix Headless site URL (Wix dashboard ->
   Settings -> Headless, the "site URL" for the storefront). Until it is
   here, every buy control renders disabled rather than linking nowhere --
   a buy button that silently fails is worse than one that says it is not
   open yet. See SHOP_SETUP.md.

   NOTE: reading the catalogue from Wix is free. TAKING MONEY is not --
   Wix needs a Premium plan (from ~$29/mo) before a real payment clears. */
export const WIX_CHECKOUT_BASE = '';

export const CHECKOUT_READY = WIX_CHECKOUT_BASE !== '';

/* A product that arrived from Wix carries its own URL, so it is buyable
   even before WIX_CHECKOUT_BASE is filled in. */
export const canBuy = (p: Product): boolean => CHECKOUT_READY || Boolean(p.wixUrl);

export function checkoutUrl(p?: Product): string {
  /* Wix hands back a real product URL once it is the source; trust it over
     a slug we assembled ourselves. */
  if (p?.wixUrl) return p.wixUrl;
  if (!WIX_CHECKOUT_BASE) return '#checkout-pending';
  return p ? `${WIX_CHECKOUT_BASE}/product-page/${p.slug}` : WIX_CHECKOUT_BASE;
}

/* ---- derived helpers --------------------------------------------------- */

/* Wix's own price wins when it is there; the client's flat brand rule is
   what fills in until it is. */
export const priceOf = (p: Product): number => p.price ?? BRAND_PRICE[p.brand];

/* en-NG so the group separator is a comma and the symbol is ₦, rather than
   hand-written "₦25,000" strings that have to be kept in sync with a number
   somewhere else. */
const naira = new Intl.NumberFormat('en-NG', {
  style: 'currency',
  currency: 'NGN',
  maximumFractionDigits: 0,
});

export const formatPrice = (p: Product): string => naira.format(priceOf(p));

/* Wix media arrive as absolute CDN URLs; local fallback images are bare
   filenames under /img/shop. One call site, both shapes. */
export const imageSrc = (file: string): string =>
  /^https?:\/\//.test(file) ? file : `/img/shop/${file}.webp`;

export const categories = ['T-shirts', 'Hoodies & Sweats'] as const;

/* ---- the catalogue, from wherever it lives --------------------------
   Memoised, because one render touches this from several components and
   the shop should cost one upstream request per page, not six.

   BUT THE MEMO HAS TO EXPIRE. It was permanent, which was correct for a
   build -- one process, one catalogue, then exit -- and wrong the moment
   these routes became ISR. A serverless function stays warm between
   invocations, so a permanent module-level cache outlives the 60s ISR
   window: the page regenerates on schedule and regenerates with exactly
   the same stale products, forever, until the instance is recycled. The
   symptom is a product added in Wix that never appears no matter how long
   you wait.

   25s is deliberately shorter than the 60s ISR expiry, so every
   regeneration is guaranteed to see fresh data. */
const MEMO_MS = 25_000;
let cached: Product[] | null = null;
let cachedAt = 0;

export async function loadProducts(): Promise<Product[]> {
  if (cached && Date.now() - cachedAt < MEMO_MS) return cached;
  const { fetchWixProducts } = await import('./wix');
  const res = await fetchWixProducts();
  if (res?.note) console.warn(`[shop] ${res.note}`);
  if (res?.source === 'wix' && res.products.length) {
    console.info(`[shop] ${res.products.length} products from Wix`);
    cached = res.products;
  } else {
    if (res) console.info('[shop] using the local fallback catalogue');
    cached = FALLBACK_PRODUCTS;
  }
  cachedAt = Date.now();
  return cached;
}

export const brandOf = (list: Product[], brand: Brand): Product[] =>
  list.filter(p => p.brand === brand);

export const slugOf = (list: Product[], slug: string): Product | undefined =>
  list.find(p => p.slug === slug);

/* Absent means untracked, which is buyable. Only an explicit false is a
   sell-out. */
export const soldOut = (p: Product): boolean => p.inStock === false;
