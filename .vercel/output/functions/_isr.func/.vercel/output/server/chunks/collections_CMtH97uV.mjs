import { t as __exportAll } from "./rolldown-runtime_D8jQpDG7.mjs";
import { d as renderTemplate, f as maybeRenderHead, i as renderComponent, m as addAttribute } from "./server_COL8Qbo0.mjs";
import { n as createComponent } from "./compiler_CR9goa7w.mjs";
import { n as $$Layout, t as $$Nav } from "./Nav_w9IPbnA5.mjs";
import { t as $$DropsNotify } from "./DropsNotify_DMZ2tF16.mjs";
import { a as loadProducts, i as imageSrc, n as brandOf, t as BRAND_LABEL } from "./merch_PLS7lykv.mjs";
// src/pages/shop/collections.astro
var collections_exports = /* @__PURE__ */ __exportAll({
	default: () => $$Collections,
	file: () => $$file,
	prerender: () => false,
	url: () => $$url
});
var $$Collections = createComponent(async ($$result, $$props, $$slots) => {
	const all = await loadProducts();
	const gt = {
		label: BRAND_LABEL.glowtribe,
		items: brandOf(all, "glowtribe")
	};
	const od = {
		label: BRAND_LABEL.omnidot,
		items: brandOf(all, "omnidot")
	};
	const tiles = (items, n, skip = 0) => Array.from({ length: n }, (_, i) => items[(skip + i) % items.length]);
	return renderTemplate`${renderComponent($$result, "Layout", $$Layout, {
		"title": "Collections | The Glow Tribe Shop",
		"description": "Browse the shop by collection.",
		"pageStylesHref": "/styles/shop.css",
		"bodyClass": "shop"
	}, { "default": ($$result) => renderTemplate`${renderComponent($$result, "Nav", $$Nav, {
		"current": "shop",
		"ctaMuted": true
	})}${maybeRenderHead($$result)}<main class="shop-ember shop-sub__top"><div class="shop-container"><!-- 16 Oct, client note: no breadcrumb here, heading goes big
           (shop__h1, not h2). --><h1 class="shop__h1" style="margin-bottom: 40px">Collections.</h1><div class="shop-bento"><!-- 3 Nov: two collections, not four. The old four
             (Outerwear/Tops/Bottoms/Accessories, 9/14/7/11 pieces) described
             an inventory that does not exist. The real catalogue is seven
             pieces across two brands, and brand is also the price, so the
             brands ARE the collections. The two unused bento layouts
             (grounded, scatter) stay in shop.css for when the range grows. --><!-- THE GLOW TRIBE -- LAYERING. 2fr dominant + 1fr of two stacked. -->${gt.items.length > 0 && renderTemplate`<section class="shop-studio" data-fade><div class="shop-studio__head"><span class="shop-studio__num">01</span><h2 class="shop-studio__name">${gt.label}</h2><span class="shop-studio__count shop-studio__count--flare">${gt.items.length} pieces</span></div><a class="shop-tile shop-bento__layering" href="/shop/category/glowtribe"><div class="shop-bento__layering-grid"><div class="shop-tile__slot shop-bento__big"><img${addAttribute(imageSrc(gt.items[0].card), "src")}${addAttribute(gt.items[0].name, "alt")} loading="lazy" decoding="async"></div><div class="shop-bento__stack">${tiles(gt.items, 2, 1).map((p) => renderTemplate`<div class="shop-tile__slot"><img${addAttribute(imageSrc(p.card), "src")}${addAttribute(p.name, "alt")} loading="lazy" decoding="async"></div>`)}</div></div></a></section>`}<!-- OMNIDOT -- EASE. Two images at an uneven stagger. -->${od.items.length > 0 && renderTemplate`<section class="shop-studio" data-fade><div class="shop-studio__head"><span class="shop-studio__num">02</span><h2 class="shop-studio__name">${od.label}</h2><span class="shop-studio__count">${od.items.length} pieces</span></div><a class="shop-tile shop-bento__ease" href="/shop/category/omnidot"><div class="shop-bento__ease-grid">${tiles(od.items, 2).map((p, i) => renderTemplate`<div${addAttribute(`shop-tile__slot shop-bento__ease-${i === 0 ? "a" : "b"}`, "class")}><img${addAttribute(imageSrc(p.card), "src")}${addAttribute(p.name, "alt")} loading="lazy" decoding="async"></div>`)}</div></a></section>`}</div></div></main>${renderComponent($$result, "DropsNotify", $$DropsNotify, {})}` })}`;
}, "/home/maziki/Desktop/Work/TheGlowTribe/site/src/pages/shop/collections.astro", void 0);
var $$file = "/home/maziki/Desktop/Work/TheGlowTribe/site/src/pages/shop/collections.astro";
var $$url = "/shop/collections";
// \0virtual:astro:page:src/pages/shop/collections@_@astro
var page = () => collections_exports;
export { page };
