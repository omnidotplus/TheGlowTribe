import { t as __exportAll } from "./rolldown-runtime_D8jQpDG7.mjs";
import { d as renderTemplate, f as maybeRenderHead, i as renderComponent, m as addAttribute } from "./server_COL8Qbo0.mjs";
import { n as createComponent } from "./compiler_CR9goa7w.mjs";
import { n as $$Layout, t as $$Nav } from "./Nav_w9IPbnA5.mjs";
import { t as $$DropsNotify } from "./DropsNotify_DMZ2tF16.mjs";
import { a as loadProducts, i as imageSrc, n as brandOf, r as formatPrice, s as soldOut, t as BRAND_LABEL } from "./merch_PLS7lykv.mjs";
// src/pages/shop/all.astro
var all_exports = /* @__PURE__ */ __exportAll({
	default: () => $$All,
	file: () => $$file,
	prerender: () => false,
	url: () => $$url
});
var $$All = createComponent(async ($$result, $$props, $$slots) => {
	const all = await loadProducts();
	const sections = ["glowtribe", "omnidot"].map((brand) => ({
		brand,
		label: BRAND_LABEL[brand],
		items: brandOf(all, brand)
	})).filter((s) => s.items.length > 0);
	return renderTemplate`${renderComponent($$result, "Layout", $$Layout, {
		"title": "Shop all | The Glow Tribe Shop",
		"description": "Every piece, by brand.",
		"pageStylesHref": "/styles/shop.css",
		"bodyClass": "shop"
	}, { "default": ($$result) => renderTemplate`${renderComponent($$result, "Nav", $$Nav, {
		"current": "shop",
		"ctaMuted": true
	})}${maybeRenderHead($$result)}<main class="shop-ember shop-sub__top"><div class="shop-container"><p class="shop-breadcrumb"><a href="/shop">Shop</a> / Shop all</p><!-- 16 Oct, client note: no total-count badge at the top. --><h1 class="shop__h2">Shop all.</h1><!-- FILTER — 16 Oct, client note. Pills toggle a [hidden] attribute
           on the matching section; "All" clears it. Progressive
           enhancement over the already-complete static sections below,
           not a data refetch. --><div class="shop-filter" role="group" aria-label="Filter by brand"><button type="button" data-filter="all" aria-pressed="true">All</button>${sections.map((s) => renderTemplate`<button type="button"${addAttribute(s.brand, "data-filter")} aria-pressed="false">${s.label}</button>`)}</div>${sections.map((s) => renderTemplate`<section class="shop-all__section"${addAttribute(s.brand, "data-category")}${addAttribute(`cat-${s.brand}`, "aria-labelledby")} data-fade><h2 class="shop__eyebrow shop-all__cat"${addAttribute(`cat-${s.brand}`, "id")}>${s.label}</h2><div class="shop-grid">${s.items.map((p) => renderTemplate`<a class="shop-card"${addAttribute(`/shop/product/${p.slug}`, "href")}${addAttribute(soldOut(p) ? "sold-out" : void 0, "data-state")}><div class="shop-card__slot"><img${addAttribute(imageSrc(p.card), "src")}${addAttribute(p.name, "alt")} width="800" height="1000" loading="lazy" decoding="async"></div><div class="shop-card__cap"><span class="shop-card__name">${p.name}</span><span class="shop-card__price">${formatPrice(p)}</span><ul class="shop-card__sizes">${p.sizes.map((z) => renderTemplate`<li>${z}</li>`)}</ul></div>${soldOut(p) && renderTemplate`<span class="visually-hidden">Sold out</span>`}</a>`)}</div></section>`)}</div></main>${renderComponent($$result, "DropsNotify", $$DropsNotify, {})}<script>
    (() => {
      const group = document.querySelector('.shop-filter');
      if (!group) return;
      const buttons = [...group.querySelectorAll('button')];
      const sections = [...document.querySelectorAll('.shop-all__section')];
      group.addEventListener('click', e => {
        const btn = e.target.closest('button');
        if (!btn) return;
        const filter = btn.dataset.filter;
        buttons.forEach(b => b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'));
        sections.forEach(s => {
          s.hidden = filter !== 'all' && s.dataset.category !== filter;
        });
      });
    })();
  <\/script>` })}`;
}, "/home/maziki/Desktop/Work/TheGlowTribe/site/src/pages/shop/all.astro", void 0);
var $$file = "/home/maziki/Desktop/Work/TheGlowTribe/site/src/pages/shop/all.astro";
var $$url = "/shop/all";
// \0virtual:astro:page:src/pages/shop/all@_@astro
var page = () => all_exports;
export { page };
