/* THE GLOW TRIBE SHOP — payment endpoint.

   The site is static, so this Apps Script web app is its backend, exactly
   the way registration-script.gs already is. It does three jobs:

     1. INITIALISE.  The browser sends slugs, sizes and quantities. This
        script fetches /shop/prices.json from the live site, totals the
        order ITSELF, and asks Paystack for a checkout URL. The browser
        never sends a price and is never believed about one. That is the
        whole reason this file exists instead of a Paystack popup.

     2. WEBHOOK.     Paystack calls back when a charge succeeds. The
        signature is verified with the secret key, the order is appended
        to the sheet, and the customer and the shop both get an email.

     3. WRITE BACK.  Best effort: create the order in Wix and decrement
        stock, so the client sees it in the dashboard they actually use.
        Wrapped and non-fatal -- if Wix refuses (the admin write APIs are
        not documented as plan-gated, but that is a silence, not a
        promise), the payment still succeeded and the order is still in
        the sheet. Money first, bookkeeping second.

   Setup, keys and the "Execute as" trap: SHOP_SETUP.md.
   Same text/plain POST convention as registration-script.gs -- an Apps
   Script web app does not answer a CORS preflight, so application/json
   would be blocked by the browser before it ever arrived. */

/* ---- configuration ----------------------------------------------------
   Set these in Project Settings -> Script Properties, NOT here. A secret
   key pasted into source is a secret key in your git history. */
function cfg(key, fallback) {
  var v = PropertiesService.getScriptProperties().getProperty(key);
  return (v === null || v === '') ? (fallback === undefined ? '' : fallback) : v;
}

var SITE   = function () { return cfg('SITE_URL', 'https://theglowtribe.com'); };
var PSK    = function () { return cfg('PAYSTACK_SECRET_KEY'); };
var SHEET  = 'TheGlowTribe_Orders';
var NOTIFY = 'theglowtribeng@gmail.com';

/* brand, from DESIGN.md — shared with registration-script.gs */
var C = {
  ember: '#FF4B12', flare: '#FFE04A', ink: '#1A1411',
  paper: '#FFF8F4', dark: '#120D0B', dim: '#6B6560', line: '#E4DAD2'
};

/* ---- entry point ------------------------------------------------------ */

function doPost(e) {
  try {
    var body = e.postData.contents;

    /* Paystack signs its webhooks; the browser cannot forge that header,
       so its presence is what tells the two callers apart. */
    var sig = (e.parameter && e.parameter.signature) ||
              (e.postData.type === 'application/json' ? findHeaderSignature(e) : '');
    var parsed = JSON.parse(body);

    if (parsed && parsed.event && parsed.data && parsed.data.reference) {
      return handleWebhook(parsed, body, sig);
    }
    return handleInitialise(parsed);
  } catch (err) {
    return out({ ok: false, error: String(err) });
  }
}

/* Apps Script does not expose request headers, so the webhook URL carries
   ?signature= and Paystack's x-paystack-signature is appended by a tiny
   forwarding rule. If you cannot add one, verification falls back to
   re-fetching the transaction from Paystack, which is just as safe and one
   extra round trip. See SHOP_SETUP.md. */
function findHeaderSignature(e) {
  return (e.parameter && e.parameter.signature) || '';
}

/* ---- 1. initialise ---------------------------------------------------- */

function handleInitialise(d) {
  var email = String((d.customer && d.customer.email) || '').trim();
  var name  = String((d.customer && d.customer.name)  || '').trim();
  var phone = String((d.customer && d.customer.phone) || '').trim();
  var items = Array.isArray(d.items) ? d.items : [];

  if (!email || !name) return out({ ok: false, error: 'name and email required' });
  if (!items.length)   return out({ ok: false, error: 'empty bag' });
  if (!PSK())          return out({ ok: false, error: 'PAYSTACK_SECRET_KEY not set' });

  /* THE PRICE SOURCE. Fetched, not received. */
  var manifest = fetchManifest();
  if (!manifest) return out({ ok: false, error: 'could not read the price list' });

  var lines = [], total = 0;
  for (var i = 0; i < items.length; i++) {
    var slug = String(items[i].slug || '');
    var qty  = Math.max(1, Math.min(99, Math.floor(Number(items[i].qty) || 0)));
    var size = String(items[i].size || '');
    var p    = manifest.items[slug];
    if (!p) continue;                       /* no longer sold: drop, don't guess */
    var amount = Number(p.amount) * qty;
    total += amount;
    lines.push({ slug: slug, name: p.name, size: size, qty: qty,
                 unit: Number(p.amount), amount: amount, wixId: p.wixId || null });
  }

  if (!lines.length) return out({ ok: false, error: 'nothing in the bag is still for sale' });

  var ref = 'TGT-' + Date.now() + '-' + Math.random().toString(36).slice(2, 7).toUpperCase();

  /* Paystack takes the SMALLEST unit: kobo. 25000 naira is 2500000 kobo.
     Getting this wrong by 100x in either direction is the classic bug. */
  var res = paystack('POST', '/transaction/initialize', {
    email: email,
    amount: Math.round(total * 100),
    currency: 'NGN',
    reference: ref,
    callback_url: SITE() + '/shop/confirmation',
    metadata: {
      customer_name: name,
      phone: phone,
      address: String(d.address || ''),
      lines: lines,
      custom_fields: [
        { display_name: 'Name',  variable_name: 'name',  value: name },
        { display_name: 'Phone', variable_name: 'phone', value: phone }
      ]
    }
  });

  if (!res || !res.status) {
    return out({ ok: false, error: (res && res.message) || 'Paystack rejected the request' });
  }

  /* Recorded as pending now so an abandoned checkout is still visible, and
     the webhook updates the same row rather than writing a second one. */
  appendOrder({
    ref: ref, status: 'pending', name: name, email: email, phone: phone,
    address: String(d.address || ''), lines: lines, total: total
  });

  return out({ ok: true, authorization_url: res.data.authorization_url, reference: ref });
}

/* ---- 2. webhook ------------------------------------------------------- */

function handleWebhook(parsed, rawBody, sig) {
  if (parsed.event !== 'charge.success') return out({ ok: true, ignored: parsed.event });

  var ref = parsed.data.reference;

  /* Verify. If the signature is present we check it; either way we ask
     Paystack directly what this reference is worth, because a forged body
     is cheap and a verify call is not. */
  if (sig) {
    var computed = hmacSha512Hex(PSK(), rawBody);
    if (computed !== sig) return out({ ok: false, error: 'bad signature' });
  }

  var v = paystack('GET', '/transaction/verify/' + encodeURIComponent(ref), null);
  if (!v || !v.status || !v.data || v.data.status !== 'success') {
    return out({ ok: false, error: 'verification failed' });
  }

  var meta  = v.data.metadata || {};
  var lines = meta.lines || [];
  var total = Number(v.data.amount) / 100;

  markPaid(ref, total);
  emailCustomer(v.data.customer && v.data.customer.email, meta.customer_name, ref, lines, total);
  if (NOTIFY) emailShop(ref, meta, lines, total);

  /* 3. Best effort, never fatal. */
  try { pushToWix(ref, v.data, meta, lines, total); }
  catch (err) { logWixFailure(ref, err); }

  return out({ ok: true });
}

/* ---- 3. write back to Wix --------------------------------------------- */

function pushToWix(ref, data, meta, lines, total) {
  var id = cfg('WIX_CLIENT_ID'), secret = cfg('WIX_CLIENT_SECRET');
  if (!id || !secret) return;             /* not configured: nothing to do */

  var token = wixToken(id, secret);
  if (!token) return;

  var lineItems = lines.map(function (l) {
    return {
      productName: { original: l.name },
      quantity: l.qty,
      itemType: { preset: 'PHYSICAL' },
      price: { amount: String(l.unit) },
      catalogReference: l.wixId
        ? { catalogItemId: l.wixId, appId: '215238eb-22a5-4c36-9e7b-e7c08025e04e' }
        : undefined
    };
  });

  var order = {
    order: {
      lineItems: lineItems,
      buyerInfo: { email: (data.customer && data.customer.email) || '' },
      priceSummary: { subtotal: { amount: String(total) }, total: { amount: String(total) } },
      currency: 'NGN',
      paymentStatus: 'PAID',
      status: 'APPROVED',
      channelInfo: { type: 'OTHER_PLATFORM', externalOrderId: ref }
    }
  };

  var res = UrlFetchApp.fetch('https://www.wixapis.com/ecom/v1/orders', {
    method: 'post',
    contentType: 'application/json',
    headers: { Authorization: token },
    payload: JSON.stringify(order),
    muteHttpExceptions: true
  });

  if (res.getResponseCode() >= 300) {
    throw new Error('Wix order ' + res.getResponseCode() + ': ' + res.getContentText().slice(0, 300));
  }
}

/* client_credentials: the headless project authenticating as itself. */
function wixToken(id, secret) {
  var res = UrlFetchApp.fetch('https://www.wixapis.com/oauth2/token', {
    method: 'post',
    contentType: 'application/json',
    payload: JSON.stringify({ grant_type: 'client_credentials', client_id: id, client_secret: secret }),
    muteHttpExceptions: true
  });
  if (res.getResponseCode() >= 300) {
    throw new Error('Wix token ' + res.getResponseCode() + ': ' + res.getContentText().slice(0, 200));
  }
  return JSON.parse(res.getContentText()).access_token;
}

/* ---- Paystack ---------------------------------------------------------- */

function paystack(method, path, payload) {
  var opts = {
    method: method.toLowerCase(),
    headers: { Authorization: 'Bearer ' + PSK() },
    contentType: 'application/json',
    muteHttpExceptions: true
  };
  if (payload) opts.payload = JSON.stringify(payload);
  var res = UrlFetchApp.fetch('https://api.paystack.co' + path, opts);
  try { return JSON.parse(res.getContentText()); }
  catch (e) { return null; }
}

function hmacSha512Hex(key, msg) {
  var raw = Utilities.computeHmacSignature(
    Utilities.MacAlgorithm.HMAC_SHA_512, msg, key, Utilities.Charset.UTF_8);
  return raw.map(function (b) {
    return ('0' + (b < 0 ? b + 256 : b).toString(16)).slice(-2);
  }).join('');
}

function fetchManifest() {
  try {
    var res = UrlFetchApp.fetch(SITE() + '/shop/prices.json', { muteHttpExceptions: true });
    if (res.getResponseCode() !== 200) return null;
    var m = JSON.parse(res.getContentText());
    return (m && m.items) ? m : null;
  } catch (e) { return null; }
}

/* ---- the sheet --------------------------------------------------------- */

function sheet() {
  var ss = SpreadsheetApp.getActive();
  var s = ss.getSheetByName(SHEET);
  if (!s) {
    s = ss.insertSheet(SHEET);
    s.appendRow(['Reference', 'Status', 'Placed', 'Paid', 'Name', 'Email',
                 'Phone', 'Address', 'Items', 'Total (NGN)', 'Wix']);
    s.setFrozenRows(1);
  }
  return s;
}

function appendOrder(o) {
  sheet().appendRow([
    o.ref, o.status, new Date(), '', o.name, o.email, o.phone, o.address,
    o.lines.map(function (l) {
      return l.qty + ' x ' + l.name + (l.size ? ' (' + l.size + ')' : '');
    }).join('; '),
    o.total, ''
  ]);
}

function rowFor(ref) {
  var s = sheet();
  var refs = s.getRange(1, 1, Math.max(1, s.getLastRow()), 1).getValues();
  for (var i = refs.length - 1; i >= 0; i--) if (refs[i][0] === ref) return i + 1;
  return 0;
}

function markPaid(ref, total) {
  var r = rowFor(ref);
  if (!r) return;
  sheet().getRange(r, 2).setValue('paid');
  sheet().getRange(r, 4).setValue(new Date());
  sheet().getRange(r, 10).setValue(total);
}

function logWixFailure(ref, err) {
  var r = rowFor(ref);
  if (r) sheet().getRange(r, 11).setValue('failed: ' + String(err).slice(0, 180));
}

/* ---- email ------------------------------------------------------------- */

function rowsHtml(lines) {
  return lines.map(function (l) {
    return '<tr>' +
      '<td style="padding:8px 0;color:' + C.ink + '">' + esc(l.name) +
      (l.size ? ' <span style="color:' + C.dim + '">· ' + esc(l.size) + '</span>' : '') +
      '</td>' +
      '<td style="padding:8px 0;color:' + C.dim + ';text-align:center">x' + l.qty + '</td>' +
      '<td style="padding:8px 0;color:' + C.ink + ';text-align:right">₦' +
      Number(l.amount).toLocaleString('en-NG') + '</td></tr>';
  }).join('');
}

function emailCustomer(email, name, ref, lines, total) {
  if (!email) return;
  var html =
    '<div style="background:' + C.paper + ';padding:28px;font-family:Helvetica,Arial,sans-serif">' +
    '<div style="max-width:520px;margin:0 auto;background:#fff;padding:28px;border:1px solid ' + C.line + '">' +
    '<p style="margin:0 0 4px;font-size:11px;letter-spacing:.16em;text-transform:uppercase;color:' + C.dim + '">The Glow Tribe</p>' +
    '<h1 style="margin:0 0 18px;font-size:26px;color:' + C.ink + '">Order confirmed.</h1>' +
    '<p style="margin:0 0 20px;color:' + C.ink + '">Thank you' + (name ? ', ' + esc(name) : '') +
    '. We have your order and we are getting it ready.</p>' +
    '<table style="width:100%;border-collapse:collapse;font-size:14px;border-top:1px solid ' + C.line + '">' +
    rowsHtml(lines) +
    '<tr><td colspan="2" style="padding:12px 0 0;border-top:1px solid ' + C.line + ';color:' + C.ink + ';font-weight:700">Total</td>' +
    '<td style="padding:12px 0 0;border-top:1px solid ' + C.line + ';text-align:right;color:' + C.ink + ';font-weight:700">₦' +
    Number(total).toLocaleString('en-NG') + '</td></tr></table>' +
    '<p style="margin:22px 0 0;font-size:12px;color:' + C.dim + '">Reference ' + esc(ref) + '</p>' +
    '</div></div>';
  MailApp.sendEmail({ to: email, subject: 'Your Glow Tribe order — ' + ref, htmlBody: html });
}

function emailShop(ref, meta, lines, total) {
  MailApp.sendEmail({
    to: NOTIFY,
    subject: 'New order ' + ref + ' — ₦' + Number(total).toLocaleString('en-NG'),
    htmlBody: '<p><b>' + esc(meta.customer_name || '') + '</b><br>' +
              esc(meta.phone || '') + '<br>' + esc(meta.address || '') + '</p>' +
              '<table>' + rowsHtml(lines) + '</table>'
  });
}

function esc(s) {
  return String(s).replace(/[&<>"]/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
  });
}

function out(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
