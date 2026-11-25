import { a as Fragment, c as renderSlot, d as renderTemplate, f as maybeRenderHead, i as renderComponent, m as addAttribute, p as renderHead } from "./server_COL8Qbo0.mjs";
import { n as createComponent, t as createAstro } from "./compiler_CR9goa7w.mjs";
// src/layouts/Layout.astro
createAstro("https://theglowtribe.com");
var $$Layout = createComponent(($$result, $$props, $$slots) => {
	const Astro = $$result.createAstro($$props, $$slots);
	Astro.self = $$Layout;
	const { title, description, pageStylesHref, bodyClass } = Astro.props;
	const canonical = new URL(Astro.url.pathname, Astro.site ?? "https://theglowtribe.com");
	return renderTemplate`<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${title}</title><meta name="description"${addAttribute(description, "content")}><link rel="canonical"${addAttribute(canonical, "href")}><meta property="og:title"${addAttribute(title, "content")}><meta property="og:description"${addAttribute(description, "content")}><meta property="og:type" content="website"><meta property="og:url"${addAttribute(canonical, "content")}><!-- og:image intentionally omitted -- no real production image exists yet.
       A tagless og:image is honest; a placeholder would ship a broken or
       misleading social-share card. Pre-launch checklist item, not a bug. --><meta name="theme-color" content="#FF4B12"><!-- The real TGT mark, replacing the Astro scaffold's stock icon. .ico first
       for the browsers that still look for it by convention, then the PNGs. --><link rel="icon" href="/favicon.ico" sizes="any"><link rel="icon" href="/favicon-32.png" type="image/png" sizes="32x32"><link rel="icon" href="/favicon-512.png" type="image/png" sizes="512x512"><link rel="apple-touch-icon" href="/favicon-180.png"><link rel="stylesheet" href="/styles/skeleton.css"><link rel="stylesheet"${addAttribute(`${pageStylesHref}?v=62`, "href")}><link rel="stylesheet" href="/styles/footer.css?v=1"><link rel="stylesheet" href="/styles/reveal.css?v=1"><link rel="stylesheet" href="/styles/tokens.css"><link rel="stylesheet" href="/styles/type.css">${renderHead($$result)}</head><body${addAttribute(bodyClass, "class")}>${renderSlot($$result, $$slots["default"])}<script data-role="dev-flag">if(location.search.includes('dev'))document.body.classList.add('dev');<\/script><!-- 17 Oct, client report: "nav doesn't show on the landing page till a
       scroll into the new arrivals section" -- the actual logic here
       checks for .hero (the main site's hero class) and shows the nav
       immediately when it's absent, which .shop-hero already is, verified
       live. Every CSS file in this project carries a ?v= cache-bust;
       these two script tags never have, which is this project's own
       documented "stale asset reads as a real bug" trap, just hitting JS
       this time instead of CSS. --><script src="/scripts/reveal.js?v=1"><\/script><script src="/scripts/nav.js?v=3"><\/script></body></html>`;
}, "/home/maziki/Desktop/Work/TheGlowTribe/site/src/layouts/Layout.astro", void 0);
// src/components/Nav.astro
createAstro("https://theglowtribe.com");
var $$Nav = createComponent(($$result, $$props, $$slots) => {
	const Astro = $$result.createAstro($$props, $$slots);
	Astro.self = $$Nav;
	const { current, ctaMuted } = Astro.props;
	const isShop = current === "shop";
	const ctaHref = isShop ? "/shop/all" : current === "conference" ? "#event" : "/conference#event";
	const onShopAll = Astro.url.pathname === "/shop/all";
	const markHref = "/";
	const isCollections = Astro.url.pathname.startsWith("/shop/collections");
	const isCart = Astro.url.pathname === "/shop/cart";
	const isShopHome = Astro.url.pathname === "/shop" || Astro.url.pathname === "/shop/";
	return renderTemplate`${maybeRenderHead($$result)}<nav class="tnav" id="tnav" aria-label="Primary"><!-- Two files rather than one recoloured file: the wordmark is raster, so it
       cannot follow currentColor. The bar already inverts against whatever is
       under it (data-on dark = paper bar, light = ink bar), so each variant is
       simply shown on the state it was made for. The orange reads on both.
       The accessible name comes from the hidden text, so the images are
       decorative and both carry an empty alt rather than announcing twice. --><a class="tnav__mark"${addAttribute(markHref, "href")}><img class="tnav__wordmark tnav__wordmark--ink" src="/img/wordmark-ink.webp" width="269" height="72" alt="" decoding="async"><img class="tnav__wordmark tnav__wordmark--paper" src="/img/wordmark-paper.webp" width="269" height="72" alt="" decoding="async"><span class="visually-hidden">The Glow Tribe</span></a><button class="tnav__toggle" id="tnavToggle" aria-expanded="false" aria-controls="tnavLinks" aria-label="Menu"><svg viewBox="0 0 18 18" fill="none" aria-hidden="true"><line class="bar bar--a" x1="2" y1="5" x2="16" y2="5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"></line><line class="bar bar--b" x1="2" y1="9" x2="16" y2="9" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"></line><line class="bar bar--c" x1="2" y1="13" x2="16" y2="13" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"></line></svg></button><div class="tnav__links" id="tnavLinks">${isShop ? renderTemplate`${renderComponent($$result, "Fragment", Fragment, {}, { "default": ($$result) => renderTemplate`<a href="/shop"${addAttribute(isShopHome ? "page" : void 0, "aria-current")}>Home</a><a href="/shop/collections"${addAttribute(isCollections ? "page" : void 0, "aria-current")}>Collections</a>` })}` : renderTemplate`${renderComponent($$result, "Fragment", Fragment, {}, { "default": ($$result) => renderTemplate`<a href="/"${addAttribute(current === "home" ? "page" : void 0, "aria-current")}>Home</a><a href="/conference"${addAttribute(current === "conference" ? "page" : void 0, "aria-current")}>Conference</a><a href="/work"${addAttribute(current === "work" ? "page" : void 0, "aria-current")}>Work</a><a href="/shop">Shop</a>` })}`}</div>${isShop && renderTemplate`<a class="tnav__bag" id="tnavBag" href="/shop/cart" aria-label="Bag"${addAttribute(isCart ? "page" : void 0, "aria-current")}><svg viewBox="0 0 22 22" fill="none" aria-hidden="true"><path d="M4 7h14l-1.2 12H5.2L4 7Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"></path><path d="M8 7V5.4a3 3 0 0 1 6 0V7" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"></path></svg><span class="tnav__bag-count" id="tnavBagCount" aria-hidden="true" hidden><span></span></span></a>`}${isShop && renderTemplate`<script type="module">
      import { count } from '/scripts/shop-cart.js';
      const badge = document.getElementById('tnavBagCount');
      const link  = document.getElementById('tnavBag');
      const paint = () => {
        const n = count();
        badge.hidden = n === 0;
        badge.firstElementChild.textContent = n > 9 ? '9+' : String(n);
        link.setAttribute('aria-label', n ? \`Bag, \${n} item\${n > 1 ? 's' : ''}\` : 'Bag');
      };
      addEventListener('bag:change', paint);
      /* another tab emptied the bag */
      addEventListener('storage', e => { if (e.key === 'tgt.bag.v1') paint(); });
      paint();
    <\/script>`}${!onShopAll && renderTemplate`<a${addAttribute(`tnav__cta${ctaMuted ? " tnav__cta--muted" : ""}`, "class")}${addAttribute(ctaHref, "href")}>${isShop ? "Shop all" : "Register"}</a>`}</nav><div class="tnav__scrim" id="tnavScrim" aria-hidden="true"></div>`;
}, "/home/maziki/Desktop/Work/TheGlowTribe/site/src/components/Nav.astro", void 0);
export { $$Layout as n, $$Nav as t };
