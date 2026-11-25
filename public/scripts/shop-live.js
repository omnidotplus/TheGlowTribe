/* LIVE CATALOGUE — 24 Nov 2026.

   The shop renders from Wix at BUILD time, which is what puts products in
   the HTML: fast first paint, crawlable, and still standing with JS off or
   Wix down. The cost was that a Wix edit changed nothing until the site
   rebuilt, which made "the client manages the store in Wix" only true on
   a delay.

   So the static page stays exactly as it is, and this refreshes it in
   place after load. Two plain fetches -- an anonymous visitor token, then
   the catalogue. No SDK bundle, no secret: the client ID is visitor-scope
   and designed to sit in a browser.

   THE IMPORTANT PART IS THAT IT USUALLY DOES NOTHING. It fingerprints what
   Wix returns and compares it to what the page was built with. They match
   on almost every load, and nothing is touched -- no reflow, no flicker,
   no images reloading. The DOM is only rewritten when the catalogue has
   genuinely changed, which is the rare case this exists for.

   A failure here is silent by design. If Wix is slow, rate-limiting, or
   down, the visitor keeps the page that was built -- yesterday's
   catalogue, which is almost always still right. */

const CLIENT_ID = '7fd0a40a-a968-4208-8b75-6f75e636e481';
const CACHE_KEY = 'tgt.live.v1';
const CACHE_MS  = 60_000;   /* one browse session, not one page view */

const BRAND_BY_NAME = {
  'the glow tribe': 'glowtribe', 'glow tribe': 'glowtribe',
  glowtribe: 'glowtribe', tgt: 'glowtribe', omnidot: 'omnidot',
};
const BRAND_LABEL = { glowtribe: 'The Glow Tribe', omnidot: 'Omnidot' };
const BRAND_PRICE = { glowtribe: 25000, omnidot: 20000 };

/* THE SAME CATALOGUE HAS TWO MEDIA SHAPES depending on which door you
   come through. The @wix/sdk, which the build uses, hands back a string:

     "wix:image://v1/<id>/<name>#originWidth=..."

   The raw REST API, which this uses because a browser should not ship an
   SDK bundle for two requests, hands back an OBJECT:

     { id: "<id>", image: { id, url, ... } }

   Only the media id matters, so pull it out of whichever arrived and
   build the same transform URL from it. Identical output either way is
   what lets a live card and a built card hit the same cache entry instead
   of downloading the same picture twice -- and what lets the fingerprints
   below compare at all. */
const mediaId = raw => {
  if (!raw) return '';
  if (typeof raw === 'object') return mediaId(raw.id || raw.url || raw.image);
  if (typeof raw !== 'string') return '';
  if (raw.startsWith('wix:image://')) return raw.replace(/^wix:image:\/\/v1\//, '').split('/')[0].split('#')[0];
  const m = raw.match(/\/media\/([^/?#]+)/);          /* already a CDN url */
  return m ? m[1] : '';
};

const wixImage = (raw, w, h) => {
  const id = mediaId(raw);
  return id ? `https://static.wixstatic.com/media/${id}/v1/fill/w_${w},h_${h},al_c,q_80,enc_auto/file.webp` : '';
};

const slugify = s => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

function normalise(w) {
  const name = w.name ?? 'Untitled';
  const brand = BRAND_BY_NAME[(w.brand?.name ?? '').toLowerCase().trim()] ?? 'omnidot';
  const gallery = (w.media?.itemsInfo?.items ?? [])
    .map(m => wixImage(m.image ?? m.url ?? m, 1200, 1500)).filter(Boolean);
  const amount = Number(w.actualPriceRange?.minValue?.amount);
  return {
    slug: w.slug ?? slugify(name),
    name, brand,
    brandLabel: BRAND_LABEL[brand],
    card: wixImage(w.media?.main?.image ?? w.media?.main?.url ?? w.media?.main, 800, 1000)
          || gallery[0] || '',
    images: gallery.length ? gallery : [],
    price: Number.isFinite(amount) ? amount : BRAND_PRICE[brand],
    sizes: w.options?.find(o => /size/i.test(o.name ?? ''))
             ?.choicesSettings?.choices?.map(c => c.name).filter(Boolean) ?? ['S', 'M', 'L', 'XL'],
    category: /hood|sweat|crew/i.test(name) ? 'Hoodies & Sweats' : 'T-shirts',
  };
}

export const naira = n => new Intl.NumberFormat('en-NG',
  { style: 'currency', currency: 'NGN', maximumFractionDigits: 0 }).format(n);

/* Order-independent: Wix does not promise a stable order between calls,
   and a reshuffle is not a change worth repainting for. */
export const fingerprint = list => list
  .map(p => `${p.slug}|${p.name}|${p.price}|${p.card}`)
  .sort().join('~');

export async function liveCatalogue() {
  try {
    const hit = JSON.parse(sessionStorage.getItem(CACHE_KEY) || 'null');
    if (hit && Date.now() - hit.at < CACHE_MS) return hit.products;
  } catch {}

  const tok = await fetch('https://www.wixapis.com/oauth2/token', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ clientId: CLIENT_ID, grantType: 'anonymous' }),
  });
  if (!tok.ok) throw new Error(`wix token ${tok.status}`);
  const { access_token } = await tok.json();

  const res = await fetch('https://www.wixapis.com/stores/v3/products/search', {
    method: 'POST',
    headers: { Authorization: access_token, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      search: { cursorPaging: { limit: 100 } },
      fields: ['MEDIA_ITEMS_INFO', 'URL', 'CURRENCY'],
    }),
  });
  if (!res.ok) throw new Error(`wix search ${res.status}`);

  const products = ((await res.json()).products ?? []).map(normalise);
  try { sessionStorage.setItem(CACHE_KEY, JSON.stringify({ at: Date.now(), products })); } catch {}
  return products;
}

export const bySlug = (list, slug) => list.find(p => p.slug === slug);
export const byBrand = (list, brand) => list.filter(p => p.brand === brand);
