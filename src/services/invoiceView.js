// What the portal shows for an invoice, from invoicePaymentInfo(). Pure functions so they can be tested.
export const PENDING_MINUTES = 30;
const round2 = n => Math.round(n * 100) / 100;

export const balanceDue = p => Math.max(0, round2((p.amount || 0) - (p.paidAmount || 0)));
// Invoice total minus accepted quotation total. null when either is unknown.
export const difference = p => (p.quoteTotal == null || p.amount == null ? null : round2(p.amount - p.quoteTotal));
export const isAdjusted = p => { const d = difference(p); return d !== null && Math.abs(d) > 0.5; };
export const canPay = p => !p.paidAt && !p.hold && p.amount != null && balanceDue(p) > 0;

// pending = a payment was started recently and not confirmed yet; failed = the last attempt failed; unpaid = nothing in progress
export function paymentState(p, now = Date.now()) {
  if (p.paidAt) return { kind: 'paid', at: p.paidAt };
  if (p.lastStatus === 'failed') return { kind: 'failed', at: p.lastStatusAt, reason: p.lastError };
  if (p.lastStatus === 'created' && p.lastStatusAt && now - p.lastStatusAt < PENDING_MINUTES * 60000) return { kind: 'pending', at: p.lastStatusAt };
  return { kind: 'unpaid', at: null };
}

export const HOLD_TEXT = {
  filename: 'We are checking this invoice: the file seems to belong to a different request. You do not need to do anything. We will update it shortly.',
  amount: 'This invoice total is different from your accepted quotation, and our team has not confirmed the change yet. Payment is switched off until they do.',
  no_amount: 'The amount to pay has not been set yet. Our team will update it shortly.',
  voided: 'This invoice is no longer valid.',
};
