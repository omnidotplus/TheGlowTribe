/* THE HANDOFF LINK — 25 Nov.
   Mirrors whatsappOrderUrl in src/data/merch.ts; this is the browser copy,
   because the bag only exists in localStorage and the link has to be built
   after it is read. Kept to one small file so the number lives in two
   obvious places rather than scattered through page scripts. */

/* 09130486169 in international form. wa.me rejects the leading 0 and any
   spaces or punctuation. */
export const WHATSAPP_NUMBER = '2349130486169';

/* NO PRICES IN THE MESSAGE (client's instruction, and the right call): the
   total is computed in a browser and the message is editable before it is
   sent, so quoting money here would turn a tamperable number into
   something that reads like an agreed price. Names, sizes and quantities
   are facts the salesperson can check against the shop. */
export function whatsappOrderUrl(lines) {
  const items = lines
    .map(l => `• ${l.name}${l.size ? ` — size ${l.size}` : ''} × ${l.qty}`)
    .join('\n');
  const text = `Hi The Glow Tribe, I'd like to order:\n\n${items}\n\nSent from theglowtribe.com`;
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
}
