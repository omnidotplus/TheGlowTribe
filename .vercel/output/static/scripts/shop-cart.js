/* THE BAG — 3 Nov 2026.

   localStorage holds SLUGS, SIZES AND QUANTITIES. It deliberately does not
   hold prices. Prices come from /shop/prices.json for display, and the
   payment endpoint re-reads that same manifest server-side before it tells
   Paystack what to charge. Anyone can edit their own localStorage; nobody
   can edit what they get billed.

   No framework. The shop is static and the bag is four operations. */

const KEY = 'tgt.bag.v1';

/* ---- storage ---------------------------------------------------------- */

export function read() {
  try {
    const raw = localStorage.getItem(KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    /* Anything in storage is untrusted input: it survives across deploys,
       it can be hand-edited, and a stale shape would throw on render. */
    return Array.isArray(parsed)
      ? parsed.filter(l => l && typeof l.slug === 'string' && Number(l.qty) > 0)
             .map(l => ({ slug: l.slug, size: String(l.size || ''), qty: Math.min(99, Math.floor(Number(l.qty))) }))
      : [];
  } catch { return []; }
}

function write(lines) {
  try { localStorage.setItem(KEY, JSON.stringify(lines)); } catch {}
  /* One event, so the bag badge, the cart page and the checkout total all
     update from the same write without knowing about each other. */
  dispatchEvent(new CustomEvent('bag:change', { detail: lines }));
}

export function add(slug, size, qty = 1) {
  const lines = read();
  const hit = lines.find(l => l.slug === slug && l.size === size);
  if (hit) hit.qty = Math.min(99, hit.qty + qty);
  else lines.push({ slug, size, qty });
  write(lines);
  return lines;
}

export function setQty(slug, size, qty) {
  let lines = read();
  if (qty <= 0) lines = lines.filter(l => !(l.slug === slug && l.size === size));
  else {
    const hit = lines.find(l => l.slug === slug && l.size === size);
    if (hit) hit.qty = Math.min(99, qty);
  }
  write(lines);
  return lines;
}

export const remove = (slug, size) => setQty(slug, size, 0);
export const clear = () => write([]);
export const count = () => read().reduce((n, l) => n + l.qty, 0);

/* ---- prices ----------------------------------------------------------- */

let manifest = null;

export async function prices() {
  if (manifest) return manifest;
  const res = await fetch('/shop/prices.json', { cache: 'no-cache' });
  if (!res.ok) throw new Error(`prices.json ${res.status}`);
  manifest = await res.json();
  return manifest;
}

export const naira = n =>
  new Intl.NumberFormat('en-NG', {
    style: 'currency', currency: 'NGN', maximumFractionDigits: 0,
  }).format(n);

/* Lines joined to the manifest. A slug that is no longer sold (the client
   deleted it in Wix since the bag was filled) is dropped rather than
   rendered at zero -- and it is reported, so the cart page can say so
   instead of silently shrinking someone's order. */
export async function detailed() {
  const m = await prices();
  const kept = [];
  const dropped = [];
  for (const l of read()) {
    const item = m.items[l.slug];
    if (!item) { dropped.push(l); continue; }
    kept.push({ ...l, name: item.name, amount: item.amount, line: item.amount * l.qty,
                image: item.image || '' });
  }
  if (dropped.length) write(kept.map(({ slug, size, qty }) => ({ slug, size, qty })));
  return { lines: kept, dropped, total: kept.reduce((n, l) => n + l.line, 0) };
}
