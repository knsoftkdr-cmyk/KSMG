# KSMG Global - Prasanna Reddy Garments website

React 18 + Vite, multi-page (React Router, clean URLs). Backend is Supabase (database, login,
roles, file storage).

## Folder structure
- `src/pages` one file per page | `src/components` reusable parts (Navbar, Footer, Garment3D, InvoiceDownloads, PoUpload...)
- `src/services` data and storage code (Supabase, enquiries, designs, share links) | `src/data` static content (industries, company details, info pages, pricing, fabrics)
- `src/hooks` page title, description, canonical URL and product structured data
- `src/styles` CSS | `public` static files (images, 3D models, robots.txt, sitemap.xml, _redirects)

## Run it on your computer
1. Install Node.js (LTS) from https://nodejs.org
2. Open a terminal in the project folder
3. `npm install`
4. Add your own `.env` file with the Supabase keys (never commit `.env`)
5. `npm run dev` then open http://localhost:5173

## What works
- Home, 15 industry pages with mega-menu, product catalogue, catalogue by sector, brochure
- Login and roles (customer, sales, product manager, super admin)
- Request a Quote (RFQ IDs like RFQ-2026-0001), My requests with quote accept or ask for changes,
  sample approval, purchase order upload, dispatch tracking, invoice and proforma download,
  delivery confirmation, feedback and Reorder
- Admin: enquiries (status, quote versions, samples, dispatch, invoices, notes and history),
  dashboard (status, industry, product, month, quote conversion, date filter, CSV), add or edit products,
  pricing, fabrics, templates, staff
- Custom Design Studio: 2D and 3D preview, fabric textures, colours, patterns, logo, sizes,
  price estimate, save and version history, tech pack PDF, share link for approval
- Info pages (Manufacturing, Fabrics, Quality, Export, Tenders, Blog, FAQ, legal drafts), About, Contact
- Light/dark theme, mobile menu, skip-to-content link, lazy loaded pages, WebP images
- SEO: unique page titles, canonical URLs, robots.txt, sitemap.xml, product structured data

## Before going live (to do)
- Replace `https://www.example.com` with the real domain in `src/hooks/usePageMeta.js`,
  `public/robots.txt` and `public/sitemap.xml`
- Host setting: all paths must serve `index.html` (single-page app). `public/_redirects` is for Netlify;
  Vercel needs a `vercel.json` rewrite
- Fill real company details in `src/data/company.js` and `src/data/content.js`
- Real pricing rates, size chart and working hours from the team lead
- Privacy and Terms are drafts and need legal review

## Build
`npm run build` creates the `dist` folder. `npm run preview` serves it locally.

## Known limitations
- Export, distributors, tenders, manufacturing and quality pages are information pages only.
  Tender register, distributor onboarding, production planning and inventory are not built.
- Customer email notifications and multi-address shipping are not built.
- Design Studio is conceptual only (not manufacturing patterns). Sports, corporate and some
  other garments have no 3D model yet.
- Automated accessibility checks (Lighthouse) pass on the main pages; manual and screen reader testing
  is not done. Only a few automated tests exist (for example share links, in src/tests).
- Lighthouse mobile (local build, Home): Performance 78.

## Next steps
1. Remaining garment models (sportswear, corporate, nursing, coverall, hospitality)
2. Audit log screen, email notifications
3. Remaining phases from the master document (operations, export, tenders, analytics)