// Simple rules that check a design before it is sent for review.
// level: 'warn' = should fix, 'info' = good to know
export function validateDesign({ total, decoration, logoUrl, fabric }) {
  const out = [];
  if (!total || total < 1) {
    out.push({ level: 'warn', text: 'Enter sizes and quantities in the Sizes tab.' });
  }
  if (decoration && decoration !== 'None' && !logoUrl) {
    out.push({ level: 'warn', text: `You chose ${decoration} but no logo is added. Upload a logo in the Logo tab.` });
  }
  if (logoUrl && (!decoration || decoration === 'None')) {
    out.push({ level: 'warn', text: 'A logo is added but Decoration is None. Choose Embroidery, Screen print or Heat transfer in the Logo tab.' });
  }
  if (fabric === 'To be advised by sales team') {
    out.push({ level: 'info', text: 'Fabric is not confirmed yet. Our sales team will advise.' });
  }
  if (total > 0 && total < 50) {
    out.push({ level: 'info', text: 'Bulk discount starts from 50 pieces.' });
  }
  return out;
}