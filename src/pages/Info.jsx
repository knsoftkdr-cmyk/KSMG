import { useState } from 'react';
import { Link } from 'react-router-dom';
import { COMPANY as DETAILS } from '../data/company.js';
import usePageMeta from '../hooks/usePageMeta.js';
import CompanyVideo from '../components/CompanyVideo.jsx';

const PHONE = '+91 98-9628 9628';
const PHONE_LINK = 'tel:+919896289628';
const EMAIL = 'info@ksmgtextiles.com';
const ADDR_UPPAL = 'H. No. 13-106, Sri Sri Nagar Colony, Near HUDA Park, Uppal, Hyderabad, Telangana – 500039, India.';
const MAP_Q = encodeURIComponent('H. No. 13-106, Sri Sri Nagar Colony, Near HUDA Park, Uppal, Hyderabad, Telangana 500039');
const ADDR_KONDAPUR = 'Aditya Neeladri, 4th Cross, Block-C, Sriram Nagar, Kondapur, Hyderabad – 500084, India.';

function ContactPage() {
  const [f, setF] = useState({ name: '', email: '', phone: '', message: '' });
  const set = k => e => setF({ ...f, [k]: e.target.value });
  const send = e => {
    e.preventDefault();
    const subject = `Enquiry from ${f.name}`;
    const body = `Name: ${f.name}\nEmail: ${f.email}\nPhone: ${f.phone}\n\n${f.message}`;
    window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };
  return (
    <section className="wrap">
      <h1>Contact</h1>
      <div className="contact-grid">
        <form className="contact-form" onSubmit={send}>
          <h2>Send us a message</h2>
          <label>Full name<input required value={f.name} onChange={set('name')} /></label>
          <label>Email<input type="email" required value={f.email} onChange={set('email')} /></label>
          <label>Phone<input value={f.phone} onChange={set('phone')} /></label>
          <textarea rows="5" required maxLength={1500} value={f.message} onChange={set('message')} />
          <button className="btn gold">Send message</button>
        </form>
        <div className="contact-box">
          <h2>Contact information</h2>
          <div className="cb-row"><span>Phone</span><a href={PHONE_LINK}>{PHONE}</a></div>
          <div className="cb-row"><span>Email</span><a href={`mailto:${EMAIL}`}>{EMAIL}</a></div>
          <div className="cb-row"><span>Uppal</span><p>{ADDR_UPPAL}<br /><a href={`https://www.google.com/maps/search/?api=1&query=${MAP_Q}`} target="_blank" rel="noopener noreferrer">Get directions</a></p></div>
          <div className="cb-row"><span>Kondapur</span><p>{ADDR_KONDAPUR}</p></div>
          <Link to="/quote" className="btn ghost cb-quote">Request a quote</Link>
        </div>
      </div>
      <div className="contact-page-map">
        <iframe title="KSMG Global, Uppal office location" src={`https://www.google.com/maps?q=${MAP_Q}&output=embed`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
      </div>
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