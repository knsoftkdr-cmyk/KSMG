// Whole-kit shortlists per industry. Edit the lists freely; "Request this kit" sends them to the quote form.
export const KITS = {
  schools: [
    { id: 'school-2027-28', link: '/school-programme', linkLabel: 'Plan the full School Uniform Programme 2027–28', name: 'School 2027–28', note: 'Complete session kit for new and continuing students.',
      items: ['Shirts (half and full sleeve)', 'Trousers and skirts / pinafores', 'Blazers, sweaters and waistcoats', 'Ties, belts and socks', 'Sports house T-shirts and track suits', 'Teacher and admin staff wear'] },
  ],
  healthcare: [
    { id: 'hospital-departments', name: 'Hospital departments', note: 'Pick the departments you need. We quote them as one order.',
      items: ['Doctors: coats and lab coats', 'Nursing: scrubs', 'Surgical theatre clothing', 'Housekeeping and maintenance', 'Reception and administration', 'Patient gowns'] },
  ],
  hospitality: [
    { id: 'hotel-staff', name: 'Hotel staff', note: 'Front of house to kitchen, in one matching kit.',
      items: ['Front desk and concierge', 'Housekeeping', 'Chef coats, hats and aprons', 'Restaurant and banquet service', 'Spa and wellness staff'] },
  ],
  corporate: [
    { id: 'office-teams', name: 'Office teams', note: 'Smart, consistent wear for every team.',
      items: ['Formal shirts and trousers / skirts', 'Reception and front desk', 'Branded polos', 'Jackets and sweatshirts'] },
  ],
};
export const kitsFor = slug => KITS[slug] || [];
export const kitText = kit => `Kit shortlist: ${kit.name}\nItems we need:\n${kit.items.map(i => `- ${i}`).join('\n')}\n`;
