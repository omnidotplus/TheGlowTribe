/* Refresh any shop grid in place after load. See shop-live.js for why this
   exists and why it usually does nothing. */
import { liveCatalogue, byBrand, fingerprint, naira } from '/scripts/shop-live.js';

const card = p => `
  <a class="shop-card" href="/shop/product/${p.slug}">
    <div class="shop-card__slot">
      <img src="${p.card}" alt="${p.name}" width="800" height="1000" loading="lazy" decoding="async">
    </div>
    <div class="shop-card__cap">
      <span class="shop-card__name">${p.name}</span>
      <span class="shop-card__price">${naira(p.price)}</span>
      <ul class="shop-card__sizes">${p.sizes.map(s => `<li>${s}</li>`).join('')}</ul>
    </div>
  </a>`;

/* What the page was BUILT with, read back off the DOM. Comparing against
   this -- rather than refetching and repainting unconditionally -- is what
   keeps the common case free. */
function rendered(grid) {
  return [...grid.querySelectorAll('.shop-card')].map(a => ({
    slug: (a.getAttribute('href') || '').split('/').pop(),
    name: a.querySelector('.shop-card__name')?.textContent ?? '',
    price: Number((a.querySelector('.shop-card__price')?.textContent ?? '').replace(/[^\d]/g, '')),
    card: a.querySelector('img')?.getAttribute('src') ?? '',
  }));
}

export async function refreshGrids() {
  const grids = [...document.querySelectorAll('[data-live-grid]')];
  if (!grids.length) return;

  let live;
  try { live = await liveCatalogue(); } catch { return; }   /* keep the built page */
  if (!live.length) return;

  for (const grid of grids) {
    const brand = grid.dataset.liveGrid;
    const want = brand === 'all' ? live : byBrand(live, brand);
    if (fingerprint(want) === fingerprint(rendered(grid))) continue;   /* the usual case */

    const section = grid.closest('[data-live-section]') || grid;
    if (!want.length) { section.hidden = true; continue; }
    section.hidden = false;
    grid.innerHTML = want.map(card).join('');
  }
}

refreshGrids();
