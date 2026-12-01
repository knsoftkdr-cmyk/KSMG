// Text for the info pages. Replace the "TO CONFIRM" parts with real, verified company details.
// Rule from the brief: never publish certifications, clients, capacity or achievements without evidence.
const TBC = 'Company to confirm: this page has no verified details yet.';
export const CONTENT = {
  export: { title: 'Export & Distributors', intro: 'Enquiries from overseas buyers and distributors.', notice: 'Company to confirm: export markets, terms and distributor programme are not yet verified.', sections: [
    { h: 'What to include in an export enquiry', list: ['Country and city of delivery', 'Products, sizes and quantities', 'Preferred currency and shipping terms', 'Packaging requirements', 'Any destination-country standards that apply'] },
    { h: 'Distributors', p: 'If you would like to represent Prasanna Reddy Garments in your region, tell us about your business in the quote request. Terms are to be confirmed by the company.' },
    { h: 'Send an export enquiry', cta: true }] },
  tenders: { title: 'Government Tenders', intro: 'Supply of uniforms to government and public-sector bodies.', notice: 'Company to confirm: tender eligibility and registrations are not yet verified. This site is not connected to GeM, CPPP or any state procurement portal.', sections: [
    { h: 'What we need to respond to a tender', list: ['Tender notice and specifications', 'Product, sizes and quantities', 'Delivery locations and deadlines', 'Any EMD or eligibility requirements'] },
    { h: 'Send tender details', p: 'Share the tender details in the quote request and our team will review them.', cta: true }] },
  blog: { title: 'Blog', intro: 'Guides and news about uniforms.', notice: 'No articles have been published yet.', sections: [
    { h: 'Coming soon', p: 'Articles will be added here by the company.' }] },
  manufacturing: { title: 'Manufacturing', intro: 'How uniforms are made, from fabric to dispatch.', notice: TBC, sections: [
    { h: 'Our process', list: ['Design and technical review', 'Fabric sourcing and cutting', 'Stitching and finishing', 'Quality checks', 'Packing and dispatch'] },
    { h: 'Facilities and capacity', p: 'To be provided by the company. No capacity figures are published until they are verified.' }] },
  fabrics: { title: 'Fabrics', intro: 'Fabric options for each type of uniform.', notice: TBC, sections: [
    { h: 'What each product page shows', list: ['Fabric composition', 'GSM (fabric weight)', 'Colours and sizes', 'Seasonal suitability', 'Wash and care instructions'] },
    { h: 'Available fabrics', p: 'To be provided by the company.' }] },
  quality: { title: 'Quality & Standards', intro: 'Certifications and test evidence are shown here only when we hold valid proof.', notice: 'No certifications are listed yet. The standards below are examples of what may apply to specific products. They are not claims.', sections: [
    { h: 'Standards that may apply, depending on the product', table: [
      ['ISO 9001', 'Quality management systems'], ['ISO 14001', 'Environmental management systems'],
      ['OEKO-TEX STANDARD 100', 'Textiles tested for harmful substances'], ['ISO 20471', 'High-visibility clothing'],
      ['ISO 11612', 'Clothing protecting against heat and flame'], ['EN 13795', 'Surgical gowns and drapes']] },
    { h: 'Our commitment', p: 'We publish a certification or protective-performance claim only with valid supporting documents.' }] },
  sustainability: { title: 'Sustainability', intro: 'Our approach to responsible manufacturing.', notice: TBC, sections: [{ h: 'Practices and commitments', p: 'To be provided by the company.' }] },
  'school-uniform-manufacturers': { title: 'School Uniform Manufacturers', intro: 'Uniforms for schools from preschool to senior secondary, and for colleges and universities.', notice: 'Company to confirm: capacity, prices and delivery times are not published until they are verified.', sections: [
    { h: 'School garments we can make', list: ['Shirts, trousers, skirts, pinafores and tunics', 'Blazers, waistcoats and sweaters', 'Ties, belts, socks and scarves', 'Bags, jackets and rainwear', 'Sports house wear', 'Uniforms for teachers, administration and transport staff', 'Graduation wear for colleges and universities'] },
    { h: 'Schools we serve', p: 'We take enquiries from CBSE, ICSE, IB, Cambridge, international and boarding schools, as well as colleges, universities and vocational institutes.' },
    { h: 'Design and order', p: 'Try colours, fabrics and your school logo in the Design Studio, then send the design to us for technical review and a quotation.', cta: true }] },
  'hospital-uniforms': { title: 'Hospital Uniforms & Scrubs', intro: 'Uniforms for hospitals, clinics and other healthcare teams.', notice: 'Company to confirm: capacity, prices and delivery times are not published until they are verified.', sections: [
    { h: 'Healthcare garments we can make', list: ['Doctor coats and lab coats', 'Nurse scrubs and surgical theatre clothing', 'Dental, pharmacy, veterinary, physiotherapy and diagnostic uniforms', 'Hospital reception, administration and housekeeping wear', 'Ambulance and EMS uniforms', 'Patient gowns and maternity care wear', 'Medical college uniforms'] },
    { h: 'About protective claims', p: 'We publish a protective or surgical performance claim only when we hold valid test evidence for that product.' },
    { h: 'Ask for a quotation', p: 'Tell us the departments, sizes and quantities and our team will respond.', cta: true }] },
  'corporate-uniforms': { title: 'Corporate Uniforms', intro: 'Uniforms and branded apparel for offices and service teams.', notice: 'Company to confirm: capacity, prices and delivery times are not published until they are verified.', sections: [
    { h: 'Corporate garments we can make', list: ['Business suits, shirts, trousers and skirts', 'Formal and smart-casual wear', 'Reception and front desk uniforms', 'Customer support, sales, IT and BPO teams', 'Branded polo shirts', 'Jackets and sweatshirts', 'Event apparel'] },
    { h: 'Branding', p: 'Share your logo and colours in the quote request. Logos must be ones you are authorised to use.' },
    { h: 'Ask for a quotation', p: 'Tell us the teams, sizes and quantities and our team will respond.', cta: true }] },
  'hospitality-uniforms': { title: 'Hospitality Uniforms', intro: 'Uniforms for hotels, restaurants, cafes and catering teams.', notice: 'Company to confirm: capacity, prices and delivery times are not published until they are verified.', sections: [
    { h: 'Hospitality garments we can make', list: ['Concierge, bell staff and front desk uniforms', 'Housekeeping uniforms', 'Chef coats and chef hats', 'Aprons for kitchen, bakery and catering teams', 'Restaurant, cafe and barista uniforms', 'Banquet, resort, spa and cruise staff wear'] },
    { h: 'Branding', p: 'Share your logo and colours in the quote request. Logos must be ones you are authorised to use.' },
    { h: 'Ask for a quotation', p: 'Tell us the teams, sizes and quantities and our team will respond.', cta: true }] },
  'industrial-workwear': { title: 'Industrial Workwear', intro: 'Workwear for factories, workshops, warehouses and field teams.', notice: 'Company to confirm: capacity, prices and delivery times are not published until they are verified.', sections: [
    { h: 'Workwear we can make', list: ['Coveralls and boiler suits', 'High-visibility jackets and vests', 'Industrial shirts and trousers', 'Uniforms for factories, automotive workshops and engineering teams', 'Construction, warehouse and logistics wear', 'Mining, oil and gas, energy and solar teams'] },
    { h: 'About protective claims', p: 'Flame-resistant, chemical-resistant and high-visibility claims are made only where verified, with valid test evidence for that product.' },
    { h: 'Ask for a quotation', p: 'Tell us the work environment, sizes and quantities and our team will respond.', cta: true }] },
  'uniform-exporters': { title: 'Uniform Exporters', intro: 'Enquiries from overseas buyers, schools, hospitals and distributors.', notice: 'Company to confirm: export markets, terms and distributor programme are not yet verified.', sections: [
    { h: 'What to include in an export enquiry', list: ['Country and city of delivery', 'Products, sizes and quantities', 'Preferred currency and shipping terms', 'Packaging requirements', 'Any destination-country standards that apply'] },
    { h: 'More details', p: 'See our Export and Distributors page for how to send an enquiry.', cta: true }] },
  'bulk-orders': { title: 'Bulk Orders', intro: 'Ordering for schools, hospitals, offices and other institutions.', sections: [
    { h: 'How it works', list: ['Send a quote request with products, sizes and quantities', 'Our sales team prepares costing and sends a quotation', 'You approve the quotation and, if needed, samples', 'Production, quality check, dispatch and delivery'] },
    { h: 'Ready to start?', cta: true }] },
  samples: { title: 'Samples', intro: 'Ask for a sample before you place a bulk order.', notice: 'Sample availability and charges are to be confirmed by the company.', sections: [{ h: 'Request a sample', p: 'Mention "sample" in the details box of the quote request and tell us which product you want.', cta: true }] },
  faq: { title: 'FAQ', intro: 'Common questions about ordering.', sections: [
    { h: 'What is an RFQ?', p: 'A Request for Quotation. You tell us what you need, and we send back a price quote.' },
    { h: 'What is MOQ?', p: 'Minimum order quantity. It differs by product and is shown on the product page when available.' },
    { h: 'Can I order custom uniforms with my logo?', p: 'Yes, mention your logo and customisation needs in the quote request. Logos must be ones you are authorised to use.' },
    { h: 'Do you supply official government or police uniforms?', p: 'Only authorised official uniforms. Restricted insignia need approval.' }] },
  privacy: { title: 'Privacy Policy', intro: 'How this website handles your information.', notice: 'DRAFT: have a legal advisor review and complete this before going live.', sections: [
    { h: 'What we collect', p: 'Details you enter in the quote request form (name, organisation, email, phone and message).' },
    { h: 'How it is used', p: 'To respond to your request. To be completed by the company.' }] },
  terms: { title: 'Terms of Use', intro: 'Terms for using this website.', notice: 'DRAFT: have a legal advisor review and complete this before going live.', sections: [{ h: 'Terms', p: 'To be provided by the company.' }] },
  shipping: { title: 'Shipping', intro: 'Delivery information.', notice: TBC, sections: [{ h: 'Delivery and lead times', p: 'To be provided by the company.' }] },
  returns: { title: 'Returns', intro: 'Returns and exchanges.', notice: TBC, sections: [{ h: 'Policy', p: 'To be provided by the company.' }] },
  cookies: { title: 'Cookie & Consent Preferences', intro: 'How this site stores data in your browser.', sections: [
    { h: 'Current use', p: 'This site currently stores only your settings (theme, animations) and the products or quote requests you create, in your own browser. It has no advertising or tracking cookies.' }] },
};
