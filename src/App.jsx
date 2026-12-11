
import { useEffect, useRef } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import Footer from './components/Footer.jsx';
import Home from './pages/Home.jsx';
import Industries from './pages/Industries.jsx';
import Products from './pages/Products.jsx';
import ProductDetail from './pages/ProductDetail.jsx';
import AddProduct from './pages/AddProduct.jsx';
import Quote from './pages/Quote.jsx';
import Enquiries from './pages/Enquiries.jsx';
import Info from './pages/Info.jsx';
import ContentPage from './pages/ContentPage.jsx';
import IndustryDetail from './pages/IndustryDetail.jsx';
import DesignStudio from './pages/DesignStudio.jsx';
import DesignStudio3D from './pages/DesignStudio3D.jsx';
import Login from './pages/Login.jsx';
import Staff from './pages/Staff.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Pricing from './pages/Pricing.jsx';
import MyRequests from './pages/MyRequests.jsx';
import Credits from './pages/Credits.jsx';
import Brochure from './pages/Brochure.jsx';
import Catalogue from './pages/Catalogue.jsx';
import CatalogueSector from './pages/CatalogueSector.jsx';
import CatalogueShortlist from './pages/CatalogueShortlist.jsx';
import ProductCompare from './pages/ProductCompare.jsx';
import Resources from './pages/Resources.jsx';
import Guide from './pages/Guide.jsx';
import Account from './pages/Account.jsx';
import CustomerDashboard from './pages/CustomerDashboard.jsx';
import SchoolProgramme from './pages/SchoolProgramme.jsx';
import ResetPassword from './pages/ResetPassword.jsx';
import RequireRole from './components/RequireRole.jsx';
import { CONTENT } from './data/content.js';

// App only wires routes. Add a new page = new file in pages/ + one line here.
export default function App() {
  const { pathname } = useLocation();
  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    document.getElementById('main')?.focus({ preventScroll: true });
  }, [pathname]);
  return (
    <>
       <a href="#main" className="skip" onClick={e => { e.preventDefault(); document.getElementById('main')?.focus(); }}>Skip to main content</a>
      <Navbar />
      <main id="main" tabIndex={-1}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/industries" element={<Industries />} />
          <Route path="/industries/:slug" element={<IndustryDetail />} />
          {Object.keys(CONTENT).map(k => <Route key={k} path={`/${k}`} element={<ContentPage slug={k} />} />)}
          <Route path="/products" element={<Products />} />
          <Route path="/products/compare" element={<ProductCompare />} />
          <Route path="/products/:id" element={<ProductDetail />} />
          <Route path="/quote" element={<Quote />} />
          <Route path="/design-studio" element={<DesignStudio />} />
          <Route path="/design-studio-3d" element={<DesignStudio3D />} />
          <Route path="/login" element={<Login />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/resources" element={<Resources />} />
          <Route path="/guide" element={<Guide />} />
          <Route path="/account" element={<Account />} />
          <Route path="/dashboard" element={<CustomerDashboard />} />
          <Route path="/school-programme" element={<SchoolProgramme />} />
          <Route path="/admin/add-product" element={<RequireRole roles={['product_manager', 'super_admin']}><AddProduct /></RequireRole>} />
          <Route path="/admin/edit-product/:id" element={<RequireRole roles={['product_manager', 'super_admin']}><AddProduct /></RequireRole>} />
          <Route path="/admin/enquiries" element={<RequireRole roles={['sales', 'super_admin']}><Enquiries /></RequireRole>} />
          <Route path="/admin/dashboard" element={<RequireRole roles={['sales', 'super_admin']}><Dashboard /></RequireRole>} />
          <Route path="/admin/pricing" element={<RequireRole roles={['product_manager', 'super_admin']}><Pricing /></RequireRole>} />
          <Route path="/admin/staff" element={<RequireRole roles={['super_admin']}><Staff /></RequireRole>} />
          <Route path="/my-requests" element={<MyRequests />} />
          <Route path="/credits" element={<Credits />} />
          <Route path="/brochure" element={<Brochure />} />
          <Route path="/catalogue" element={<Catalogue />} />
          <Route path="/catalogue/shortlist" element={<CatalogueShortlist />} />
          <Route path="/catalogue/:slug" element={<CatalogueSector />} />
          <Route path="/about" element={<Info kind="about" />} />
          <Route path="/contact" element={<Info kind="contact" />} />
          <Route path="*" element={<Info kind="404" />} />
        </Routes>
      </main>
      <Footer />
    </>
  );
}
