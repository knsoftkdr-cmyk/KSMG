import { jsPDF } from 'jspdf';

// Everything that makes the artwork "the same": if any of this changes, the old approval no longer applies.
export const artworkSig = a => JSON.stringify([a.hasLogo ? (a.logoName || 'logo') : '', a.zone, a.decoration, a.skipped ? 1 : 0, a.pos && [a.pos.dx, a.pos.dy, a.pos.size, a.pos.rot || 0], a.posGirl && [a.posGirl.dx, a.posGirl.dy, a.posGirl.size, a.posGirl.rot || 0]]);

// Status of the latest proof against the artwork on screen now.
export function proofStatus(proofs, sig) {
  const last = proofs && proofs[proofs.length - 1];
  if (!last) return { kind: 'none', text: 'No proof yet.' };
  if (last.sig !== sig) return { kind: 'changed', text: `Artwork changed since proof v${last.v}. Create a new proof; approval is needed again.` };
  if (last.approvedAt) return { kind: 'approved', text: `Proof v${last.v} approved on ${new Date(last.approvedAt).toLocaleDateString('en-IN')}.` };
  return { kind: 'pending', text: `Proof v${last.v} is awaiting approval.` };
}

function loadImage(url) {
  return new Promise(resolve => {
    const img = new Image();
    img.onload = () => {
      try {
        const k = Math.min(1, 600 / Math.max(img.naturalWidth, img.naturalHeight));
        const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(img.naturalWidth * k)); c.height = Math.max(1, Math.round(img.naturalHeight * k));
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        resolve({ src: c.toDataURL('image/png'), w: c.width, h: c.height });
      } catch { resolve(null); }
    };
    img.onerror = () => resolve(null);
    img.src = url;
  });
}

// a: { name, rev, version, garment, decoration, zone, sizeMm, rot, logoUrl, logoName, preview, skipped, approvedAt }
export async function makeArtworkProofPdf(a) {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const L = 15; let y = 18;
  const row = (k, v) => { doc.setFont('helvetica', 'bold'); doc.setFontSize(10); doc.text(k, L, y); doc.setFont('helvetica', 'normal'); doc.text(String(v || '-'), L + 48, y); y += 7; };
  doc.setFont('helvetica', 'bold'); doc.setFontSize(18); doc.text('Artwork Proof', L, y); y += 7;
  doc.setFont('helvetica', 'normal'); doc.setFontSize(9); doc.setTextColor(110);
  doc.text('KSMG Global Private Limited | Prasanna Reddy Garments | Conceptual proof for approval. Final production is confirmed with the customer.', L, y); doc.setTextColor(0);
  y += 6; doc.setDrawColor(200); doc.line(L, y, 195, y); y += 8;
  row('Design', a.name || 'Current design'); row('Proof version', `v${a.version}`); row('Design revision', `Rev ${a.rev}`);
  row('Date', new Date().toLocaleDateString('en-IN')); row('Garment', a.garment);
  if (a.skipped) { row('Branding', 'Skipped: no logo or decoration on this design'); }
  else {
    row('Decoration method', a.decoration); row('Placement', a.zone);
    row('Logo size (approx.)', `${a.sizeMm} mm x ${a.sizeMm} mm`); row('Rotation', `${a.rot || 0} degrees`);
    row('Logo file', a.logoName || 'Shared separately by the customer');
  }
  row('Approval status', a.approvedAt ? `Approved on ${new Date(a.approvedAt).toLocaleDateString('en-IN')}` : 'Awaiting approval');
  y += 4;
  const imgs = [];
  if (a.preview) imgs.push(['Design preview', a.preview]);
  if (a.logoUrl && !a.skipped) { const l = await loadImage(a.logoUrl); if (l) imgs.push(['Logo artwork', l]); }
  let x = L;
  imgs.forEach(([cap, im]) => {
    const k = Math.min(80 / im.w, 80 / im.h); const w = im.w * k; const h = im.h * k;
    try { doc.addImage(im.src, im.src.startsWith('data:image/png') ? 'PNG' : 'JPEG', x, y, w, h); } catch { /* skip */ }
    doc.setFontSize(8); doc.setTextColor(110); doc.text(cap, x, y + 84); doc.setTextColor(0); x += 90;
  });
  if (imgs.length) y += 92;
  doc.setFontSize(9); doc.setTextColor(110);
  doc.text('Sizes are approximate and shown for the picture. Any change to the logo, placement, size or decoration needs a new proof and fresh approval.', L, y, { maxWidth: 180 });
  doc.setTextColor(0); y += 16;
  doc.setFontSize(10); doc.text('Approved by (name, signature, date): ______________________________________', L, y);
  doc.save(`artwork-proof-v${a.version}.pdf`);
}
