import { d as renderTemplate, f as maybeRenderHead } from "./server_COL8Qbo0.mjs";
import { n as createComponent } from "./compiler_CR9goa7w.mjs";
// src/components/DropsNotify.astro
var $$DropsNotify = createComponent(($$result, $$props, $$slots) => {
	return renderTemplate`${maybeRenderHead($$result)}<section class="shop-drops" aria-labelledby="drops-h" data-fade><div class="shop-container shop-drops__inner"><div><p class="shop-drops__k" id="drops-h">New drops</p><p class="shop-drops__lead">Runs are small and most sell through in a week. The list goes out the morning a run opens.</p></div><div class="shop-drops__action"><form class="shop-drops__form" onsubmit="event.preventDefault(); this.closest('.shop-drops').dataset.sent='1';"><label class="visually-hidden" for="drops-email">Email address</label><input id="drops-email" name="email" type="email" placeholder="you@studio.com" autocomplete="email" required><button type="submit">Notify me</button></form><p class="shop-drops__sent" aria-live="polite">You're on the list.</p></div></div></section>`;
}, "/home/maziki/Desktop/Work/TheGlowTribe/site/src/components/DropsNotify.astro", void 0);
export { $$DropsNotify as t };
