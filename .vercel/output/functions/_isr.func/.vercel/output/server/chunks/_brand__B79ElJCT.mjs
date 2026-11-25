import { t as __exportAll } from "./rolldown-runtime_D8jQpDG7.mjs";
import { d as renderTemplate, f as maybeRenderHead, i as renderComponent, m as addAttribute } from "./server_COL8Qbo0.mjs";
import { n as createComponent, t as createAstro } from "./compiler_CR9goa7w.mjs";
import { n as $$Layout, t as $$Nav } from "./Nav_w9IPbnA5.mjs";
import { t as $$DropsNotify } from "./DropsNotify_DMZ2tF16.mjs";
import { a as loadProducts, i as imageSrc, n as brandOf, r as formatPrice, t as BRAND_LABEL } from "./merch_PLS7lykv.mjs";
// src/pages/shop/category/[brand].astro
var _brand__exports = /* @__PURE__ */ __exportAll({
	default: () => $$Brand,
	file: () => $$file,
	prerender: () => false,
	url: () => $$url
});
createAstro("https://theglowtribe.com");
var $$Brand = createComponent(async ($$result, $$props, $$slots) => {
	const Astro = $$result.createAstro($$props, $$slots);
	Astro.self = $$Brand;
	const brand = Astro.params.brand;
	if (!BRAND_LABEL[brand]) return new Response(null, { status: 404 });
	const label = BRAND_LABEL[brand];
	const items = brandOf(await loadProducts(), brand);
	if (!items.length) return new Response(null, { status: 404 });
	const heroItem = items[items.length - 1];
	return renderTemplate`${renderComponent($$result, "Layout", $$Layout, {
		"title": `${label} | The Glow Tribe Shop`,
		"description": `${label} — pieces made by the tribe, sold by the tribe.`,
		"pageStylesHref": "/styles/shop.css",
		"bodyClass": "shop"
	}, { "default": ($$result) => renderTemplate`${renderComponent($$result, "Nav", $$Nav, {
		"current": "shop",
		"ctaMuted": true
	})}${maybeRenderHead($$result)}<main class="shop-dark shop-sub__top"><div class="shop-container" data-fade><header class="shop-category-hero"><p class="shop-breadcrumb"><a href="/shop">Shop</a> / <a href="/shop/collections">Collections</a> / ${label}</p><div class="shop-category-hero__grid"><h1 class="shop-category-hero__name">${label}</h1><div class="shop-category-hero__image"><img${addAttribute(imageSrc(heroItem.card), "src")}${addAttribute(heroItem.name, "alt")} width="800" height="1000" decoding="async"></div></div></header><div class="shop-editorial-grid">${items.map((p) => renderTemplate`<a class="shop-editorial-item"${addAttribute(`/shop/product/${p.slug}`, "href")}><div class="shop-editorial-item__slot"><img${addAttribute(imageSrc(p.card), "src")}${addAttribute(p.name, "alt")} width="800" height="1000" loading="lazy" decoding="async"></div><div class="shop-editorial-item__cap"><span class="shop-editorial-item__name">${p.name}</span><span class="shop-editorial-item__price">${formatPrice(p)}</span></div></a>`)}</div></div></main>${renderComponent($$result, "DropsNotify", $$DropsNotify, {})}` })}`;
}, "/home/maziki/Desktop/Work/TheGlowTribe/site/src/pages/shop/category/[brand].astro", void 0);
var $$file = "/home/maziki/Desktop/Work/TheGlowTribe/site/src/pages/shop/category/[brand].astro";
var $$url = "/shop/category/[brand]";
// \0virtual:astro:page:src/pages/shop/category/[brand]@_@astro
var page = () => _brand__exports;
export { page };
