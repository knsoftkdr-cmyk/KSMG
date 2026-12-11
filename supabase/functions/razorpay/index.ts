// Supabase Edge Function: online payment of invoices with Razorpay.
//
// Deploy WITHOUT the gateway JWT check, because Razorpay's webhook has no Supabase login:
//   npx supabase functions deploy razorpay --no-verify-jwt
// App calls are still checked here (auth.getUser), so only logged-in users get through.
//
// App calls (supabase.functions.invoke('razorpay', { body })):
//   { action: 'create_order', invoiceId }                  customer who owns the request
//   { action: 'verify', orderId, paymentId, signature }    after Razorpay Checkout succeeds
// Webhook (Razorpay Dashboard -> Webhooks, events payment.captured, payment.failed, order.paid):
//   POST with header X-Razorpay-Signature. Marks the payment as paid even if the
//   customer closed the browser before 'verify' ran.
//
// The amount always comes from the invoice in the database, never from the browser.
//
// Secrets:
//   RAZORPAY_KEY_ID          rzp_test_... for test mode, rzp_live_... when going live
//   RAZORPAY_KEY_SECRET      the matching key secret
//   RAZORPAY_WEBHOOK_SECRET  the secret typed when creating the webhook (optional in testing)
// Mail secrets (SMTP_* / EMAIL_FROM / SITE_URL) are shared with send-email.

import { createClient, type SupabaseClient } from 'npm:@supabase/supabase-js@2.49.4';
import { buildEmail } from '../_shared/emailTemplates.js';
import { env, pickKey, sendMail } from '../_shared/mailer.ts';
import { toPaise, checkPaymentSignature, checkWebhookSignature, receiptFor } from '../_shared/razorpay.js';

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const STAFF_ROLES = ['sales', 'super_admin'];

const reply = (status: number, body: Record<string, unknown>) =>
  new Response(JSON.stringify(body), { status, headers: { ...CORS, 'Content-Type': 'application/json' } });

// deno-lint-ignore no-explicit-any
type Row = Record<string, any>;

// Razorpay reads a bare number with its own guess of the country code (a 7-digit
// number became +354 Iceland, and card saving then failed). Send only a valid
// Indian mobile as +91XXXXXXXXXX; otherwise leave it empty so Checkout asks for it.
function indianMobile(phone: unknown) {
  let d = String(phone ?? '').replace(/\D/g, '');
  if (d.length === 12 && d.startsWith('91')) d = d.slice(2);
  else if (d.length === 11 && d.startsWith('0')) d = d.slice(1);
  return /^[6-9]\d{9}$/.test(d) ? `+91${d}` : '';
}

async function razorpayApi(path: string, method = 'GET', body?: Row) {
  const auth = btoa(`${env('RAZORPAY_KEY_ID')}:${env('RAZORPAY_KEY_SECRET')}`);
  const res = await fetch(`https://api.razorpay.com/v1${path}`, {
    method,
    headers: { Authorization: `Basic ${auth}`, 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(15000),
  });
  const out = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(out?.error?.description || `Razorpay error ${res.status}`);
  return out;
}

// Marks one payment as paid exactly once, then marks the invoice and emails a receipt.
async function markPaid(db: SupabaseClient, pay: Row, rzp: Row, sentBy: string | null) {
  const paidAt = new Date().toISOString();
  const { data: updated, error } = await db.from('payments')
    .update({ status: 'paid', razorpay_payment_id: rzp.id, method: rzp.method ?? null, paid_at: paidAt, error: null })
    .eq('id', pay.id).neq('status', 'paid').select();
  if (error) throw new Error(`Could not save the payment: ${error.message}`);
  if (!updated?.length) return { emailed: false };   // already handled (verify and webhook both arrive)

  const { error: invErr } = await db.from('invoices').update({ paid_at: paidAt }).eq('id', pay.invoice_id);
  if (invErr) console.error('invoice paid_at update failed', invErr.message);

  const { data: enquiry } = await db.from('enquiries').select('*').eq('id', pay.enquiry_id).maybeSingle();
  const { data: invoice } = await db.from('invoices').select('*').eq('id', pay.invoice_id).maybeSingle();
  if (!enquiry?.email || !invoice) return { emailed: false };

  let result: { status: string; providerId?: string | null; error?: string };
  let subject = '';
  try {
    const mail = buildEmail('payment_received', {
      enquiry, invoice, siteUrl: env('SITE_URL'),
      payment: { amount: pay.amount_paise / 100, payment_id: rzp.id, method: rzp.method, paid_at: paidAt },
    });
    subject = mail.subject;
    result = await sendMail({ to: enquiry.email, ...mail });
  } catch (err) {
    result = { status: 'failed', error: (err as Error).message };
  }
  const { error: logErr } = await db.from('email_log').insert({
    enquiry_id: String(enquiry.id), rfq_id: enquiry.rfq_id, event: 'payment_received', sent_by: sentBy,
    recipient: enquiry.email, subject, status: result.status, provider_id: result.providerId ?? null, error: result.error ?? null,
  });
  if (logErr) console.error('email_log insert failed', logErr.message);
  return { emailed: result.status === 'sent' };
}

async function handleWebhook(req: Request, db: SupabaseClient) {
  const raw = await req.text();
  const ok = await checkWebhookSignature(raw, req.headers.get('x-razorpay-signature'), env('RAZORPAY_WEBHOOK_SECRET'));
  if (!ok) return reply(401, { error: 'Bad signature' });

  let body: Row;
  try { body = JSON.parse(raw); } catch { return reply(400, { error: 'Invalid JSON' }); }
  const rzp = body?.payload?.payment?.entity;
  if (!rzp?.order_id) return reply(200, { ok: true, ignored: true });

  const { data: pay } = await db.from('payments').select('*').eq('razorpay_order_id', rzp.order_id).maybeSingle();
  if (!pay) return reply(200, { ok: true, ignored: 'unknown order' });   // not one of ours

  if (['payment.captured', 'order.paid'].includes(body.event) && rzp.status === 'captured') {
    if (Number(rzp.amount) !== pay.amount_paise) {
      console.error('webhook amount mismatch', rzp.order_id, rzp.amount, pay.amount_paise);
      return reply(200, { ok: true, ignored: 'amount mismatch' });
    }
    await markPaid(db, pay, rzp, null);
  } else if (body.event === 'payment.failed' && pay.status === 'created') {
    await db.from('payments').update({ status: 'failed', error: rzp.error_description ?? 'Payment failed' })
      .eq('id', pay.id).eq('status', 'created');
  }
  return reply(200, { ok: true });
}

Deno.serve(async req => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method !== 'POST') return reply(405, { error: 'Method not allowed' });

  const url = env('SUPABASE_URL');
  const db = createClient(url, pickKey('SUPABASE_SECRET_KEYS', 'SUPABASE_SERVICE_ROLE_KEY'), { auth: { persistSession: false } });

  if (req.headers.get('x-razorpay-signature')) return handleWebhook(req, db);

  const keyId = env('RAZORPAY_KEY_ID');
  if (!keyId || !env('RAZORPAY_KEY_SECRET')) return reply(503, { error: 'Online payment is not set up yet.' });

  const userClient = createClient(url, pickKey('SUPABASE_PUBLISHABLE_KEYS', 'SUPABASE_ANON_KEY'), {
    global: { headers: { Authorization: req.headers.get('Authorization') ?? '' } },
    auth: { persistSession: false },
  });
  const { data: auth } = await userClient.auth.getUser();
  const user = auth?.user;
  if (!user) return reply(401, { error: 'Please log in.' });

  let body: Row;
  try { body = await req.json(); } catch { return reply(400, { error: 'Invalid request.' }); }

  const { data: profile } = await db.from('profiles').select('role').eq('id', user.id).maybeSingle();
  const isStaff = STAFF_ROLES.includes(profile?.role);

  // ---------------------------------------------------------------- create_order
  if (body.action === 'create_order') {
    const { data: invoice, error: invErr } = await db.from('invoices').select('*').eq('id', body.invoiceId).maybeSingle();
    if (invErr) return reply(500, { error: `Could not load the invoice: ${invErr.message}` });
    if (!invoice) return reply(404, { error: 'Invoice not found.' });
    const { data: enquiry } = await db.from('enquiries').select('*').eq('id', invoice.enquiry_id).maybeSingle();
    if (!enquiry) return reply(404, { error: 'Request not found.' });
    if (enquiry.user_id !== user.id) return reply(403, { error: 'Only the customer can pay this invoice.' });
    if (invoice.paid_at) return reply(409, { error: 'This invoice is already paid.' });
    // One rule for "may this invoice be paid?": it must belong to this request and match the accepted quotation (or have an approved adjustment).
    const { data: hold } = await db.rpc('invoice_hold_reason', { p_invoice: String(invoice.id) });
    if (hold === 'voided') return reply(409, { error: 'This invoice is no longer valid. Please contact our sales team.' });
    if (hold === 'filename') return reply(409, { error: 'This invoice appears to belong to a different request. Our team is checking it. You do not need to do anything.' });
    if (hold === 'amount') return reply(409, { error: 'This invoice total differs from your accepted quotation. Our team needs to confirm the change before you pay.' });
    if (!invoice.amount) return reply(409, { error: 'The amount for this invoice is not set yet. Please contact our sales team.' });

    let amountPaise: number;
    try { amountPaise = toPaise(invoice.amount); } catch (err) { return reply(409, { error: (err as Error).message }); }

    let order: Row;
    try {
      order = await razorpayApi('/orders', 'POST', {
        amount: amountPaise, currency: 'INR', receipt: receiptFor(invoice.invoice_number),
        notes: { rfq_id: enquiry.rfq_id, invoice_number: invoice.invoice_number, invoice_id: String(invoice.id) },
      });
    } catch (err) {
      return reply(502, { error: `Could not start the payment: ${(err as Error).message}` });
    }

    const { error: insErr } = await db.from('payments').insert({
      enquiry_id: String(enquiry.id), invoice_id: String(invoice.id), razorpay_order_id: order.id,
      amount_paise: amountPaise, currency: 'INR', live: keyId.startsWith('rzp_live_'), created_by: user.id,
    });
    if (insErr) return reply(500, { error: `Could not save the payment: ${insErr.message}` });

    return reply(200, {
      keyId, orderId: order.id, amount: amountPaise, currency: 'INR',
      description: `Invoice ${invoice.invoice_number} (${enquiry.rfq_id})`,
      prefill: { name: enquiry.name ?? '', email: enquiry.email ?? '', contact: indianMobile(enquiry.phone) },
    });
  }

  // ---------------------------------------------------------------- verify
  if (body.action === 'verify') {
    const { orderId, paymentId, signature } = body;
    const { data: pay } = await db.from('payments').select('*').eq('razorpay_order_id', orderId ?? '').maybeSingle();
    if (!pay) return reply(404, { error: 'Payment not found.' });
    if (pay.created_by !== user.id && !isStaff) return reply(403, { error: 'Not allowed.' });
    if (pay.status === 'paid') return reply(200, { status: 'paid', paymentId: pay.razorpay_payment_id });

    if (!(await checkPaymentSignature(orderId, paymentId, signature, env('RAZORPAY_KEY_SECRET')))) {
      return reply(400, { error: 'Payment could not be verified. If money was taken, it will be confirmed automatically or refunded by Razorpay.' });
    }

    // Ask Razorpay what really happened, rather than trusting the browser.
    let rzp: Row;
    try {
      rzp = await razorpayApi(`/payments/${encodeURIComponent(paymentId)}`);
      if (rzp.order_id !== orderId || Number(rzp.amount) !== pay.amount_paise) throw new Error('Payment does not match the order.');
      if (rzp.status === 'authorized') {
        rzp = await razorpayApi(`/payments/${encodeURIComponent(paymentId)}/capture`, 'POST', { amount: pay.amount_paise, currency: pay.currency });
      }
      if (rzp.status !== 'captured') throw new Error(`Payment status is "${rzp.status}".`);
    } catch (err) {
      return reply(502, { error: `Could not confirm the payment: ${(err as Error).message}` });
    }

    try {
      const { emailed } = await markPaid(db, pay, rzp, user.id);
      return reply(200, { status: 'paid', paymentId: rzp.id, emailed });
    } catch (err) {
      return reply(500, { error: (err as Error).message });
    }
  }

  return reply(400, { error: 'Unknown action.' });
});
