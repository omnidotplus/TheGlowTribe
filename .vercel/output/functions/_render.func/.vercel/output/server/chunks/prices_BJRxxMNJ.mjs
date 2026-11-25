import { t as __exportAll } from "./rolldown-runtime_D8jQpDG7.mjs";
import { a as loadProducts, i as imageSrc, o as priceOf } from "./merch_PLS7lykv.mjs";
// src/pages/shop/prices.json.ts
var prices_json_exports = /* @__PURE__ */ __exportAll({
	GET: () => GET,
	prerender: () => false
});
var GET = async () => {
	const products = await loadProducts();
	const body = {
		currency: "NGN",
		generatedAt: (/* @__PURE__ */ new Date()).toISOString(),
		items: Object.fromEntries(products.map((p) => [p.slug, {
			name: p.name,
			amount: priceOf(p),
			sizes: p.sizes,
			wixId: p.wixId ?? null,
			image: imageSrc(p.card)
		}]))
	};
	return new Response(JSON.stringify(body, null, 2), { headers: {
		"Content-Type": "application/json; charset=utf-8",
		"Cache-Control": "public, max-age=60"
	} });
};
// \0virtual:astro:page:src/pages/shop/prices.json@_@ts
var page = () => prices_json_exports;
export { page };
