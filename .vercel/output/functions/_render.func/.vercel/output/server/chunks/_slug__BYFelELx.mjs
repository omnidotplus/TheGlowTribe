import { t as __exportAll } from "./rolldown-runtime_D8jQpDG7.mjs";
import { d as renderTemplate, f as maybeRenderHead, i as renderComponent, m as addAttribute } from "./server_COL8Qbo0.mjs";
import { n as createComponent, t as createAstro } from "./compiler_CR9goa7w.mjs";
import { n as $$Layout, t as $$Nav } from "./Nav_w9IPbnA5.mjs";
import { t as $$DropsNotify } from "./DropsNotify_DMZ2tF16.mjs";
import { a as loadProducts, i as imageSrc, r as formatPrice, s as soldOut, t as BRAND_LABEL } from "./merch_PLS7lykv.mjs";
// src/pages/shop/product/[slug].astro
var _slug__exports = /* @__PURE__ */ __exportAll({
	default: () => $$Slug,
	file: () => $$file,
	prerender: () => false,
	url: () => $$url
});
createAstro("https://theglowtribe.com");
var $$Slug = createComponent(async ($$result, $$props, $$slots) => {
	const Astro = $$result.createAstro($$props, $$slots);
	Astro.self = $$Slug;
	const p = (await loadProducts()).find((x) => x.slug === Astro.params.slug);
	if (!p) return new Response(null, { status: 404 });
	const gone = soldOut(p);
	const viewLabel = (i) => i === 0 ? "Front" : i === 1 ? "Back" : `View ${i + 1}`;
	return renderTemplate`${renderComponent($$result, "Layout", $$Layout, {
		"title": `${p.name} | The Glow Tribe Shop`,
		"description": `${p.name} — ${BRAND_LABEL[p.brand]}, ${formatPrice(p)}.`,
		"pageStylesHref": "/styles/shop.css",
		"bodyClass": "shop"
	}, { "default": ($$result) => renderTemplate`${renderComponent($$result, "Nav", $$Nav, {
		"current": "shop",
		"ctaMuted": true
	})}${maybeRenderHead($$result)}<main class="shop-ember shop-sub__top"><div class="shop-container" data-fade><p class="shop-breadcrumb"><a href="/shop">Shop</a> / <a href="/shop/all">Shop all</a> / ${p.name}</p><div class="shop-product"><div class="shop-product__gallery"><!-- 16 Oct, client note: thumbnails above the main image, not
               below. Only rendered when there is more than one view --
               a single thumbnail is a control that does nothing. -->${p.images.length > 1 && renderTemplate`<div class="shop-product__thumbs">${p.images.map((img, i) => renderTemplate`<button type="button" class="shop-product__thumb"${addAttribute(i === 0 ? "true" : void 0, "aria-current")}${addAttribute(`${viewLabel(i)} view`, "aria-label")}${addAttribute(imageSrc(img), "data-src")}><img${addAttribute(imageSrc(img), "src")} alt="" width="800" height="1000" loading="lazy" decoding="async"></button>`)}</div>`}<div class="shop-product__main"><img id="productMain"${addAttribute(imageSrc(p.images[0]), "src")}${addAttribute(p.name, "alt")} width="1000" height="1000" decoding="async"></div></div><div class="shop-product__info"><p class="shop__eyebrow shop-product__brand">${BRAND_LABEL[p.brand]}</p><h1 class="shop__h2 shop-product__name">${p.name}</h1><p class="shop-product__price">${formatPrice(p)}</p><p class="shop-product__label">Size</p><ul class="shop-product__sizes" id="size-list">${p.sizes.map((z) => renderTemplate`<li><button type="button" aria-pressed="false">${z}</button></li>`)}</ul><!-- QUANTITY. 24 Nov: there wasn't one. Buying three of a tee
               meant pressing Add to bag three times and trusting a 10px
               line of text to confirm it each time. Every size run here is
               small, so the cap is 10: a field that accepts 99 of a piece
               that exists 20 times over is a promise the shop cannot
               keep. -->${gone && renderTemplate`<p class="shop-product__gone">Sold out &mdash; this run has gone.</p>`}<p class="shop-product__label">Quantity</p><div class="shop-product__qty" id="qtyControl"><button type="button" data-step="-1" aria-label="One fewer" disabled>&minus;</button><input id="qtyInput" type="number" inputmode="numeric" value="1" min="1" max="10" step="1" aria-label="Quantity"><button type="button" data-step="1" aria-label="One more">+</button></div><!-- ADD TO BAG. The bag is this site's, and the payment is
               Paystack's -- Wix is the catalogue, never the till, which is
               what keeps the whole shop off a monthly plan. Disabled until
               a size is chosen, because an order with no size is a phone
               call to the customer later. --><button type="button" class="shop-cta" id="addToBag"${addAttribute(p.slug, "data-slug")}${addAttribute(p.name, "data-name")}${addAttribute(gone ? "true" : void 0, "data-sold-out")} disabled>${gone ? "Sold out" : "Select a size"}</button><!-- The confirmation was 10px mono under a large button, which is
               the one place on the page the eye has just left. It is a real
               line of text with a real link now, and it says what is in the
               bag rather than only that something happened. --><p class="shop-product__added" id="bagMsg" role="status" hidden></p><!-- 17 Oct, client note: "look at the extra information and
               layout.. incorporate it" [reference image]. Fabric + fit
               facts, a fit note, a size-guide link, delivery & returns --
               own copy, not the reference's, same structural beats. --><div class="shop-product__facts"><span>${p.category === "T-shirts" ? "Cotton jersey" : "Brushed fleece"}</span><span>Relaxed fit</span></div><!-- 24 Nov: was "Shown on a 1.80m frame, size M" -- carried from
               the placeholder build and untrue of every shot in the
               catalogue, which are flat lays. Describing a model that is
               not in the photograph is the kind of detail a buyer checks
               against the picture and then stops trusting the rest. --><p class="shop-product__note">Printed in a limited run. Unisex fit &mdash; if you are between sizes, size down for a closer fit.</p><!-- 24 Nov: this was href="#". A size guide link that goes
               nowhere on a page selling four sizes of one garment is worse
               than no link -- it is the single question a clothing buyer
               has, answered with a dead end. Real measurements, in a
               native <dialog>. --><div class="shop-product__guide"><span>Size guide</span><button type="button" id="sizeGuideOpen">See the size guide</button></div><div class="shop-product__delivery"><p class="shop-product__label">Delivery &amp; returns</p><div class="shop-product__delivery-row"><svg viewBox="0 0 22 22" fill="none" aria-hidden="true"><circle cx="11" cy="11" r="8" stroke="currentColor" stroke-width="1.5"></circle><ellipse cx="11" cy="11" rx="3.2" ry="8" stroke="currentColor" stroke-width="1.5"></ellipse><path d="M3 11h16" stroke="currentColor" stroke-width="1.5"></path></svg><div><!-- 3 Nov: was "We ship worldwide. UK orders arrive in 3-5
                     days" -- carried over from the GBP placeholder build.
                     TODO(client): real delivery windows and rates. --><p>Delivered across Nigeria.</p><p>Lagos and Warri in 2&ndash;4 days, elsewhere in 5&ndash;7.</p></div></div><div class="shop-product__delivery-row"><svg viewBox="0 0 22 22" fill="none" aria-hidden="true"><path d="M4 9a7 7 0 0 1 12.5-4.2M18 9V4.8h-4.2" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"></path><path d="M18 13a7 7 0 0 1-12.5 4.2M4 13v4.2h4.2" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"></path></svg><div><!-- 24 Nov: "See the full policy" was href="#". Until there
                     is a policy page, the condition itself is the honest
                     thing to print. --><p>Exchanges within 14 days.</p><p>Unworn, with tags, same size run.</p></div></div></div></div></div></div></main><dialog class="sizeguide" id="sizeGuide"><div class="sizeguide__panel"><button type="button" class="sizeguide__close" id="sizeGuideClose" aria-label="Close size guide"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none"><path d="M6 6 L18 18 M18 6 L6 18" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"></path></svg></button><h2 class="sizeguide__h">Size guide</h2><p class="sizeguide__lead">Measured flat, in centimetres. Lay a shirt you already like face down and compare &mdash; it beats guessing from a label.</p><table class="sizeguide__table"><thead><tr><th scope="col">Size</th><th scope="col">Chest (flat)</th><th scope="col">Length</th><th scope="col">Sleeve</th></tr></thead><tbody><tr><th scope="row">XS</th><td>48</td><td>68</td><td>19</td></tr><tr><th scope="row">S</th><td>51</td><td>70</td><td>20</td></tr><tr><th scope="row">M</th><td>54</td><td>72</td><td>21</td></tr><tr><th scope="row">L</th><td>57</td><td>74</td><td>22</td></tr></tbody></table><p class="sizeguide__note">Unisex cut, relaxed through the body. Between sizes? Size down for a closer fit. Allow 1&ndash;2cm either way &mdash; these are printed in small runs, not machine-graded.</p></div></dialog>${renderComponent($$result, "DropsNotify", $$DropsNotify, {})}<script type="module">
    import { add, count } from '/scripts/shop-cart.js';

    const cta = document.getElementById('addToBag');
    const msg = document.getElementById('bagMsg');
    const qtyInput = document.getElementById('qtyInput');
    const qtyCtl   = document.getElementById('qtyControl');
    const MAX = 10;
    let chosen = '';

    /* The stepper and the field are one control: typing 40 and pressing
       the minus button should not disagree about what the quantity is. */
    const readQty = () => {
      const n = Math.floor(Number(qtyInput.value));
      return Number.isFinite(n) ? Math.min(MAX, Math.max(1, n)) : 1;
    };
    const setQtyUI = n => {
      qtyInput.value = String(n);
      qtyCtl.querySelector('[data-step="-1"]').disabled = n <= 1;
      qtyCtl.querySelector('[data-step="1"]').disabled  = n >= MAX;
    };
    qtyCtl.addEventListener('click', e => {
      const b = e.target.closest('[data-step]');
      if (!b) return;
      setQtyUI(Math.min(MAX, Math.max(1, readQty() + Number(b.dataset.step))));
    });
    qtyInput.addEventListener('change', () => setQtyUI(readQty()));
    setQtyUI(1);

    const sizes = document.querySelectorAll('#size-list button');
    sizes.forEach(btn => {
      btn.addEventListener('click', () => {
        if (btn.disabled) return;
        sizes.forEach(b => b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'));
        chosen = btn.textContent.trim();
        /* A sold-out piece stays unbuyable however many sizes you press. */
        if (cta.dataset.soldOut) return;
        cta.disabled = false;
        cta.textContent = 'Add to bag';
      });
    });

    cta.addEventListener('click', () => {
      if (!chosen) return;
      const n = readQty();
      add(cta.dataset.slug, chosen, n);
      /* Not a redirect to the cart: being thrown out of the product you
         are looking at, after every add, is how people stop at one item.
         The line names what went in, so the feedback is specific rather
         than just "something happened". */
      msg.hidden = false;
      msg.innerHTML =
        \`\${n} &times; size \${chosen} added &middot; \` +
        \`<a href="/shop/cart">View bag (\${count()})</a>\`;
      cta.textContent = 'Added';
      setTimeout(() => { cta.textContent = 'Add to bag'; }, 1400);
      setQtyUI(1);
    });

    /* Native <dialog>: the focus trap, Escape and the backdrop are the
       platform's job, the same way the speaker bios do it. */
    const guide = document.getElementById('sizeGuide');
    document.getElementById('sizeGuideOpen').addEventListener('click', () => guide.showModal());
    document.getElementById('sizeGuideClose').addEventListener('click', () => guide.close());
    guide.addEventListener('click', e => { if (e.target === guide) guide.close(); });
  <\/script><script>
    (() => {

      const thumbs = document.querySelectorAll('.shop-product__thumb');
      const main = document.getElementById('productMain');
      thumbs.forEach(btn => {
        btn.addEventListener('click', () => {
          thumbs.forEach(b => b.removeAttribute('aria-current'));
          btn.setAttribute('aria-current', 'true');
          if (main && btn.dataset.src) main.src = btn.dataset.src;
        });
      });
    })();
  <\/script>` })}`;
}, "/home/maziki/Desktop/Work/TheGlowTribe/site/src/pages/shop/product/[slug].astro", void 0);
var $$file = "/home/maziki/Desktop/Work/TheGlowTribe/site/src/pages/shop/product/[slug].astro";
var $$url = "/shop/product/[slug]";
// \0virtual:astro:page:src/pages/shop/product/[slug]@_@astro
var page = () => _slug__exports;
export { page };
