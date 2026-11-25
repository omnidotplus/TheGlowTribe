// src/data/wix.ts
var BRAND_BY_NAME = {
	"the glow tribe": "glowtribe",
	"glow tribe": "glowtribe",
	glowtribe: "glowtribe",
	tgt: "glowtribe",
	omnidot: "omnidot"
};
var wixImage = (raw, w, h) => {
	if (!raw) return "";
	if (/^https?:\/\//.test(raw)) return raw;
	const id = raw.replace(/^wix:image:\/\/v1\//, "").split("/")[0].split("#")[0];
	if (!id) return "";
	return `https://static.wixstatic.com/media/${id}/v1/fill/w_${w},h_${h},al_c,q_80,enc_auto/file.webp`;
};
var CARD = [800, 1e3];
var FULL = [1200, 1500];
var slugify = (s) => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
var RETRIES = 3;
var pause = (ms) => new Promise((r) => setTimeout(r, ms));
async function fetchWixProducts() {
	const clientId = "7fd0a40a-a968-4208-8b75-6f75e636e481";
	let lastErr = null;
	for (let attempt = 1; attempt <= RETRIES; attempt++) try {
		return await attemptFetch(clientId);
	} catch (err) {
		lastErr = err;
		if (attempt < RETRIES) {
			console.warn(`[shop] Wix attempt ${attempt} failed, retrying`);
			await pause(attempt * 600);
		}
	}
	return {
		products: [],
		source: "fallback",
		note: `Wix fetch failed after ${RETRIES} tries (${lastErr?.message}); using the local catalogue`
	};
}
async function attemptFetch(clientId) {
	{
		const { createClient, OAuthStrategy } = await import("@wix/sdk");
		const { productsV3 } = await import("@wix/stores");
		const items = (await createClient({
			modules: { productsV3 },
			auth: OAuthStrategy({ clientId })
		}).productsV3.searchProducts({ cursorPaging: { limit: 100 } }, { fields: [
			"MEDIA_ITEMS_INFO",
			"URL",
			"CURRENCY"
		] })).products ?? [];
		if (!items.length) return {
			products: [],
			source: "fallback",
			note: "Wix returned no products"
		};
		const unbranded = [];
		const mapped = items.map((w) => {
			const name = w.name ?? "Untitled";
			const brand = BRAND_BY_NAME[(w.brand?.name ?? "").toLowerCase().trim()];
			if (!brand) unbranded.push(name);
			const gallery = (w.media?.itemsInfo?.items ?? []).map((m) => wixImage(m.url ?? m.image, FULL[0], FULL[1])).filter(Boolean);
			const main = wixImage(w.media?.main?.url ?? w.media?.main?.image, CARD[0], CARD[1]) || gallery[0] || "";
			const raw = w.actualPriceRange?.minValue?.amount;
			const parsed = raw != null ? Number(raw) : NaN;
			const sizes = w.options?.find((o) => /size/i.test(o.name ?? ""))?.choicesSettings?.choices?.map((c) => c.name ?? "").filter(Boolean);
			return {
				slug: w.slug ?? slugify(name),
				name,
				brand: brand ?? "omnidot",
				category: /hood|sweat|crew/i.test(name) ? "Hoodies & Sweats" : "T-shirts",
				card: main,
				images: gallery.length ? gallery : [main],
				price: Number.isFinite(parsed) ? parsed : void 0,
				sizes: sizes?.length ? sizes : [
					"S",
					"M",
					"L",
					"XL"
				],
				wixId: w._id ?? void 0,
				wixUrl: w.url ?? void 0,
				inStock: w.inventory?.availabilityStatus ? w.inventory.availabilityStatus !== "OUT_OF_STOCK" : void 0
			};
		});
		if (mapped.length > 0 && mapped.every((p) => p.inStock === false)) {
			console.warn("[shop] every product reports OUT_OF_STOCK — reading that as inventory not configured in Wix, and ignoring stock. Set stock per product in the Wix dashboard to enable sold-out states.");
			for (const p of mapped) p.inStock = void 0;
		}
		return {
			products: mapped,
			source: "wix",
			note: unbranded.length ? `No recognised Brand set, priced as Omnidot: ${unbranded.join(", ")}` : void 0
		};
	}
}
export { fetchWixProducts };
