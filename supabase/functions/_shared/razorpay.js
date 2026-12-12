// Razorpay helpers. Plain JavaScript using only Web Crypto, so the Edge Function
// and the unit tests (src/tests/razorpay.test.js) can both import it.

// Rupees -> paise as a whole number. Rejects anything that is not a real amount.
export function toPaise(amount) {
  const n = Number(amount);
  if (!Number.isFinite(n) || n < 1) throw new Error('Amount must be at least Rs 1.');
  if (n > 50000000) throw new Error('Amount is too large.');
  return Math.round(n * 100);
}

export async function hmacHex(secret, message) {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(message));
  return [...new Uint8Array(sig)].map(b => b.toString(16).padStart(2, '0')).join('');
}

// Compares two strings without stopping at the first different character.
export function safeEqual(a, b) {
  a = String(a ?? ''); b = String(b ?? '');
  let diff = a.length ^ b.length;
  for (let i = 0; i < Math.max(a.length, b.length); i++) diff |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  return diff === 0;
}

// Checkout success: signature = HMAC_SHA256(order_id + "|" + payment_id, key_secret)
export async function checkPaymentSignature(orderId, paymentId, signature, keySecret) {
  if (!orderId || !paymentId || !signature || !keySecret) return false;
  return safeEqual(await hmacHex(keySecret, `${orderId}|${paymentId}`), signature);
}

// Webhook: X-Razorpay-Signature = HMAC_SHA256(raw request body, webhook secret)
export async function checkWebhookSignature(rawBody, signature, webhookSecret) {
  if (!signature || !webhookSecret) return false;
  return safeEqual(await hmacHex(webhookSecret, rawBody), signature);
}

// Razorpay receipt is at most 40 characters.
export const receiptFor = invoiceNo => String(invoiceNo || 'invoice').slice(0, 40);
