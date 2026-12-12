import { jsPDF } from 'jspdf';

const rs = n => `Rs ${Number(n).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

// Payment receipt for a paid invoice. Built in the browser from what the portal already shows.
// r: { rfqId, invoiceNumber, amount, paymentId, paidAt, method, live, customer }
export function downloadReceiptPdf(r) {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const L = 15; let y = 20;
  doc.setFont('helvetica', 'bold'); doc.setFontSize(18); doc.text('Payment Receipt', L, y); y += 7;
  doc.setFont('helvetica', 'normal'); doc.setFontSize(9); doc.setTextColor(110);
  doc.text('KSMG Global Private Limited | Prasanna Reddy Garments | Uppal and Kondapur, Hyderabad', L, y); doc.setTextColor(0);
  y += 5; doc.setDrawColor(200); doc.line(L, y, 195, y); y += 10;
  const row = (k, v) => { doc.setFont('helvetica', 'bold'); doc.setFontSize(10); doc.text(k, L, y); doc.setFont('helvetica', 'normal'); doc.text(String(v || '-'), L + 55, y); y += 8; };
  row('Status', 'Paid');
  row('Amount paid', rs(r.amount));
  row('Paid on', new Date(r.paidAt).toLocaleString('en-IN'));
  row('Transaction reference', r.paymentId);
  if (r.method) row('Payment method', r.method);
  row('Request reference', r.rfqId);
  row('Invoice number', r.invoiceNumber);
  if (r.customer) row('Paid by', r.customer);
  if (!r.live) row('Mode', 'Test payment (no real money moved)');
  y += 6; doc.setFontSize(8); doc.setTextColor(110);
  doc.text('This receipt confirms an online payment received by KSMG Global. It is not a tax invoice. Keep your transaction reference for any query.', L, y, { maxWidth: 180 });
  doc.save(`receipt-${r.invoiceNumber || r.paymentId}.pdf`);
}
