import { canPay } from './invoiceView.js';

// Customer-facing status names. "Details needed" is not a stored status: it shows while sales has asked a question that is not answered yet.
const LABELS = { New: 'Received', 'In review': 'Under review', Quoted: 'Quote ready' };
export const detailsPending = (msgs = []) => msgs.length > 0 && msgs[msgs.length - 1].sender === 'sales';
export function displayStatus(r, msgs = []) {
  if (detailsPending(msgs) && ['New', 'In review'].includes(r.status)) return 'Details needed';
  return LABELS[r.status] || r.status;
}
// A short title for a request: the product, or a custom uniform enquiry.
export function requestTitle(r) {
  if (r.productName) return r.productName;
  const m = /^Requirement: (.+)$/m.exec(r.message || '');
  return m ? m[1].slice(0, 80) : 'Custom uniform enquiry';
}
// What the customer should do next, from a request returned by myRequests().
export function nextAction(r, msgs = []) {
  if (detailsPending(msgs) && ['New', 'In review'].includes(r.status)) return 'Send us the details we asked for so we can prepare your quotation.';
  const q = (r.quotes || [])[0];
  const s = (r.samples || [])[0];
  if (q && !q.response && r.status === 'Quoted') return 'Review your quotation, then accept it or ask for changes.';
  switch (r.status) {
    case 'New': case 'In review': return 'No action needed. Our team is reviewing your request and will send a quotation.';
    case 'Quoted': return 'Review your quotation, then accept it or ask for changes.';
    case 'Accepted': return 'No action needed yet. We will contact you about the sample or your purchase order.';
    case 'Sample sent': return 'Approve the sample, or tell us what to change.';
    case 'Sample changes': return 'No action needed. We are preparing a revised sample.';
    case 'Sample approved': return 'Upload your purchase order so we can start production.';
    case 'PO received': case 'In production': case 'Quality check': return 'No action needed. Your order is being made.';
    case 'Dispatched': return 'Confirm delivery when your order arrives.';
    case 'Delivered': case 'Closed': return 'Complete. You can reorder this any time.';
    default: return s && !s.response ? 'Approve the sample, or tell us what to change.' : 'Open the request to see where it stands.';
  }
}
export const needsAction = r => ['Quoted', 'Sample sent', 'Sample approved', 'Dispatched'].includes(r.status)
  || (!!(r.quotes || [])[0] && !(r.quotes || [])[0].response && r.status === 'Quoted')
  || (!!(r.samples || [])[0] && !(r.samples || [])[0].response);

// The ONE thing the customer should do next, as a button. `target` is a section id on the request page.
// ctx: { msgs: messages, pos: purchase orders of this request, invoices: invoicePaymentInfo() values }
export function primaryAction(r, ctx = {}) {
  const { msgs = [], pos = [], invoices = [] } = ctx;
  const quotes = r.quotes || []; const samples = r.samples || [];
  const q = quotes[0];
  const locked = quotes.some(x => x.response === 'accepted');
  const waitingSample = samples.length > 0 && !samples.some(x => x.response === 'approved');
  if (r.status === 'Closed') return null;
  if (detailsPending(msgs) && ['New', 'In review'].includes(r.status)) return { label: 'Send details', target: 'details' };
  if (q && !q.response && r.status === 'Quoted') return { label: 'Review quote', target: 'quotes' };
  if (samples[0] && !samples[0].response) return { label: 'Approve sample', target: 'sample' };
  const corr = pos.find(p => p.reviewStatus === 'correction_needed');
  if (corr && !pos.some(p => p.createdAt > corr.createdAt)) return { label: 'Replace PO', target: 'po' };
  if (invoices.some(i => canPay(i))) return { label: 'Pay invoice', target: 'invoices' };
  if (invoices.some(i => !i.paidAt && !i.voided)) return { label: 'View invoice', target: 'invoices' };
  if (locked && !pos.length && !waitingSample && !['Delivered'].includes(r.status)) return { label: 'Upload PO', target: 'po' };
  if (r.status === 'Dispatched') return { label: 'Confirm delivery', target: 'delivery' };
  if (r.status === 'Delivered') return { label: 'Reorder', to: `/quote?reorder=${encodeURIComponent(r.rfqId)}` };
  return null;
}

// Group used by the My requests filter.
export function requestGroup(r) {
  if (['Delivered', 'Closed'].includes(r.status)) return 'completed';
  return needsAction(r) ? 'action' : 'progress';
}
