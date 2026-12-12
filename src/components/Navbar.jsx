import { useState } from 'react';
import { NavLink, Link, useNavigate, useLocation } from 'react-router-dom';
import Settings from './Settings.jsx';
import { COMPANY } from '../data/company.js';
import { INDUSTRIES } from '../data/industries.js';
import { useAuth } from '../services/auth.jsx';
import { useFeatures } from '../services/features.js';

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { user, role, signOut } = useAuth();
  const [me, setMe] = useState(false);
  const { on: { classic: studioOn } } = useFeatures();
  const [mega, setMega] = useState(false);
  const [megaP, setMegaP] = useState(false);
  
  const close = () => { setOpen(false); setMega(false); setMegaP(false); setMe(false); };
  const navigate = useNavigate();
  const location = useLocation();
  const goIndustries = (e) => {
    e.preventDefault();
    const scroll = () => document.getElementById('industries')?.scrollIntoView({ behavior: 'smooth' });
    if (location.pathname === '/') scroll();
    else { navigate('/'); setTimeout(scroll, 400); }
  };
  return (
    <header className="nav">
      <Link to="/" className="brand" onClick={close}><img src="/images/ksmg-logo.webp" alt="KSMG Global Private Limited" /></Link>
      <button className="menu" aria-expanded={open} aria-controls="main-nav" onClick={() => setOpen(!open)}>{open ? 'Close' : 'Menu'}</button>
      <nav id="main-nav" aria-label="Main" className={open ? 'open' : ''} onClick={close}>
        <NavLink to="/" end>Home</NavLink>
        <div className={mega ? 'mega open' : 'mega'}>
          <Link to="/" onClick={goIndustries}>Industries</Link>
          <button
            type="button"
            className="mega-toggle"
            aria-expanded={mega}
            aria-label="Show industries list"
            onClick={e => { e.stopPropagation(); setMega(!mega); }}
          >{mega ? '−' : '+'}</button>
          <div className="mega-panel">
            <div className="mega-grid">
              {INDUSTRIES.map(i => (
                <Link key={i.slug} to={`/industries/${i.slug}`}>{i.name}</Link>
              ))}
            </div>
            <div className="mega-grid">
              <Link to="/school-uniform-manufacturers">School uniform manufacturers</Link>
              <Link to="/hospital-uniforms">Hospital uniforms and scrubs</Link>
              <Link to="/corporate-uniforms">Corporate uniforms</Link>
              <Link to="/hospitality-uniforms">Hospitality uniforms</Link>
              <Link to="/industrial-workwear">Industrial workwear</Link>
              <Link to="/uniform-exporters">Uniform exporters</Link>
            </div>
            <Link to="/industries" className="mega-all">View all industries</Link>
          </div>
        </div>
          <div className={megaP ? 'mega open' : 'mega'} onMouseLeave={() => setMegaP(false)}>
          <NavLink to="/products">Products</NavLink>
          <button
            type="button"
            className="mega-toggle"
            aria-expanded={megaP}
            aria-label="Show products list"
            onClick={e => { e.stopPropagation(); setMegaP(!megaP); }}
          >{megaP ? '−' : '+'}</button>
          <div className="mega-panel">
            <div className="mega-grid">
              {INDUSTRIES.map(i => (
                <Link key={i.slug} to={`/industries/${i.slug}`}>{i.name}</Link>
              ))}
            </div>
            <Link to="/products" className="mega-all">View all products</Link>
          </div>
        </div>
        <NavLink to="/catalogue">Catalogue</NavLink>
        {studioOn && <NavLink to="/design-studio">Design Studio</NavLink>}
        {/* <NavLink to="/about">About</NavLink> */}
        <NavLink to="/contact">Contact</NavLink>
          {['product_manager', 'sales', 'super_admin'].includes(role) && (
          <details className="admin-menu">
            <summary>Admin</summary>
            <div className="admin-links">
              {['product_manager', 'super_admin'].includes(role) && <NavLink to="/admin/add-product">Add product</NavLink>}
              {['sales', 'super_admin'].includes(role) && <NavLink to="/admin/enquiries">Enquiries</NavLink>}
              {['sales', 'super_admin'].includes(role) && <NavLink to="/admin/dashboard">Dashboard</NavLink>}
              {['product_manager', 'super_admin'].includes(role) && <NavLink to="/admin/pricing">Pricing</NavLink>}
              {['product_manager', 'super_admin'].includes(role) && <NavLink to="/admin/fabrics">Fabrics</NavLink>}
              {['product_manager', 'super_admin'].includes(role) && <NavLink to="/admin/templates">Templates</NavLink>}
              {role === 'super_admin' && <NavLink to="/admin/staff">Staff</NavLink>}
              {role === 'super_admin' && <NavLink to="/admin/ai-usage">AI usage</NavLink>}
            </div>
          </details>
        )}
        {user ? (
          <div className={me ? 'me-menu open' : 'me-menu'}>
            <button type="button" className="me-toggle" aria-expanded={me} aria-haspopup="true" onClick={e => { e.stopPropagation(); setMe(!me); }}>My KSMG ▾</button>
            <div className="me-panel" role="menu">
              <Link role="menuitem" to={['sales', 'super_admin'].includes(role) ? '/admin/dashboard' : '/dashboard'}>Dashboard</Link>
              <Link role="menuitem" to="/my-requests">My requests</Link>
              <Link role="menuitem" to="/my-dashboard">My dashboard</Link>
              <Link role="menuitem" to="/my-requests?view=approvals">Samples &amp; approvals</Link>
              <Link role="menuitem" to="/design-studio">Saved designs</Link>
              <Link role="menuitem" to="/account">Account</Link>
              <button type="button" role="menuitem" onClick={() => { close(); signOut(); navigate('/'); }}>Sign out</button>
            </div>
          </div>
        ) : <NavLink to="/login">Sign in</NavLink>}
        <Link to="/quote" className="btn gold">Request a quote</Link>
        <Settings />
      </nav>
    </header>
  );
}