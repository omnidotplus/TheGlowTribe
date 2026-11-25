import { t as __exportAll } from "./rolldown-runtime_D8jQpDG7.mjs";
import { d as renderTemplate, f as maybeRenderHead, i as renderComponent, m as addAttribute } from "./server_COL8Qbo0.mjs";
import { n as createComponent } from "./compiler_CR9goa7w.mjs";
import { n as $$Layout, t as $$Nav } from "./Nav_w9IPbnA5.mjs";
import { a as loadProducts, i as imageSrc, n as brandOf, r as formatPrice, s as soldOut } from "./merch_PLS7lykv.mjs";
// src/components/Footer.astro
var $$Footer = createComponent(($$result, $$props, $$slots) => {
	return renderTemplate`${maybeRenderHead($$result)}<footer class="ft g-paper" id="footer"><!-- register 1: the dense ruled grid --><div class="ft__grid"><div class="ft__cell ft__cell--news"><p class="ft__k">Newsletter</p><p class="ft__lead">Occasional notes on what the tribe is making.<br>No spam, no sermons.</p><form class="ft__form" onsubmit="event.preventDefault(); this.dataset.sent='1';"><label class="visually-hidden" for="nl">Email address</label><input id="nl" type="email" placeholder="you@email.com" autocomplete="email" required><button type="submit" aria-label="Join the newsletter">→</button></form></div><div class="ft__linkcols"><nav class="ft__cell" aria-label="Site"><p class="ft__k">Site</p><a href="/">Home</a><a href="/conference">No Bushels</a><a href="/work">Our work</a></nav><!-- 29 Oct, client note: real social URLs. X's given URL was
           identical to Facebook's (facebook.com/TheGlowTribe), almost
           certainly a copy-paste slip -- left unlinked rather than
           guessing at the real one. target="_blank" is new here too:
           these were "#" placeholders before, never real external
           destinations. --><nav class="ft__cell" aria-label="Elsewhere"><p class="ft__k">Elsewhere</p><a href="https://www.instagram.com/theglowtribe_/" target="_blank" rel="noopener noreferrer">Instagram</a><a href="https://www.youtube.com/@theglowtribeng" target="_blank" rel="noopener noreferrer">YouTube</a><a href="https://www.tiktok.com/@theglowtribe_" target="_blank" rel="noopener noreferrer">TikTok</a><a href="https://www.facebook.com/TheGlowTribe" target="_blank" rel="noopener noreferrer">Facebook</a><a href="#">X</a><a href="#">Email</a></nav></div><!-- 29 Oct, client note: merch is live now -- real link, not a
         "soon" tag, and the column heading changes from "Soon" since
         it's no longer true of everything in it. --><div class="ft__cell"><p class="ft__k">More</p><a href="/shop/all">Merch</a><span class="ft__soon">Blog</span><span class="ft__soon">Opportunities</span></div></div><!-- register 2: the wordmark whole and full-bleed.
       The embedded countdown is GONE — a day-count in a footer is meaningless
       out of context, and it was there to satisfy the seed rather than the
       page. The seed's "numeral inside letterforms" reading is served instead
       by 5:15 — the verse the whole event is named after, and the one
       colon-numeral the brand is allowed. It means something here; 69 did not. --><div class="ft__mark" aria-hidden="true"><span class="ft__word">Glow Tribe</span></div></footer>`;
}, "/home/maziki/Desktop/Work/TheGlowTribe/site/src/components/Footer.astro", void 0);
// src/pages/shop.astro
var shop_exports = /* @__PURE__ */ __exportAll({
	default: () => $$Shop,
	file: () => $$file,
	prerender: () => false,
	url: () => $$url
});
var $$Shop = createComponent(async ($$result, $$props, $$slots) => {
	const products = await loadProducts();
	const newArrivals = brandOf(products, "glowtribe");
	const inventory = products;
	return renderTemplate`${renderComponent($$result, "Layout", $$Layout, {
		"title": "Shop | The Glow Tribe",
		"description": "The Glow Tribe shop — pieces made by the tribe, sold by the tribe.",
		"pageStylesHref": "/styles/shop.css",
		"bodyClass": "shop"
	}, { "default": ($$result) => renderTemplate`${renderComponent($$result, "Nav", $$Nav, { "current": "shop" })}${maybeRenderHead($$result)}<div class="shop-ember" data-ground="ember"><header class="shop-hero" aria-labelledby="hero-h"><!-- Six crops travel the spiral, so six of the seven pieces ride it.
           aria-hidden stays: it is scenery, and every one of these products
           is reachable as a real link in the grids below. --><div class="spiral" aria-hidden="true"><div class="spiral__stage">${products.slice(0, 6).map((p) => renderTemplate`<div class="spiral__crop"><div class="spiral__slot"><img${addAttribute(imageSrc(p.card), "src")} alt="" width="800" height="1000" loading="lazy" decoding="async"></div></div>`)}</div></div><div class="shop-hero__inner"><div class="shop-hero__block"><p class="shop__eyebrow shop-hero__eyebrow">Shop</p><!-- 17 Oct, client note: "word iconic entrance before the spiral
               start.. studio level". Same word-reveal device as the
               conference page's Close.astro (.cw spans, clip-path wipe),
               reused rather than invented fresh -- the line groups
               (Wear / the work.) are kept as their own wrappers so the
               per-word stagger doesn't disturb the existing two-line
               break. --><h1 class="shop__h1 shop-hero__h1" id="hero-h"><span class="shop-hero__line"><span class="cw">Wear</span></span><span class="shop-hero__line"><span class="cw">the</span> <span class="cw">work.</span></span></h1><p class="shop__lead shop-hero__lead">Pieces made by the tribe, sold by the tribe.</p></div></div></header><section class="shop-showroom shop-container" id="new-arrivals" aria-labelledby="na-h" data-fade><h2 class="shop__h2 shop-showroom__h" id="na-h">New arrivals.</h2><div class="shop-grid">${newArrivals.map((p) => renderTemplate`<a class="shop-card"${addAttribute(`/shop/product/${p.slug}`, "href")}${addAttribute(soldOut(p) ? "sold-out" : void 0, "data-state")}><div class="shop-card__slot"><img${addAttribute(imageSrc(p.card), "src")}${addAttribute(p.name, "alt")} width="800" height="1000" loading="lazy" decoding="async"></div><div class="shop-card__cap"><span class="shop-card__name">${p.name}</span><span class="shop-card__price">${formatPrice(p)}</span><ul class="shop-card__sizes">${p.sizes.map((z) => renderTemplate`<li>${z}</li>`)}</ul></div></a>`)}</div></section></div><main><section class="shop-sec shop-dark-0" data-ground="dark" id="catalogue" aria-labelledby="cat-h" data-fade><div class="shop-container"><p class="shop__eyebrow shop-sec__eyebrow">${products.length} pieces · two brands</p><h2 class="shop__h2" id="cat-h">The tribe's inventory.</h2><div class="shop-grid">${inventory.map((p) => renderTemplate`<a class="shop-card"${addAttribute(`/shop/product/${p.slug}`, "href")}${addAttribute(soldOut(p) ? "sold-out" : void 0, "data-state")}><div class="shop-card__slot"><img${addAttribute(imageSrc(p.card), "src")}${addAttribute(p.name, "alt")} width="800" height="1000" loading="lazy" decoding="async"></div><div class="shop-card__cap"><span class="shop-card__name">${p.name}</span><span class="shop-card__price">${formatPrice(p)}</span><ul class="shop-card__sizes">${p.sizes.map((z) => renderTemplate`<li>${z}</li>`)}</ul></div></a>`)}</div><!-- SEE MORE -- 16 Oct, client note: "theres meant to be see more
             which carries the user to the actual overview.. things sorted
             by category and all". Goes to /shop/all, which groups the full
             catalogue into category sections rather than one flat grid --
             that's what makes it "the actual overview" and not just a
             longer version of this one. --><a class="shop-seemore" href="/shop/all">See more <span aria-hidden="true">&rarr;</span></a></div></section><section class="shop-sec shop-dark-1" data-ground="dark" id="collection" aria-labelledby="coll-h" data-fade><div class="shop-container"><h2 class="shop__h2" id="coll-h">Set Apart, first run.</h2><div class="shop-collection__grid"><div class="shop-collection__slot"><img${addAttribute(imageSrc("card-not-hidden"), "src")} alt="Not Hidden tee" width="800" height="1000" loading="lazy" decoding="async"></div><!-- Run size and units remaining were invented and are gone with
               the stock table, for the same reason. What's left is counted
               from the catalogue itself, so it cannot drift. --><ul class="shop-collection__list"><li><span class="shop-collection__row"><span class="shop-collection__k">Pieces</span><span class="shop-collection__v">${products.length}</span></span></li><li><span class="shop-collection__row"><span class="shop-collection__k">Brands</span><span class="shop-collection__v">2</span></span></li><li><span class="shop-collection__row"><span class="shop-collection__k">Tees</span><span class="shop-collection__v">${products.filter((p) => p.category === "T-shirts").length}</span></span></li><li><span class="shop-collection__row"><span class="shop-collection__k">Sweats</span><span class="shop-collection__v">${products.filter((p) => p.category === "Hoodies & Sweats").length}</span></span></li></ul></div></div></section><section class="shop-sec shop-dark-2" data-ground="dark" id="archive" aria-labelledby="ed-h" data-fade><div class="shop-container"><h2 class="shop__h2" id="ed-h">Worn, not staged.</h2><!-- "Worn, not staged" -- so these are the two on-body shots in the
             set, not the flat mockups. --><div class="shop-showcase2"><div class="shop-showcase2__slot"><img${addAttribute(imageSrc("card-not-of-this-world"), "src")} alt="Not Of This World tee, worn" width="800" height="1000" loading="lazy" decoding="async"></div><div class="shop-showcase2__slot"><img${addAttribute(imageSrc("card-omnidot-hoodie"), "src")} alt="Omnidot hoodie, worn" width="800" height="1000" loading="lazy" decoding="async"></div></div></div></section><!-- 3 Nov: the "Sizes, live." table is gone. It published per-size
         stock counts (XS 4, S 7, M 6 ...) that were written by hand. Against
         placeholder products that was set dressing; against real ones it is
         a stock promise to a customer, and this site has no connection to
         real stock -- Wix holds it. A live table can come
         back the day there is a feed to drive it. --></main>${renderComponent($$result, "Footer", $$Footer, {})}` })}`;
}, "/home/maziki/Desktop/Work/TheGlowTribe/site/src/pages/shop.astro", void 0);
var $$file = "/home/maziki/Desktop/Work/TheGlowTribe/site/src/pages/shop.astro";
var $$url = "/shop";
// \0virtual:astro:page:src/pages/shop@_@astro
var page = () => shop_exports;
export { page };
