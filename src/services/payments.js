import { supabase } from './supabase.js';

const CHECKOUT_SRC = 'https://checkout.razorpay.com/v1/checkout.js';
let loading = null;

// Loads Razorpay Checkout only when someone actually pays.
function loadCheckout() {
  if (window.Razorpay) return Promise.resolve();
  if (!loading) {
    loading = new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = CHECKOUT_SRC;
      s.async = true;
      s.onload = () => resolve();
      s.onerror = () => { loading = null; s.remove(); reject(new Error('Could not load the payment page. Check your internet connection and try again.')); };
      document.body.appendChild(s);
    });
  }
  return loading;
}

async function callFunction(body) {
  const { data, error } = await supabase.functions.invoke('razorpay', { body });
  if (error) {
    let detail = '';
    try { detail = (await error.context?.json())?.error || ''; } catch { /* no JSON body */ }
    throw new Error(detail || 'Payment service is not reachable. Please try again.');
  }
  return data;
}

// Everything about each invoice of one request: { [invoiceId]: {...} }
export async function invoicePaymentInfo(enquiryId) {
  const { data, error } = await supabase.rpc('invoice_payment_info', { p_enquiry: String(enquiryId) });
  if (error) throw error;
  const out = {};
  for (const r of data || []) {
    out[r.invoice_id] = {
      amount: r.amount == null ? null : Number(r.amount),
      paidAt: r.paid_at ? new Date(r.paid_at).getTime() : null,
      paymentId: r.payment_id || '',
      live: Boolean(r.live),
      quoteVersion: r.quote_version == null ? null : Number(r.quote_version),
      quoteTotal: r.quote_total == null ? null : Number(r.quote_total),
      adjustmentReason: r.adjustment_reason || '',
      voided: Boolean(r.voided),
      hold: r.hold_reason || '',
      paidAmount: Number(r.paid_amount || 0),
      lastStatus: r.last_status || '',
      lastStatusAt: r.last_status_at ? new Date(r.last_status_at).getTime() : null,
      lastError: r.last_error || '',
      method: r.last_method || '',
    };
  }
  return out;
}

export async function setInvoiceAmount(invoiceId, amount) {
  const { error } = await supabase.rpc('set_invoice_amount', { p_invoice: String(invoiceId), p_amount: amount });
  if (error) throw new Error(error.message || 'Could not save the amount.');
}

// Amount together with the quote version it is for and, when it differs from the quote, the reason shown to the customer.
export async function setInvoiceDetails(invoiceId, amount, quoteVersion, reason = '') {
  const { error } = await supabase.rpc('set_invoice_details', { p_invoice: String(invoiceId), p_amount: amount, p_quote_version: quoteVersion ?? null, p_reason: reason });
  if (error) throw new Error(error.message || 'Could not save the invoice details.');
}

// Takes an unpaid invoice that was attached to the wrong request out of the customer's view.
export async function voidInvoice(invoiceId, reason = '') {
  const { error } = await supabase.rpc('void_invoice', { p_invoice: String(invoiceId), p_reason: reason });
  if (error) throw new Error(error.message || 'Could not remove the invoice.');
}

// Opens Razorpay Checkout for one invoice.
// Resolves { status: 'paid', paymentId, emailed } or { status: 'cancelled' }; throws with a readable message.
export async function payInvoice(invoiceId) {
  const [order] = await Promise.all([callFunction({ action: 'create_order', invoiceId: String(invoiceId) }), loadCheckout()]);

  return new Promise((resolve, reject) => {
    let failure = '';
    const rzp = new window.Razorpay({
      key: order.keyId,
      order_id: order.orderId,
      amount: order.amount,
      currency: order.currency,
      name: 'KSMG Global',
      description: order.description,
      prefill: order.prefill,
      theme: { color: '#0a1330' },
      handler: async res => {
        try {
          resolve(await callFunction({
            action: 'verify',
            orderId: res.razorpay_order_id,
            paymentId: res.razorpay_payment_id,
            signature: res.razorpay_signature,
          }));
        } catch (e) {
          reject(e);
        }
      },
      modal: {
        // Razorpay lets the customer retry inside the window, so a failure only counts once they close it.
        ondismiss: () => (failure ? reject(new Error(failure)) : resolve({ status: 'cancelled' })),
      },
    });
    rzp.on('payment.failed', r => { failure = `Payment failed: ${r?.error?.description || 'please try again.'}`; });
    rzp.open();
  });
}
