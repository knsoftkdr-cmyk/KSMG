import Certificates from '../components/Certificates.jsx';
import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { COMPANY as DETAILS } from '../data/company.js';
import usePageMeta from '../hooks/usePageMeta.js';
import CompanyVideo from '../components/CompanyVideo.jsx';

const PHONE = '+91 98-9628 9628';
const PHONE_LINK = 'tel:+919896289628';
const EMAIL = 'info@ksmgtextiles.com';
const ADDR_UPPAL = 'H. No. 13-106, Sri Sri Nagar Colony, Near HUDA Park, Uppal, Hyderabad, Telangana – 500039, India.';
const MAP_Q = encodeURIComponent('H. No. 13-106, Sri Sri Nagar Colony, Near HUDA Park, Uppal, Hyderabad, Telangana 500039');
const ADDR_KONDAPUR = 'Aditya Neeladri, 4th Cross, Block-C, Sriram Nagar, Kondapur, Hyderabad – 500084, India.';

const OFFICES = [
  { key: 'uppal', name: 'Uppal office', addr: ADDR_UPPAL, q: 'H. No. 13-106, Sri Sri Nagar Colony, Near HUDA Park, Uppal, Hyderabad, Telangana 500039' },
  { key: 'kondapur', name: 'Kondapur office', addr: ADDR_KONDAPUR, q: 'Aditya Neeladri, 4th Cross, Block-C, Sriram Nagar, Kondapur, Hyderabad 500084' },
];
const mapsDir = q => `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(q)}`;
const mapsEmbed = q => `https://www.google.com/maps?q=${encodeURIComponent(q)}&output=embed`;
const PREFS = [['phone', 'Phone call'], ['email', 'Email'], ['whatsapp', 'WhatsApp']];
const SLOTS = ['10:00 AM - 12:00 PM', '12:00 PM - 2:00 PM', '2:00 PM - 4:00 PM', '4:00 PM - 6:00 PM'];
const today = () => new Date().toLocaleDateString('en-CA');
const openMail = (subject, body) => { window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`; };

function ContactPage() {
  usePageMeta('Contact us', 'Sales enquiries, office locations with directions, and booking for a fabric or sample review at KSMG Global, Hyderabad.');
  const { hash } = useLocation();
  const [f, setF] = useState({ name: '', institution: '', email: '', phone: '', requirements: '', pref: 'phone' });
  const set = k => e => setF({ ...f, [k]: e.target.value });
  const [bk, setBk] = useState({ name: '', phone: '', email: '', kind: 'Fabric review', office: 'uppal', date: '', slot: SLOTS[0], notes: '' });
  const setB = k => e => setBk({ ...bk, [k]: e.target.value });
  const [office, setOffice] = useState('uppal');
  const [err, setErr] = useState('');
  const [bErr, setBErr] = useState('');
  useEffect(() => { if (hash) document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth' }); }, [hash]);

  const send = e => {
    e.preventDefault();
    const digits = f.phone.replace(/\D/g, '');
    if (f.pref === 'phone' || f.pref === 'whatsapp') { if (digits.length < 8 || digits.length > 15) return setErr('Please enter a phone number with 8 to 15 digits so we can reach you.'); }
    setErr('');
    const pref = PREFS.find(p => p[0] === f.pref)[1];
    openMail(`Sales enquiry from ${f.institution || f.name}`,
      `Name: ${f.name}\nInstitution / organisation: ${f.institution}\nEmail: ${f.email}\nPhone: ${f.phone}\nPreferred contact: ${pref}\n\nRequirements:\n${f.requirements}`);
  };
  const book = e => {
    e.preventDefault();
    const digits = bk.phone.replace(/\D/g, '');
    if (digits.length < 8 || digits.length > 15) return setBErr('Please enter a phone number with 8 to 15 digits.');
    if (!bk.date || bk.date < today()) return setBErr('Please choose a date from today onwards.');
    setBErr('');
    const o = OFFICES.find(x => x.key === bk.office);
    openMail(`Booking request: ${bk.kind} on ${bk.date}`,
      `Booking request (to be confirmed by our team)\nType: ${bk.kind}\nOffice: ${o.name}\nDate: ${bk.date}\nTime slot: ${bk.slot}\n\nName: ${bk.name}\nPhone: ${bk.phone}\nEmail: ${bk.email}\n\nNotes:\n${bk.notes}`);
  };
  const shown = OFFICES.find(o => o.key === office);

  return (
    <section className="wrap contact-page">
      <h1>Contact</h1>
      <p className="note">Planning an order? Send a sales enquiry. Want to see fabrics or samples in person? Book a review. Visiting? Find the right office below.</p>

      <div className="contact-split" id="sales">
        <form className="contact-form" onSubmit={send}>
          <h2>Sales enquiry</h2>
          <p className="note">For quotations, bulk orders and uniform requirements.</p>
          <label>Full name<input required maxLength={100} value={f.name} onChange={set('name')} /></label>
          <label>Institution / organisation<input required maxLength={150} value={f.institution} onChange={set('institution')} placeholder="School, hospital, hotel, company..." /></label>
          <label>Email<input type="email" required value={f.email} onChange={set('email')} /></label>
          <label>Phone<input type="tel" value={f.phone} onChange={set('phone')} /></label>
          <label>Your requirements<textarea rows="5" required maxLength={1500} value={f.requirements} onChange={set('requirements')} placeholder="Garments, approximate quantities, sizes, logo, when you need them" /></label>
          <fieldset className="pref">
            <legend>How should we contact you?</legend>
            {PREFS.map(([k, l]) => <label key={k} className="opt"><input type="radio" name="pref" value={k} checked={f.pref === k} onChange={set('pref')} />{l}</label>)}
          </fieldset>
          {err && <p className="err" role="alert">{err}</p>}
          <button className="btn gold">Send enquiry</button>
          <p className="note">This opens your email app with the details filled in. You can also <Link to="/quote">request a quote online</Link>.</p>
        </form>

        <div className="contact-box">
          <h2>Talk to sales</h2>
          <div className="cb-row"><span>Call</span><a className="tap" href={PHONE_LINK}>{PHONE}</a></div>
          <div className="cb-row"><span>Email</span><a className="tap" href={`mailto:${EMAIL}`}>{EMAIL}</a></div>
          <Link to="/quote" className="btn ghost cb-quote">Request a quote</Link>
        </div>
      </div>

      <div id="offices" className="offices">
        <h2>Our offices</h2>
        <p className="note">These are office locations for visits. For orders and quotations, use the sales enquiry above.</p>
        <div className="office-grid">
          {OFFICES.map(o => (
            <div className="office-card" key={o.key}>
              <h3>{o.name}</h3>
              <p>{o.addr}</p>
              <div className="row office-actions">
                <a className="btn gold" href={mapsDir(o.q)} target="_blank" rel="noopener noreferrer">Get directions</a>
                <a className="btn ghost" href={PHONE_LINK}>Call</a>
                <a className="btn ghost" href={`mailto:${EMAIL}`}>Email</a>
                <button type="button" className="btn ghost" onClick={() => setOffice(o.key)} aria-pressed={office === o.key}>Show on map</button>
              </div>
            </div>
          ))}
        </div>
        <div className="contact-page-map">
          <iframe key={shown.key} title={`KSMG Global, ${shown.name} location`} src={mapsEmbed(shown.q)} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
        </div>
      </div>

      <form className="book" id="book" onSubmit={book}>
        <h2>Book a fabric or sample review</h2>
        <p className="note">Pick a slot to see fabrics or approve samples with our team. We confirm the booking by phone or email.</p>
        <div className="book-grid">
          <label>Name<input required maxLength={100} value={bk.name} onChange={setB('name')} /></label>
          <label>Phone<input type="tel" required value={bk.phone} onChange={setB('phone')} /></label>
          <label>Email<input type="email" required value={bk.email} onChange={setB('email')} /></label>
          <label>What would you like to review?
            <select value={bk.kind} onChange={setB('kind')}><option>Fabric review</option><option>Sample review</option><option>Fabric and sample review</option></select>
          </label>
          <label>Office
            <select value={bk.office} onChange={setB('office')}>{OFFICES.map(o => <option key={o.key} value={o.key}>{o.name}</option>)}</select>
          </label>
          <label>Preferred date<input type="date" required min={today()} value={bk.date} onChange={setB('date')} /></label>
          <label>Time slot
            <select value={bk.slot} onChange={setB('slot')}>{SLOTS.map(t => <option key={t}>{t}</option>)}</select>
          </label>
          <label className="wide">Notes (optional)<textarea rows="3" maxLength={1000} value={bk.notes} onChange={setB('notes')} placeholder="Fabric codes or designs you want to see, e.g. from your catalogue shortlist" /></label>
        </div>
        {bErr && <p className="err" role="alert">{bErr}</p>}
        <button className="btn gold">Request booking</button>
      </form>
    </section>
  );
}

export default function Info({ kind }) {
  const META = {
    about: ['About us', 'About Prasanna Reddy Garments, a brand of KSMG Global Private Limited.'],
    contact: ['Contact us', 'Contact Prasanna Reddy Garments for uniform enquiries.'],
    '404': ['Page not found', 'This page could not be found.'],
  };

  usePageMeta(...(META[kind] || META.about));
  if (kind === '404') {
    return (
      <section className="wrap narrow">
        <h1>Page not found</h1>
        <p>Use the menu to find what you need.</p>
      </section>
    );
  }

  if (kind === 'about') {
    return (
      <>
        <section className="wrap about about-page">
          <div className="about-text">
            <span className="eyebrow">About us</span>
            <h1>KSMG Global Private Limited</h1>
            <p><strong>{DETAILS.brand}</strong> is a brand of {DETAILS.legalName}, a Hyderabad based textile company offering a complete range of uniform fabrics and garments for schools, corporate offices, hospitality and healthcare institutions.</p>
            <p>From vibrant checks and classic stripes to rich plain shades and premium suitings, our collection is selected for comfort, durability and a smart, consistent look, wash after wash.</p>
            {DETAILS.about && <p>{DETAILS.about}</p>}
            <ul className="about-why">
              <li><strong>Wide Range</strong><span>Checks, stripes, plains and suitings</span></li>
              <li><strong>Lasting Quality</strong><span>Durable, colour-fast fabrics</span></li>
              <li><strong>Custom Solutions</strong><span>Shades and designs for your institution</span></li>
              <li><strong>Reliable Supply</strong><span>Bulk orders with timely delivery</span></li>
            </ul>
            <p className="about-cta">
              <Link to="/quote" className="btn gold">Request a quote</Link>{' '}
              <Link to="/design-studio" className="btn ghost">Design your uniform</Link>
            </p>
          </div>
          <div className="about-img">
            <img src="/images/about-kids.jpg" alt="School students in KSMG uniforms" loading="lazy" />
          </div>
        </section>

        <Certificates />

        <section className="wrap why about-page-sec">
          <div className="sec-head">
            <span className="eyebrow">How we work</span>
            <h2>From enquiry to delivery</h2>
          </div>
          <div className="why-grid">
            <div className="why-card"><strong>1. Tell us what you need</strong><span>Send a quote request or design your uniform in our Design Studio.</span></div>
            <div className="why-card"><strong>2. Quotation and sample</strong><span>Our sales team sends a quotation and, where needed, a sample for approval.</span></div>
            <div className="why-card"><strong>3. Production and quality check</strong><span>Your order is made and every piece is checked before packing.</span></div>
            <div className="why-card"><strong>4. Dispatch and tracking</strong><span>We dispatch with tracking and keep you updated by email at every step.</span></div>
          </div>
        </section>

        <section className="wrap why about-page-sec">
          <div className="sec-head">
            <span className="eyebrow">Visit us</span>
            <h2>Our offices in Hyderabad</h2>
          </div>
          <div className="why-grid three">
            <div className="why-card"><strong>Uppal</strong><span>{ADDR_UPPAL}</span></div>
            <div className="why-card"><strong>Kondapur</strong><span>{ADDR_KONDAPUR}</span></div>
            <div className="why-card"><strong>Talk to us</strong><span><a href={PHONE_LINK}>{PHONE}</a><br /><a href={`mailto:${EMAIL}`}>{EMAIL}</a></span></div>
          </div>
        </section>
        <CompanyVideo />
      </>
    );
  }

  return <ContactPage />;
}