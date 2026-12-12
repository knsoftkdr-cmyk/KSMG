import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams, useLocation } from 'react-router-dom';
import { needsAction, displayStatus, requestTitle, nextAction, detailsPending, primaryAction, requestGroup } from '../services/nextAction.js';
import { invoicePaymentInfo } from '../services/payments.js';
import { listMyPos, listQuoteTerms, listDelivery, listAcceptedQuotePdfs, acceptedQuoteUrl, saveAcceptedQuotePdf } from '../services/enquiries.js';
import { myRequests, respondToQuote, respondToSample, myDispatches, confirmDelivery, listMyMessages, sendDetails } from '../services/enquiries.js';
import { useAuth } from '../services/auth.jsx';
import PoUpload from '../components/PoUpload.jsx';
import InvoiceDownloads from '../components/InvoiceDownloads.jsx';
import FeedbackBox from '../components/FeedbackBox.jsx';
import { makeQuotePdf, buildQuotePdf } from '../services/quotePdf.js';
            
import usePageMeta from '../hooks/usePageMeta.js';

const money = n => n.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

function QuoteBox({ q, enquiry, isLatest, locked, closed, onDone, onError, latestVersion, acceptedPdf }) {
  const [asking, setAsking] = useState(false);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const sub = q.unitPrice * q.quantity;
  const tax = sub * q.gst / 100;
  const total = sub + tax;
  const expired = q.validUntil && q.validUntil < new Date().toLocaleDateString('en-CA');

  const reply = async (answer, note = '') => {
    setBusy(true);
    try {
      await respondToQuote(q.id, answer, note);
      if (answer === 'accepted') {
        // Keep the exact quotation the customer accepted, as it looked at that moment.
        try { await saveAcceptedQuotePdf(q.enquiryId || enquiry.id, q.id, buildQuotePdf(enquiry, q).output('blob')); } catch { /* the quote is still accepted */ }
      }
      onError('');
      setAsking(false); setText('');
      await onDone();
    } catch (e) {
      onError(e?.message || 'Could not send your reply. Please try again.');
    }
    setBusy(false);
  };

  const accept = () => {
    if (!window.confirm(`Accept quote v${q.version} (total ${money(total)})? Our sales team will be told.`)) return;
    reply('accepted');
  };

  const askChanges = () => {
    const t = text.trim();
    if (t.length < 3) return onError('Please write what you want changed.');
    if (t.length > 2000) return onError('Please keep your message under 2000 characters.');
    reply('changes_requested', t);
  };

  return (
    <div className="my-quote">
      <p>
        <strong>Quote v{q.version}</strong>{isLatest && ' (latest)'}{!isLatest && !q.response && <span className="status status-superseded">Superseded by v{latestVersion}</span>}<br />
        {money(q.unitPrice)} per piece x {q.quantity} = {money(sub)}<br />
        GST {q.gst}% = {money(tax)}<br />
        <strong>Total: {money(total)}</strong>
      </p>
      {q.validUntil && <p>{expired ? 'Expired on' : 'Valid until'} {q.validUntil}</p>}
      {q.notes && <p>{q.notes}</p>}
      {q.terms && <p><strong>Confirmed terms:</strong> {q.terms}</p>}
      <small>Sent on {new Date(q.sentAt).toLocaleString()}</small>
      <div className="rfq-actions">
      <button type="button" className="btn ghost" onClick={() => makeQuotePdf(enquiry, q, !isLatest && !q.response ? { supersededBy: latestVersion } : {})}>Download PDF</button>
      {q.response === 'accepted' && acceptedPdf && (
        <button type="button" className="btn ghost" onClick={async () => { try { window.location.href = await acceptedQuoteUrl(acceptedPdf.path, `Quotation-${enquiry.rfqId}-v${q.version}-accepted.pdf`); } catch { onError('Could not open the accepted quotation.'); } }}>Download accepted PDF (as accepted)</button>
      )}
    </div>

      {q.response === 'accepted' && (
        <p className="quote-reply"><strong>You accepted this quote</strong> on {new Date(q.respondedAt).toLocaleString()}. Our sales team will contact you for the next step.</p>
      )}
      {q.response === 'changes_requested' && (
        <p className="quote-reply"><strong>You asked for changes</strong> on {new Date(q.respondedAt).toLocaleString()}: {q.responseNote}<br />We will send you a new quote.</p>
      )}
      {!q.response && !isLatest && <p className="note">This quote was superseded by a newer version. Please use v{latestVersion}.</p>}
      {!q.response && isLatest && closed && <p className="note">This request is closed.</p>}
      {!q.response && isLatest && !closed && locked && <p className="note">Another quote was already accepted.</p>}
      {!q.response && isLatest && !locked && !closed && (
        <div className="quote-reply">
          {expired && <p className="note">This quote has expired. You can ask for a new one.</p>}
          {!asking && (
            <div className="rfq-actions">
              {!expired && <button type="button" className="btn gold" disabled={busy} onClick={accept}>Accept this quote</button>}
              <button type="button" className="btn ghost" disabled={busy} onClick={() => setAsking(true)}>Ask for changes</button>
            </div>
          )}
          {asking && (
            <>
              <label>What would you like changed? (price, quantity, delivery date...)
                <textarea rows="3" value={text} onChange={e => setText(e.target.value)} maxLength={2000} />
              </label>
              <div className="rfq-actions">
                <button type="button" className="btn gold" disabled={busy} onClick={askChanges}>{busy ? 'Sending...' : 'Send request'}</button>
                <button type="button" className="btn ghost" disabled={busy} onClick={() => { setAsking(false); onError(''); }}>Cancel</button>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}

function SampleBox({ s, isLatest, closed, onDone, onError }) {
  const [asking, setAsking] = useState(false);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);

  const reply = async (answer, note = '') => {
    setBusy(true);
    try {
      await respondToSample(s.id, answer, note);
      onError('');
      setAsking(false); setText('');
      await onDone();
    } catch (e) {
      onError(e?.message || 'Could not send your reply. Please try again.');
    }
    setBusy(false);
  };

  const approve = () => {
    if (!window.confirm('Approve this sample? Our sales team will be told.')) return;
    reply('approved');
  };

  const askChanges = () => {
    const t = text.trim();
    if (t.length < 3) return onError('Please write what you want changed.');
    if (t.length > 2000) return onError('Please keep your message under 2000 characters.');
    reply('changes_requested', t);
  };

  return (
    <div className="my-quote">
      <p><strong>Sample sent</strong>{isLatest && ' (latest)'}</p>
      {s.note && <p>{s.note}</p>}
      <small>Sent on {new Date(s.sentAt).toLocaleString()}</small>

      {s.response === 'approved' && (
        <p className="quote-reply"><strong>You approved this sample</strong> on {new Date(s.respondedAt).toLocaleString()}.</p>
      )}
      {s.response === 'changes_requested' && (
        <p className="quote-reply"><strong>You asked for sample changes</strong> on {new Date(s.respondedAt).toLocaleString()}: {s.responseNote}<br />We will send you a new sample.</p>
      )}
      {!s.response && closed && <p className="note">This request is closed.</p>}
      {!s.response && !closed && isLatest && (
        <div className="quote-reply">
          {!asking && (
            <div className="rfq-actions">
              <button type="button" className="btn gold" disabled={busy} onClick={approve}>Approve sample</button>
              <button type="button" className="btn ghost" disabled={busy} onClick={() => setAsking(true)}>Ask for changes</button>
            </div>
          )}
          {asking && (
            <>
              <label>What would you like changed in the sample? (fabric, colour, size, logo...)
                <textarea rows="3" value={text} onChange={e => setText(e.target.value)} maxLength={2000} />
              </label>
              <div className="rfq-actions">
                <button type="button" className="btn gold" disabled={busy} onClick={askChanges}>{busy ? 'Sending...' : 'Send request'}</button>
                <button type="button" className="btn ghost" disabled={busy} onClick={() => { setAsking(false); onError(''); }}>Cancel</button>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}

const EARLY = ['Received', 'Under review', 'Details needed', 'Quote ready'];
function EarlyProgress({ label }) {
  const at = EARLY.indexOf(label);
  if (at < 0) return null;
  return (
    <ol className="rfq-progress" aria-label="Request progress">
      {EARLY.map((s, i) => <li key={s} className={i < at ? 'done' : i === at ? 'current' : ''}>{s}</li>)}
    </ol>
  );
}

function DetailsBox({ r, msgs, onDone, onError }) {
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const mine = msgs.filter(m => m.enquiryId === r.id);
  if (!mine.length) return null;
  const pending = detailsPending(mine) && ['New', 'In review'].includes(r.status);
  const send = async () => {
    if (!text.trim()) return onError('Please write your reply.');
    setBusy(true);
    try { await sendDetails(r.id, text.trim()); onError(''); setText(''); await onDone(); }
    catch (e) { onError(e?.message || 'Could not send your details. Please try again.'); }
    setBusy(false);
  };
  const last = [...mine].reverse().find(m => m.sender === 'sales');
  return (
    <div className="my-quote details-box">
      <h3>{pending ? 'We need a few details' : 'Messages with our team'}</h3>
      {pending && last && <p className="details-q"><strong>Our question:</strong> {last.body}</p>}
      {pending && (
        <>
          <textarea rows="3" maxLength={2000} value={text} onChange={e => setText(e.target.value)} aria-label="Your reply" placeholder="Type your answer here" />
          <button type="button" className="btn gold" disabled={busy} onClick={send}>{busy ? 'Sending...' : 'Send details'}</button>
        </>
      )}
      <details><summary>Conversation ({mine.length})</summary>
        {mine.map(m => <p key={m.id}><strong>{m.sender === 'sales' ? 'KSMG' : 'You'}</strong> <small>{new Date(m.createdAt).toLocaleString()}</small><br />{m.body}</p>)}
      </details>
    </div>
  );
}

// Everything that has happened on a request, newest first.
function updatesFor(r, msgs, dispatches) {
  const u = [{ at: r.createdAt, text: 'Request received' }];
  msgs.filter(m => m.enquiryId === r.id).forEach(m => u.push({ at: m.createdAt, text: m.sender === 'sales' ? `We asked: ${m.body}` : `You replied: ${m.body}` }));
  r.quotes.forEach(q => u.push({ at: q.sentAt, text: `Quote v${q.version} sent` }));
  (r.samples || []).forEach(x => u.push({ at: x.sentAt, text: 'Sample sent' }));
  dispatches.filter(d => d.enquiryId === r.id).forEach(d => u.push({ at: d.sentAt, text: `Dispatched with ${d.courier}` }));
  return u.sort((a, b) => b.at - a.at);
}

const STEPS = ['Quoted', 'Accepted', 'PO received', 'In production', 'Quality check', 'Dispatched', 'Delivered'];
const STAGE = { Quoted: 0, Accepted: 1, 'Sample sent': 1, 'Sample changes': 1, 'Sample approved': 1, 'PO received': 2, 'In production': 3, 'Quality check': 4, Dispatched: 5, Delivered: 6 };

function Progress({ status }) {
  const at = STAGE[status];
  if (at === undefined) return null;
  return (
    <ol className="rfq-progress" aria-label="Order progress">
      {STEPS.map((s, i) => <li key={s} className={i < at ? 'done' : i === at ? 'current' : ''}>{s}</li>)}
    </ol>
  );
}

export default function MyRequests() {
  usePageMeta('Buyer Portal');
  const { user, loading } = useAuth();
  const [list, setList] = useState(null);
  const [err, setErr] = useState('');
  const [dispatches, setDispatches] = useState([]);
  const [msgs, setMsgs] = useState([]);
  const [pos, setPos] = useState([]);
  const [terms, setTerms] = useState({});
  const [delivery, setDelivery] = useState({});
  const [accPdfs, setAccPdfs] = useState({});
  const [invInfo, setInvInfo] = useState([]);
  const [group, setGroup] = useState('');
  const [search, setSearch] = useState('');
  const uid = user?.id;
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const location = useLocation();
  const ref = params.get('ref') || '';
  const view = params.get('view') || '';

  const load = () => {
    myDispatches().then(setDispatches).catch(() => setDispatches([]));
    listMyMessages().then(setMsgs).catch(() => setMsgs([]));
    listMyPos().then(setPos).catch(() => setPos([]));
    listQuoteTerms().then(setTerms).catch(() => setTerms({}));
    listDelivery().then(setDelivery).catch(() => setDelivery({}));
    listAcceptedQuotePdfs().then(setAccPdfs).catch(() => setAccPdfs({}));
    return myRequests().then(setList).catch(() => { setErr('Could not load your requests.'); setList(l => l || []); });
  };
  useEffect(() => { if (uid) load(); }, [uid]);
  
  // Invoices of the request being viewed (drives the one next-action button).
  useEffect(() => {
    const cur = ref && list ? list.find(x => x.rfqId === ref) : null;
    if (!cur) { setInvInfo([]); return; }
    invoicePaymentInfo(cur.id).then(m => setInvInfo(Object.values(m))).catch(() => setInvInfo([]));
  }, [ref, list]);
  const goTo = id => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  const receive = async r => {
    if (!window.confirm('Confirm that you received this order?')) return;
    setErr('');
    try { await confirmDelivery(r.id); await load(); }
    catch (e) { setErr(e?.message || 'Could not confirm delivery.'); }
  };
  // Opening a link with ?ref=RFQ-... jumps to that exact request.
  useEffect(() => {
    if (!ref || !list) return;
    const el = document.getElementById(`req-${ref}`);
    if (el) { el.scrollIntoView({ behavior: 'smooth', block: 'start' }); el.focus({ preventScroll: true }); }
  }, [ref, list]);
  if (loading) return <section className="wrap narrow"><p>Loading...</p></section>;
  if (!user) {
    return (
      <section className="wrap narrow">
        <h1>Please log in</h1>
        <p>Log in to the Buyer Portal to see your saved designs, samples, quotes and orders.</p>
        <Link to="/login" state={{ from: location.pathname + location.search }} className="btn gold">Sign in</Link>
      </section>
    );
  }
  if (!list) return <section className="wrap narrow"><p>Loading...</p></section>;

  return (
    <section className="wrap narrow">
      <h1>Buyer Portal</h1>
      <p className="note">Your saved designs, samples, quotes and orders.</p>
      <div className="row portal-links">
        <Link to="/quote" className="btn gold">New quote request</Link>
        <Link to="/design-studio" className="btn ghost">Saved designs</Link>
        <Link to="/catalogue/shortlist" className="btn ghost">Catalogue shortlist</Link>
        <Link to="/resources" className="btn ghost">Resources</Link>
      </div>
      {err && <p className="err" role="alert">{err}</p>}
      {list.length === 0 && !err && (
        <>
          <p>You have no quote requests yet. Requests you send while logged in will appear here.</p>
          <p className="row"><Link to="/quote" className="btn gold">Request a quote</Link><Link to="/catalogue" className="btn ghost">Browse catalogue</Link></p>
        </>
      )}
      {ref && !list.some(r => r.rfqId === ref) && (
        <p className="note guest-note" role="status">We could not find request {ref} in this account. Please sign in with the email you used for the request.</p>
      )}
      {!ref && list.length > 0 && (() => {
        const q = search.trim().toLowerCase();
        const base = view === 'approvals' ? list.filter(needsAction) : list;
        const poText = r => pos.filter(p => p.enquiryId === r.id).map(p => `${p.poNumber || ''} ${p.fileName}`).join(' ');
        const rows = base.filter(r => (!group || requestGroup(r) === group)
          && (!q || `${requestTitle(r)} ${r.rfqId} ${r.message || ''} ${poText(r)}`.toLowerCase().includes(q)));
        return (
          <>
            {view === 'approvals' && <p className="note">Showing requests that need your action. <Link to="/my-requests">Show all requests</Link></p>}
            <div className="row req-filters">
              <input type="search" aria-label="Search requests" placeholder="Search by RFQ, PO number or title" value={search} onChange={e => setSearch(e.target.value)} />
            </div>
            <div className="chips-pick" role="group" aria-label="Show">
              {[['', 'All'], ['action', 'Action needed'], ['progress', 'In progress'], ['completed', 'Completed']].map(([k, l]) => (
                <button key={k} type="button" className={group === k ? 'on' : ''} aria-pressed={group === k} onClick={() => setGroup(k)}>{l}{k ? ` (${base.filter(r => requestGroup(r) === k).length})` : ''}</button>
              ))}
            </div>
            {rows.length === 0 && <p>{view === 'approvals' && !search && !group ? 'Nothing needs your approval right now.' : 'No requests match.'}</p>}
            <ul className="req-list">
              {rows.map(r => {
                const rm = msgs.filter(m => m.enquiryId === r.id);
                const st = displayStatus(r, rm);
                return (
                  <li key={r.id} className="card req-row">
                    <div>
                      <h2>{requestTitle(r)}</h2>
                      <p className="rfq-id small">{r.rfqId} | Submitted {new Date(r.createdAt).toLocaleDateString('en-IN')}</p>
                      <p><span className={`status status-${st.replace(' ', '-').toLowerCase()}`}>{st}</span> <small>{nextAction(r, rm)}</small></p>
                    </div>
                    <div className="req-actions">
                      <Link className="btn gold" to={`/my-requests?ref=${encodeURIComponent(r.rfqId)}`}>View request</Link>
                      <Link className="btn ghost" to={`/quote?reorder=${encodeURIComponent(r.rfqId)}`}>Duplicate request</Link>
                    </div>
                  </li>
                );
              })}
            </ul>
          </>
        );
      })()}
      {ref && <p><Link to="/my-requests">‹ All my requests</Link></p>}
      {(ref ? list.filter(r => r.rfqId === ref) : []).map(r => {
        const locked = r.quotes.some(q => q.response === 'accepted');
        const closed = r.status === 'Closed';
        const samples = r.samples || [];
        const sampleApproved = samples.some(s => s.response === 'approved');
        const waitingSample = samples.length > 0 && !sampleApproved;
        const rm = msgs.filter(m => m.enquiryId === r.id);
        const st = displayStatus(r, rm);
        const latestQuote = r.quotes[0];
        const shareText = [`Quote request ${r.rfqId}: ${requestTitle(r)}`, r.quantity ? `Quantity: ${r.quantity}` : '', r.location ? `Delivery: ${r.location}` : '',
          latestQuote ? `Latest quotation (v${latestQuote.version}): ${money(latestQuote.unitPrice)} per piece, ${latestQuote.quantity} pieces${latestQuote.validUntil ? `, valid until ${latestQuote.validUntil}` : ''}` : 'Quotation: not sent yet',
          '', 'Please reply with your approval or comments.'].filter(x => x !== '').join('\n');
        return (
          <div key={r.id} id={`req-${r.rfqId}`} tabIndex={-1} className={r.rfqId === ref ? 'card req-focus' : 'card'}>
            <p className="rfq-id small">{r.rfqId}</p>
            <h2>{requestTitle(r)}{r.quantity && ` | Qty ${r.quantity}`}</h2>
            <p><strong>Next:</strong> {nextAction(r, rm)}</p>
            {(() => {
              const act = primaryAction(r, { msgs: rm, pos: pos.filter(p => p.enquiryId === r.id), invoices: invInfo });
              if (!act) return null;
              return act.to ? <Link className="btn gold" to={act.to}>{act.label}</Link> : <button type="button" className="btn gold" onClick={() => goTo(act.target === 'details' ? `details-${r.id}` : act.target)}>{act.label}</button>;
            })()}
            <div className="deliv-dates">
              <p><strong>Requested delivery date:</strong> {r.neededBy || 'Not given'}</p>
              <p><strong>Confirmed delivery date:</strong> {delivery[r.id] ? <>{delivery[r.id].date}{delivery[r.id].note && ` (${delivery[r.id].note})`} <small>updated {new Date(delivery[r.id].updatedAt).toLocaleString()}</small></> : 'Not confirmed yet. Our team will confirm it with your quotation or order.'}</p>
            </div>
            {r.location && <p>Delivery location: {r.location}</p>}
            {r.message && <><h3>Your requirements</h3><p style={{ whiteSpace: 'pre-line' }}>{r.message}</p></>}
            <small>Sent on {new Date(r.createdAt).toLocaleString()}</small>
            <div className="rfq-actions">
              <span className={`status status-${st.replace(' ', '-').toLowerCase()}`}>{st}</span>
              <a className="btn ghost" href={`mailto:?subject=${encodeURIComponent(`Please review: ${r.rfqId}`)}&body=${encodeURIComponent(shareText)}`}>Share with approver</a>
              <Link className="btn ghost" to={`/quote?reorder=${encodeURIComponent(r.rfqId)}`}>Duplicate request</Link>
              {['Accepted', 'Sample approved', 'PO received', 'In production', 'Quality check', 'Dispatched', 'Delivered', 'Closed'].includes(r.status) && (
                <Link className="btn ghost" to={`/quote?reorder=${encodeURIComponent(r.rfqId)}`}>Reorder</Link>
              )}
            </div>
            <EarlyProgress label={st} />
            <Progress status={r.status} />
            <div id={`details-${r.id}`}><DetailsBox r={r} msgs={msgs} onDone={load} onError={setErr} /></div>
            <details className="rfq-events"><summary>Updates ({updatesFor(r, msgs, dispatches).length})</summary>
              <ul>{updatesFor(r, msgs, dispatches).map((u, i) => <li key={i}>{u.text}<br /><small>{new Date(u.at).toLocaleString()}</small></li>)}</ul>
            </details>
            {dispatches.filter(d => d.enquiryId === r.id).map(d => (
              <div key={d.id} className="my-quote">
                <p><strong>Dispatched with {d.courier}</strong>{d.trackingNo && <><br />Tracking number: {d.trackingNo}</>}</p>
                {d.note && <p>{d.note}</p>}
                <small>On {new Date(d.sentAt).toLocaleString()}</small>
              </div>
            ))}

            {r.status === 'Dispatched' && !closed && (
              <div className="rfq-actions" id="delivery">
                <button type="button" className="btn gold" onClick={() => receive(r)}>I received the order</button>
              </div>
            )}

            <h3 id="quotes">Quotes</h3>
            {r.quotes.length > 1 && (
              <div className="cmp-scroll">
                <table className="size-table quote-cmp" aria-label="Compare quote versions">
                  <caption>Compare quote versions</caption>
                  <thead><tr><th>Version</th><th>Unit price</th><th>Quantity quoted</th><th>Total incl. GST</th><th>Valid until</th><th>Status</th></tr></thead>
                  <tbody>{r.quotes.map((q, i) => {
                    const total = q.unitPrice * q.quantity * (1 + q.gst / 100);
                    return (
                      <tr key={q.id} className={i === 0 ? 'latest' : ''}>
                        <td>v{q.version}{i === 0 && ' (latest)'}</td><td>{money(q.unitPrice)}</td><td>{q.quantity}</td><td>{money(total)}</td>
                        <td>{q.validUntil || '-'}</td><td>{q.response === 'accepted' ? 'Accepted' : q.response === 'changes_requested' ? 'Changes asked' : i === 0 ? 'Open' : 'Replaced'}</td>
                      </tr>
                    );
                  })}</tbody>
                </table>
              </div>
            )}
            {r.quotes.length === 0 && (
              <p className="note">
                {closed ? 'This request is closed.' : 'No quote has been sent to you yet. Our sales team is reviewing your request.'}
              </p>
            )}
            {r.quotes.map((q, i) => (
              <QuoteBox key={q.id} q={{ ...q, enquiryId: r.id, terms: terms[q.id] || '' }} latestVersion={r.quotes[0].version} acceptedPdf={accPdfs[q.id]} enquiry={{ id: r.id, rfqId: r.rfqId, name: user.user_metadata?.full_name || user.user_metadata?.name || user.email, organisation: user.user_metadata?.organisation || '', email: user.email, phone: user.user_metadata?.phone || '', message: r.message, productName: r.productName, location: r.location }} isLatest={i === 0} locked={locked} closed={closed} onDone={load} onError={setErr} />
            ))}
            {samples.length > 0 && <h3 id="sample">Sample</h3>}
            {samples.map((s, i) => (
              <SampleBox key={s.id} s={s} isLatest={i === 0} closed={closed} onDone={load} onError={setErr} />
            ))}
            {locked && !closed && waitingSample && (
              <p className="note">Please approve the sample before uploading a purchase order.</p>
            )}
            {locked && !closed && !waitingSample && (
              <PoUpload
                enquiryId={r.id}
                enquiry={{ rfqId: r.rfqId, email: user.email, productName: r.productName, location: r.location, neededBy: r.neededBy }}
                quote={r.quotes.find(q => q.response === 'accepted')}
              />
            )}
                        <InvoiceDownloads enquiryId={r.id} rfqId={r.rfqId} customer={user.email} />
            {r.status === 'Delivered' && <FeedbackBox enquiryId={r.id} />}
          </div>
        );
      })}
    </section>
  );
}