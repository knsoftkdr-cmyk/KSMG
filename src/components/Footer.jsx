import { Link } from 'react-router-dom';
import { COMPANY } from '../data/company.js';

// Links grouped for buyers. Pages come from App.jsx routes and data/content.js.
const GROUPS = [
  ['Company', [['/about', 'About'], ['/manufacturing', 'Manufacturing'], ['/quality', 'Quality & Standards'], ['/sustainability', 'Sustainability'], ['/blog', 'Blog'], ['/credits', 'Credits']]],
  ['Buyer Resources', [['/resources', 'Resource hub'], ['/guide', 'Find the right uniform'], ['/school-programme', 'School Uniform Programme'], ['/brochure', 'Brochure'], ['/catalogue', 'Catalogue'], ['/fabrics', 'Fabrics'], ['/samples', 'Samples'], ['/bulk-orders', 'Bulk Orders'], ['/export', 'Export & Distributors'], ['/tenders', 'Government Tenders'], ['/my-requests', 'Buyer Portal']]],
  ['Support', [['/contact', 'Contact'], ['/faq', 'FAQ'], ['/shipping', 'Shipping'], ['/returns', 'Returns'], ['/quote', 'Request a quote']]],
  ['Policies', [['/privacy', 'Privacy Policy'], ['/terms', 'Terms of Use'], ['/cookies', 'Cookie & Consent Preferences']]],
];
export default function Footer() {
  return (
    <footer className="foot">
      <img className="foot-logo" src="/images/ksmg-logo-white.png" alt="KSMG Global Private Limited" />
      <nav className="flinks flinks-groups" aria-label="Footer">
        {GROUPS.map(([title, links]) => (
          <div className="fgroup" key={title}>
            <h2>{title}</h2>
            <ul>{links.map(([to, label]) => <li key={to}><Link to={to}>{label}</Link></li>)}</ul>
          </div>
        ))}
      </nav>
      <p>{COMPANY.legalName} | {COMPANY.brand}. Phase 1 build: catalogue entries marked "Sample" are placeholders.</p>
    </footer>
  );
}
