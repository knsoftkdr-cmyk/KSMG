import { useEffect, useState } from 'react';
import { useSearchParams, useLocation, useNavigate, Link } from 'react-router-dom';
import { getAll } from '../services/db.js';
import { submitEnquiry } from '../services/enquiries.js';
import { notifyCustomer } from '../services/notify.js';
import { useAuth } from '../services/auth.jsx';
import { INDUSTRIES } from '../data/industries.js';
import usePageMeta from '../hooks/usePageMeta.js';
import { KITS, kitText } from '../data/kits.js';
import { checkFiles, uploadQuoteFiles, MAX_FILES } from '../services/attachments.js';
import Allocation, { allocationText, allocationError } from '../components/Allocation.jsx';
import { myRequests } from '../services/enquiries.js';
import { COMPANY } from '../data/company.js';


const DRAFT = 'ksmg-quote-draft';
const readDraft = () => { try { return JSON.parse(sessionStorage.getItem(DRAFT) || 'null'); } catch { return null; } };
function readDesign(wanted) {
  if (!wanted) return null;
  try { return JSON.parse(sessionStorage.getItem('ksmg-design') || 'null'); } catch { return null; }
}
export default function Quote() {
  usePageMeta('Request a quote', 'Send your uniform requirements, sizes and quantities to get a quotation from Prasanna Reddy Garments.');
  const [params] = useSearchParams();
  const location = useLocation();
  const nav = useNavigate();
  const { user, loading, updateProfileData } = useAuth();
  const [products, setProducts] = useState([]);
  const design = readDesign(params.get('design') === '1');
  // Optional starting points: ?industry=slug, ?kit=<kit id> (industry shortlists), or a message passed from the catalogue shortlist.
  const kit = Object.values(KITS).flat().find(k => k.id === params.get('kit'));
  const startIndustry = INDUSTRIES.some(i => i.slug === params.get('industry')) ? params.get('industry') : '';
  const [f, setF] = useState({
    name: '', organisation: '', industry: design?.industry || startIndustry, email: '', phone: '',
    productId: params.get('product') || '', quantity: design?.total > 0 ? String(design.total) : '',
    location: '', neededBy: '', message: (design?.text ? (params.get('samples') === '1' ? 'Sample request: please send a physical sample for approval before the bulk order.\n\n' : '') + design.text : '') || (typeof location.state?.message === 'string' ? location.state.message.slice(0, 4900) : '') || (kit ? kitText(kit) : '') || (params.get('samples') === '1' ? `Sample request:\nProducts / fabrics / designs I would like samples of:\n${(params.get('swatch') || '').slice(0, 600)}\n` : ''), extra: '',
  });
  const [rfqId, setRfqId] = useState('');
  const [files, setFiles] = useState([]);
  const [fileNote, setFileNote] = useState('');
  const [alloc, setAlloc] = useState([]);
  const [items, setItems] = useState([]);
  const [req, setReq] = useState('');
  const [moreOpen, setMoreOpen] = useState(() => Boolean(design || params.get('samples') === '1' || params.get('kit') || params.get('reorder') || params.get('resume') || location.state?.message));
  const [reorderOf, setReorderOf] = useState('');
  const [submitted, setSubmitted] = useState(null);
  const [copied, setCopied] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => { getAll('products').then(setProducts); }, []);
  // A guest started a quote, logged in, and came back: restore what they typed.
  useEffect(() => {
    if (params.get('resume') !== '1') return;
    const d = readDraft();
    if (d) {
      setF(old => ({ ...old, ...(d.f || d) }));
      if (Array.isArray(d.items)) setItems(d.items.slice(0, 10));
      if (typeof d.req === 'string') setReq(d.req);
      if (Array.isArray(d.alloc)) setAlloc(d.alloc.slice(0, 20));
      setMoreOpen(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // Reorder: start from an earlier request. Quantities, sizes and delivery can all be changed before sending.
  useEffect(() => {
    const ref = params.get('reorder');
    if (!ref || !user) return;
    myRequests().then(list => {
      const r = list.find(x => x.rfqId === ref);
      if (!r) return;
      setReorderOf(r.rfqId); setMoreOpen(true);
      setF(old => ({ ...old, quantity: r.quantity ? String(r.quantity) : old.quantity, location: r.location || old.location,
        message: `Reorder of ${r.rfqId}${r.productName ? ` (${r.productName})` : ''}.\nPlease keep the approved design, fabric and artwork from the earlier order. Tell us below what changes: quantities, sizes, delivery details.\n\n--- Original request ---\n${(r.message || '').slice(0, 3000)}` }));
    }).catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);
  useEffect(() => {
    if (!user) return;
    const m = user.user_metadata || {};
    setF(old => ({ ...old, email: old.email || user.email || '', name: old.name || m.full_name || m.name || '', organisation: old.organisation || m.organisation || '', phone: old.phone || m.phone || '' }));
  }, [user]);
  const set = k => e => setF({ ...f, [k]: e.target.value });

  const submit = async e => {
    e.preventDefault();
    const email = f.email.trim(), digits = f.phone.replace(/\D/g, '');
    if (f.name.trim().length < 2) return setErr('Please enter your name.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return setErr('Please enter a valid email, like name@example.com.');
    if (f.phone.trim() && (digits.length < 8 || digits.length > 15)) return setErr('Phone number should have 8 to 15 digits.');
    if (f.name.trim().length > 100 || f.organisation.length > 150 || f.location.length > 150) return setErr('Name, organisation or location is too long.');
    if ((f.message.length + f.extra.length) > 4900) return setErr('Details and extra addresses can have at most 4900 characters in total.');
    if (f.quantity && (!Number.isInteger(Number(f.quantity)) || Number(f.quantity) < 1 || Number(f.quantity) > 1000000)) return setErr('Quantity must be a whole number from 1 to 1,000,000.');
    if (f.neededBy && f.neededBy < new Date().toLocaleDateString('en-CA')) return setErr('Needed-by date cannot be in the past.');
    const allocErr = allocationError(alloc, f.quantity);
    if (allocErr) return setErr(allocErr);
    for (const it of items) {
      if ((it.qty !== '' && (!Number.isInteger(Number(it.qty)) || Number(it.qty) < 1 || Number(it.qty) > 1000000))) return setErr('Each item quantity must be a whole number from 1 to 1,000,000.');
    }
    const prod = products.find(x => x.id === f.productId);
    const lines = items.filter(it => it.text.trim() || it.productId).map(it => {
      const pr = products.find(x => x.id === it.productId);
      return `- ${[pr ? `${pr.name}${pr.sku ? ` (code ${pr.sku})` : ''}` : '', it.text.trim()].filter(Boolean).join(': ')}${it.qty ? `, ${it.qty} pieces` : ''}`;
    });
    const itemSum = items.reduce((a, it) => a + (Number(it.qty) || 0), 0);
    const head = [req.trim() && `Requirement: ${req.trim()}`, prod && prod.sku && `Product code: ${prod.sku}`, lines.length && `Items requested:\n${lines.join('\n')}`].filter(Boolean).join('\n');
    const fullMessage = (head ? `${head}\n\n` : '') + f.message + allocationText(alloc);
    if (fullMessage.length > 5000) return setErr('Details and allocation can have at most 5000 characters together.');
    const fileErr = checkFiles(files);
    if (fileErr) return setErr(fileErr);
    setErr('');
    if (!user) {
      // Guests can start a quote. We keep what they typed and ask them to log in only when sending.
      try { sessionStorage.setItem(DRAFT, JSON.stringify({ f, items, req, alloc })); } catch { /* ignore */ }
      nav('/login', { state: { from: '/quote?resume=1', signup: true } });
      return;
    }
    setBusy(true);
    try {
      const p = products.find(x => x.id === f.productId);
      const { extra: extraAddr, ...restF } = f;
      const id = await submitEnquiry({ ...restF, email, message: extraAddr.trim() ? fullMessage + '\n\nAdditional delivery addresses:\n' + extraAddr.trim() : fullMessage, quantity: f.quantity || (itemSum ? String(itemSum) : '') }, p?.name || '', p?.id || '');
      notifyCustomer('request_received', { rfqId: id }); // confirmation email; failure must not block the page
      try { sessionStorage.removeItem('ksmg-design'); sessionStorage.removeItem(DRAFT); } catch { /* ignore */ }
      if (files.length) {
        try { const n = await uploadQuoteFiles(id, files); setFileNote(`${n} file${n > 1 ? 's' : ''} attached.`); }
        catch { setFileNote('Your request was sent, but the attachments could not be uploaded. Please email them to us with your reference number.'); }
      }
      if ((f.organisation || f.phone) && updateProfileData) updateProfileData({ organisation: f.organisation.trim().slice(0, 120), phone: f.phone.trim().slice(0, 30) }).catch(() => {});
      setSubmitted({
        lines: [prod && `${prod.name}${prod.sku ? ` (code ${prod.sku})` : ''}`, req.trim(), ...lines.map(l => l.replace(/^- /, ''))].filter(Boolean),
        quantity: f.quantity || (itemSum ? String(itemSum) : ''), location: f.location, neededBy: f.neededBy,
      });
      setRfqId(id);
    } catch {
      setErr('Could not send your request. Please try again.');
    }
    setBusy(false);
  };

  if (loading) return <section className="wrap narrow"><p>Loading...</p></section>;

  if (rfqId) {
    const copyRef = async () => {
      try { await navigator.clipboard.writeText(rfqId); setCopied('Reference copied.'); } catch { window.prompt('Copy your reference:', rfqId); }
    };
    return (
      <section className="wrap narrow">
        <div className="confetti" aria-hidden="true">
          {Array.from({ length: 28 }).map((_, i) => <i key={i} style={{ '--i': i }} />)}
        </div>
        <svg className="tick" viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="24" /><path d="M14 27l8 8 16-17" /></svg>
        <h1>Thank you</h1>
        <p>Your quote request is received. Your reference number is:</p>
        <p className="rfq-id">{rfqId}</p>
        <p className="row">
          <button type="button" className="btn ghost" onClick={copyRef}>Copy reference</button>
          <Link to={`/my-requests?ref=${encodeURIComponent(rfqId)}`} className="btn gold">View this request</Link>
        </p>
        {copied && <p className="note" role="status">{copied}</p>}
        {submitted && (
          <div className="card conf-summary">
            <h2>What you sent</h2>
            <dl>
              <div><dt>Status</dt><dd>Received</dd></div>
              {submitted.lines.length > 0 && <div><dt>Items</dt><dd>{submitted.lines.map((l, i) => <span key={i}>{l}<br /></span>)}</dd></div>}
              {submitted.quantity && <div><dt>Approximate quantity</dt><dd>{submitted.quantity}</dd></div>}
              {submitted.location && <div><dt>Delivery location</dt><dd>{submitted.location}</dd></div>}
              {submitted.neededBy && <div><dt>Needed by</dt><dd>{submitted.neededBy}</dd></div>}
            </dl>
          </div>
        )}
        <h2>What happens next</h2>
        <p>Our sales team will review your request and send you a quotation. We will email you at each step, and you can follow it any time in My requests.{COMPANY.responseWindow ? ` We aim to reply ${COMPANY.responseWindow}.` : ''}</p>
        <p className="rfq-note">Please keep this reference number.</p>
        {fileNote && <p className="note" role="status">{fileNote}</p>}
        <p className="row"><Link to="/catalogue" className="btn ghost">Browse catalogue</Link><Link to="/products" className="btn ghost">Back to products</Link></p>
      </section>
    );
  }

  return (
    <section className="wrap narrow">
      <h1>Request a quote</h1>
      <form onSubmit={submit}>
        
        {reorderOf && <p className="note guest-note">Reordering {reorderOf}. Change the quantity, sizes and delivery details below.</p>}
        {params.get('reorder') && !user && <p className="note guest-note"><Link to="/login" state={{ from: `/quote?reorder=${encodeURIComponent(params.get('reorder'))}` }}>Log in</Link> to reorder from an earlier request.</p>}
        {!user && !loading && <p className="note guest-note">You can start your quote now. When you send it we will ask you to log in or create a free account, so you can track it in the Buyer Portal. What you typed is kept.</p>}
        {design && <p className="ds-note small">Your Design Studio details are filled in below. You can edit them.</p>}
        <h2 className="q-h">What do you need?</h2>
        <label>Product
          <select value={f.productId} onChange={set('productId')}>
            <option value="">Not sure yet</option>
            {products.map(p => <option key={p.id} value={p.id}>{p.name}{p.sku ? ` (${p.sku})` : ''}</option>)}
          </select>
          <small><Link to="/guide">Help me choose</Link></small>
        </label>
        <label>Or describe your requirement<input maxLength={200} value={req} onChange={e => setReq(e.target.value)} placeholder="e.g. 300 school shirts and trousers for June" /></label>
        {items.map((it, i) => (
          <div className="alloc-row" key={i}>
            <select aria-label="Product" value={it.productId} onChange={e => setItems(items.map((x, j) => (j === i ? { ...x, productId: e.target.value } : x)))}>
              <option value="">Other item</option>
              {products.map(p => <option key={p.id} value={p.id}>{p.name}{p.sku ? ` (${p.sku})` : ''}</option>)}
            </select>
            <input aria-label="Describe the item" maxLength={120} placeholder="Describe (optional)" value={it.text} onChange={e => setItems(items.map((x, j) => (j === i ? { ...x, text: e.target.value } : x)))} />
            <input aria-label="Pieces" type="number" min="1" placeholder="Pieces" value={it.qty} onChange={e => setItems(items.map((x, j) => (j === i ? { ...x, qty: e.target.value } : x)))} />
            <button type="button" className="btn ghost" onClick={() => setItems(items.filter((_, j) => j !== i))}>Remove</button>
          </div>
        ))}
        {items.length < 10 && <p><button type="button" className="btn ghost" onClick={() => setItems([...items, { productId: '', text: '', qty: '' }])}>Add another uniform item</button></p>}
        <label>Approximate quantity<input type="number" min="1" value={f.quantity} onChange={set('quantity')} /></label>
        <label>Delivery location (city, country)<input value={f.location} onChange={set('location')} /></label>
        <label>Additional delivery addresses (optional, one per line with quantity)
          <textarea rows="3" maxLength={1000} value={f.extra} onChange={set('extra')} placeholder="e.g. Vizag branch, 50 pieces" />
        </label>
        <label>Needed by (date)<input type="date" value={f.neededBy} onChange={set('neededBy')} /></label>

        <h2 className="q-h">Your details</h2>
        <label>Your name<input value={f.name} onChange={set('name')} required autoComplete="name" /></label>
        <label>Organisation<input value={f.organisation} onChange={set('organisation')} autoComplete="organization" /></label>
        <label>Email<input type="email" value={f.email} onChange={set('email')} required autoComplete="email" /></label>
        <label>Phone<input type="tel" value={f.phone} onChange={set('phone')} autoComplete="tel" /></label>

        <details className="q-more" open={moreOpen} onToggle={e => setMoreOpen(e.currentTarget.open)}>
          <summary>Add more details (logos, sizes, notes)</summary>
          <label>Industry
            <select value={f.industry} onChange={set('industry')}>
              <option value="">Select industry</option>
              {INDUSTRIES.map(i => <option key={i.slug} value={i.name}>{i.name}</option>)}
            </select>
          </label>
          <label>Details (sizes, logo, other needs)<textarea rows="4" value={f.message} onChange={set('message')} /></label>
          <Allocation rows={alloc} setRows={setAlloc} quantity={f.quantity} />
          {user ? (
            <label>Logos and files (optional)
              <input type="file" multiple accept=".pdf,.jpg,.jpeg,.png,.webp,.doc,.docx,.xls,.xlsx,.csv" onChange={e => { setFiles([...e.target.files]); setErr(''); }} />
              <small>Logo, drawings, size list or tender notice. Up to {MAX_FILES} files, 5 MB each.</small>
            </label>
          ) : <p className="note">You can attach files (logo, drawings, size list) after you sign in.</p>}
        </details>
        {err && <p className="err" role="alert">{err}</p>}
        <button className="btn gold" disabled={busy}>{busy ? 'Sending...' : user ? 'Send quote request' : 'Continue: log in to send'}</button>
      </form>
    </section>
  );
}