import { lazy, Suspense, useEffect, useRef } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import Footer from './components/Footer.jsx';
import Home from './pages/Home.jsx';
import RequireRole from './components/RequireRole.jsx';
import IntroLoader from './components/IntroLoader.jsx';
import { CONTENT } from './data/content.js';

const Industries = lazy(() => import('./pages/Industries.jsx'));
const Products = lazy(() => import('./pages/Products.jsx'));
const ProductDetail = lazy(() => import('./pages/ProductDetail.jsx'));
const AddProduct = lazy(() => import('./pages/AddProduct.jsx'));
const Quote = lazy(() => import('./pages/Quote.jsx'));
const Enquiries = lazy(() => import('./pages/Enquiries.jsx'));
const Info = lazy(() => import('./pages/Info.jsx'));
const ContentPage = lazy(() => import('./pages/ContentPage.jsx'));
const IndustryDetail = lazy(() => import('./pages/IndustryDetail.jsx'));
const DesignStudio = lazy(() => import('./pages/DesignStudio.jsx'));
const DesignStudio3D = lazy(() => import('./pages/DesignStudio3D.jsx'));
const Login = lazy(() => import('./pages/Login.jsx'));
const Staff = lazy(() => import('./pages/Staff.jsx'));
const Dashboard = lazy(() => import('./pages/Dashboard.jsx'));
const Pricing = lazy(() => import('./pages/Pricing.jsx'));
const FabricsAdmin = lazy(() => import('./pages/FabricsAdmin.jsx'));
const TemplatesAdmin = lazy(() => import('./pages/TemplatesAdmin.jsx'));
const AiUsage = lazy(() => import('./pages/AiUsage.jsx'));
const MyRequests = lazy(() => import('./pages/MyRequests.jsx'));
const MyDashboard = lazy(() => import('./pages/MyDashboard.jsx'));
const Credits = lazy(() => import('./pages/Credits.jsx'));
const ProductCompare = lazy(() => import('./pages/ProductCompare.jsx'));
const ResetPassword = lazy(() => import('./pages/ResetPassword.jsx'));
const Resources = lazy(() => import('./pages/Resources.jsx'));
const Guide = lazy(() => import('./pages/Guide.jsx'));
const Account = lazy(() => import('./pages/Account.jsx'));
const CustomerDashboard = lazy(() => import('./pages/CustomerDashboard.jsx'));
const SchoolProgramme = lazy(() => import('./pages/SchoolProgramme.jsx'));
const CatalogueShortlist = lazy(() => import('./pages/CatalogueShortlist.jsx'));
const Brochure = lazy(() => import('./pages/Brochure.jsx'));
const Catalogue = lazy(() => import('./pages/Catalogue.jsx'));
const CatalogueSector = lazy(() => import('./pages/CatalogueSector.jsx'));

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
      <IntroLoader />
      <Navbar />
      <main id="main" tabIndex={-1}>
        <Suspense fallback={<section className="wrap"><p>Loading...</p></section>}>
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
          <Route path="/admin/fabrics" element={<RequireRole roles={['product_manager', 'super_admin']}><FabricsAdmin /></RequireRole>} />
          <Route path="/admin/templates" element={<RequireRole roles={['product_manager', 'super_admin']}><TemplatesAdmin /></RequireRole>} />
          <Route path="/admin/ai-usage" element={<RequireRole roles={['super_admin']}><AiUsage /></RequireRole>} />
          <Route path="/admin/staff" element={<RequireRole roles={['super_admin']}><Staff /></RequireRole>} />
          <Route path="/my-requests" element={<MyRequests />} />
          <Route path="/my-dashboard" element={<MyDashboard />} />
          <Route path="/brochure" element={<Brochure />} />
          <Route path="/catalogue" element={<Catalogue />} />
          <Route path="/catalogue/shortlist" element={<CatalogueShortlist />} />
          <Route path="/catalogue/:slug" element={<CatalogueSector />} />
          <Route path="/credits" element={<Credits />} />
          <Route path="/about" element={<Info kind="about" />} />
          <Route path="/contact" element={<Info kind="contact" />} />
          <Route path="*" element={<Info kind="404" />} />
        </Routes>
        </Suspense>
      </main>
      <Footer />
    </>
  );
}