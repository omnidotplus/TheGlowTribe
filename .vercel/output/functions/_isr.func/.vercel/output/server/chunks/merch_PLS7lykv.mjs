// src/data/merch.ts
var BRAND_PRICE = {
	glowtribe: 25e3,
	omnidot: 2e4
};
var BRAND_LABEL = {
	glowtribe: "The Glow Tribe",
	omnidot: "Omnidot"
};
var TEE = [
	"XS",
	"S",
	"M",
	"L"
];
var FALLBACK_PRODUCTS = [
	{
		slug: "not-hidden",
		card: "card-not-hidden",
		name: "Not Hidden",
		brand: "glowtribe",
		category: "T-shirts",
		images: ["gt-not-hidden-solo", "gt-not-hidden-pair"],
		sizes: TEE
	},
	{
		slug: "created-for-good-works",
		card: "card-good-works",
		name: "Created for Good Works",
		brand: "glowtribe",
		category: "T-shirts",
		images: ["gt-good-works"],
		sizes: TEE
	},
	{
		slug: "lights-camera-shine",
		card: "card-lights-camera-shine",
		name: "Lights Camera Shine",
		brand: "glowtribe",
		category: "T-shirts",
		images: ["gt-lights-camera-shine"],
		sizes: TEE
	},
	{
		slug: "not-of-this-world",
		card: "card-not-of-this-world",
		name: "Not Of This World",
		brand: "omnidot",
		category: "T-shirts",
		images: ["od-not-of-this-world"],
		sizes: TEE
	},
	{
		slug: "king-of-kings",
		card: "card-king-of-kings",
		name: "King of Kings",
		brand: "omnidot",
		category: "T-shirts",
		images: ["od-king-of-kings-tee"],
		sizes: TEE
	},
	{
		slug: "king-of-kings-hoodie",
		card: "card-king-of-kings-folded",
		name: "King of Kings Hoodie",
		brand: "omnidot",
		category: "Hoodies & Sweats",
		images: ["od-king-of-kings-folded"],
		sizes: TEE
	},
	{
		slug: "one-god-one-majesty",
		card: "card-one-god-one-majesty",
		name: "One God One Majesty",
		brand: "omnidot",
		category: "Hoodies & Sweats",
		images: ["od-one-god-one-majesty"],
		sizes: TEE
	},
	{
		slug: "omnidot-hoodie",
		card: "card-omnidot-hoodie",
		name: "Omnidot Hoodie",
		brand: "omnidot",
		category: "Hoodies & Sweats",
		images: ["od-hoodie-panel"],
		sizes: TEE,
		unconfirmed: "What does the yellow panel graphic say? Placeholder name."
	}
];
var priceOf = (p) => p.price ?? BRAND_PRICE[p.brand];
var naira = new Intl.NumberFormat("en-NG", {
	style: "currency",
	currency: "NGN",
	maximumFractionDigits: 0
});
var formatPrice = (p) => naira.format(priceOf(p));
var imageSrc = (file) => /^https?:\/\//.test(file) ? file : `/img/shop/${file}.webp`;
var MEMO_MS = 25e3;
var cached = null;
var cachedAt = 0;
async function loadProducts() {
	if (cached && Date.now() - cachedAt < MEMO_MS) return cached;
	const { fetchWixProducts } = await import("./wix_DLZ9yyQ0.mjs");
	const res = await fetchWixProducts();
	if (res?.note) console.warn(`[shop] ${res.note}`);
	if (res?.source === "wix" && res.products.length) {
		console.info(`[shop] ${res.products.length} products from Wix`);
		cached = res.products;
	} else {
		if (res) console.info("[shop] using the local fallback catalogue");
		cached = FALLBACK_PRODUCTS;
	}
	cachedAt = Date.now();
	return cached;
}
var brandOf = (list, brand) => list.filter((p) => p.brand === brand);
var soldOut = (p) => p.inStock === false;
export { loadProducts as a, imageSrc as i, brandOf as n, priceOf as o, formatPrice as r, soldOut as s, BRAND_LABEL as t };
