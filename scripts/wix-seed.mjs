/* WIX CATALOGUE SEEDER — 24 Nov 2026.

   Clears the demo products Wix ships with and creates the client's seven,
   with their images, brands, prices and size options already set.

   WHY THIS IS A SCRIPT AND NOT SOMETHING I RAN. It needs an admin API key:
   broad write access to the whole Wix account. Run it yourself and the key
   never leaves your machine. Nothing in the site build reads these
   variables -- only this file and the Apps Script endpoint do.

     node scripts/wix-seed.mjs                 # dry run, changes nothing
     node scripts/wix-seed.mjs --delete-all    # remove every product
     node scripts/wix-seed.mjs --seed          # create the seven
     node scripts/wix-seed.mjs --delete-all --seed --yes

   Dry run is the default on purpose: --delete-all against the wrong site
   is not recoverable, and the site id is one character different from any
   other site id you own. */

import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { FALLBACK_PRODUCTS, BRAND_PRICE, BRAND_LABEL } from '../src/data/merch.ts';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');

/* ---- config ----------------------------------------------------------- */

function env() {
  /* Reading .env by hand: this runs under bare node, not Vite, so
     import.meta.env does not exist here. */
  let raw = '';
  try { raw = readFileSync(join(ROOT, '.env'), 'utf8'); } catch {}
  const vars = Object.fromEntries(
    raw.split('\n')
       .map(l => l.trim())
       .filter(l => l && !l.startsWith('#') && l.includes('='))
       .map(l => [l.slice(0, l.indexOf('=')).trim(), l.slice(l.indexOf('=') + 1).trim()]),
  );
  return { ...vars, ...process.env };
}

const E = env();
const KEY  = E.WIX_API_KEY;
const SITE = E.WIX_SITE_ID;

const args    = new Set(process.argv.slice(2));
const DRY     = !args.has('--delete-all') && !args.has('--seed');
const DELETE  = args.has('--delete-all');
const SEED    = args.has('--seed');
const YES     = args.has('--yes');

if (!KEY || !SITE) {
  console.error('Missing WIX_API_KEY or WIX_SITE_ID in site/.env');
  process.exit(1);
}

/* ---- transport --------------------------------------------------------- */

async function wix(method, path, body) {
  const res = await fetch(`https://www.wixapis.com${path}`, {
    method,
    headers: {
      /* An API key goes in Authorization raw -- no "Bearer" -- and the site
         it acts on is a separate header, because one key can reach every
         site on the account. */
      Authorization: KEY,
      'wix-site-id': SITE,
      'Content-Type': 'application/json',
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let json = null;
  try { json = text ? JSON.parse(text) : null; } catch {}
  if (!res.ok) {
    const detail = json?.message || text.slice(0, 300);
    throw new Error(`${method} ${path} -> ${res.status}: ${detail}`);
  }
  return json;
}

/* ---- media ------------------------------------------------------------- */

/* Wix will not take an image by local path and the site is not public yet,
   so the bytes go up in two steps: ask for a one-shot upload URL, then PUT
   the file at it. */
async function uploadImage(file) {
  const bytes = readFileSync(join(ROOT, 'public', 'img', 'shop', `${file}.webp`));

  const { uploadUrl } = await wix('POST', '/site-media/v1/files/generate-upload-url', {
    mimeType: 'image/webp',
    fileName: `${file}.webp`,
    parentFolderId: 'media-root',
  });

  const put = await fetch(`${uploadUrl}?filename=${encodeURIComponent(file)}.webp`, {
    method: 'PUT',
    headers: { 'Content-Type': 'image/webp' },
    body: bytes,
  });
  if (!put.ok) throw new Error(`upload ${file}: ${put.status} ${await put.text()}`);

  const out = await put.json();
  /* Measured against the live API: the descriptor is out.file, carrying
     both `id` and a direct `url`. The product payload wants `url` -- it
     rejects `_id`, which is the RESPONSE shape, not the request one. */
  const url = out?.file?.url;
  if (!url) throw new Error(`upload ${file}: no url in ${JSON.stringify(out).slice(0, 200)}`);
  return url;
}

/* ---- the catalogue ----------------------------------------------------- */

async function listProducts() {
  const out = [];
  let cursor;
  do {
    const body = { cursorPaging: { limit: 100, ...(cursor ? { cursor } : {}) } };
    const res = await wix('POST', '/stores/v3/products/search', { search: body });
    out.push(...(res.products ?? []));
    cursor = res.pagingMetadata?.cursors?.next;
  } while (cursor);
  return out;
}

async function deleteAll(products) {
  for (const p of products) {
    await wix('DELETE', `/stores/v3/products/${p._id}`);
    console.log(`  deleted  ${p.name}`);
  }
}

function productPayload(p, mediaUrls) {
  const price = BRAND_PRICE[p.brand];
  return {
    product: {
      name: p.name,
      slug: p.slug,
      productType: 'PHYSICAL',
      visible: true,
      /* Brand is what sets the price on the site. It is the one field that
         must be exact, so it is written from the same table the site reads
         rather than typed twice. */
      brand: { name: BRAND_LABEL[p.brand] },
      physicalProperties: {},
      /* ONE VARIANT PER SIZE. Wix requires every variant to resolve
         exactly one choice of every option, so a single flat variant
         against a four-choice Size option is rejected (428). Prices are
         identical across sizes -- the variants exist to carry stock, not
         to charge differently for an L. */
      variantsInfo: {
        variants: p.sizes.map(size => ({
          price: { actualPrice: { amount: String(price) } },
          physicalProperties: {},
          choices: [{
            optionChoiceNames: {
              optionName: 'Size',
              choiceName: size,
              renderType: 'TEXT_CHOICES',
            },
          }],
        })),
      },
      /* The option must be called exactly "Size": src/data/wix.ts finds
         the size run with /size/i and falls back to S-XL if it misses.
         choiceType is required alongside name -- Wix rejects a choice that
         has neither an id nor both of those. Values from the enum in the
         installed types: CHOICE_TEXT | ONE_COLOR. */
      options: [{
        name: 'Size',
        optionRenderType: 'TEXT_CHOICES',
        choicesSettings: {
          choices: p.sizes.map(s => ({ name: s, choiceType: 'CHOICE_TEXT' })),
        },
      }],
      ...(mediaUrls.length
        ? { media: { itemsInfo: { items: mediaUrls.map(url => ({ url })) } } }
        : {}),
      /* 24 Nov, client: "bible verses as description doesn't make sense".
         A verse is what the design says, not what the product is. */
    },
  };
}

async function seed() {
  for (const p of FALLBACK_PRODUCTS) {
    /* Not p.card: that is the 4:5 crop this site makes for its own grid.
       Wix crops on its CDN, so it only needs the full mockups. */
    const files = p.images;
    const urls = [];
    for (const f of files) {
      try { urls.push(await uploadImage(f)); }
      catch (err) { console.warn(`  ! image ${f}: ${err.message}`); }
    }
    const res = await wix('POST', '/stores/v3/products', productPayload(p, urls));
    console.log(`  created  ${p.name.padEnd(24)} ₦${BRAND_PRICE[p.brand].toLocaleString()}  ` +
                `${BRAND_LABEL[p.brand].padEnd(15)} ${urls.length} image(s)`);
    /* `id`, not `_id`: the create RESPONSE uses id, and checking the
       wrong one printed a "no product id returned" warning under seven
       products that had all been created correctly. */
    if (!(res?.product?.id ?? res?.product?._id)) console.warn('    (no product id returned)');
  }
}

/* ---- run --------------------------------------------------------------- */

console.log(`site ${SITE}`);
const existing = await listProducts();
console.log(`${existing.length} product(s) currently in the catalogue:`);
for (const p of existing) console.log(`  - ${p.name}`);

if (DRY) {
  console.log('\nDry run. Nothing changed.');
  console.log(`Would delete ${existing.length}, create ${FALLBACK_PRODUCTS.length}.`);
  console.log('Re-run with --delete-all --seed --yes to do it.');
  process.exit(0);
}

if (DELETE && existing.length && !YES) {
  console.error(`\nRefusing to delete ${existing.length} products without --yes.`);
  process.exit(1);
}

if (DELETE) { console.log('\ndeleting:'); await deleteAll(existing); }
if (SEED)   { console.log('\nseeding:');  await seed(); }

const after = await listProducts();
console.log(`\ndone — ${after.length} product(s) in the catalogue.`);
