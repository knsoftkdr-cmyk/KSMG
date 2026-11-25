import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { myRequests } from '../services/enquiries.js';
import { listDesigns } from '../services/designs.js';
import { useAuth } from '../services/auth.jsx';
import usePageMeta from '../hooks/usePageMeta.js';

const ORDER_STATUSES = ['PO received', 'In production', 'Quality check', 'Dispatched', 'Delivered'];
const fmt = t => new Date(t).toLocaleDateString('en-IN');
const money = n => n.toLocaleString('en-IN', { maximumFractionDigits: 0 });

function Tile({ label, value }) {
  return (
    <div style={{ flex: '1 1 140px', padding: 16, borderRadius: 14, background: '#fff', boxShadow: '0 4px 14px rgba(0,0,0,0.08)' }}>
      <div style={{ fontSize: '1.8rem', fontWeight: 700 }}>{value}</div>
      <div>{label}</div>
    </div>
  );
}

export default function MyDashboard() {
  usePageMeta('My dashboard');
  const { user, loading } = useAuth();
  const [reqs, setReqs] = useState(null);
  const [designs, setDesigns] = useState(null);
  const [err, setErr] = useState('');
  const uid = user?.id;

  useEffect(() => {
    if (!uid) return;
    myRequests().then(setReqs).catch(() => { setErr('Could not load your requests.'); setReqs([]); });
    listDesigns().then(setDesigns).catch(() => { setErr('Could not load your designs.'); setDesigns([]); });
  }, [uid]);

  if (loading) return <section className="wrap narrow"><p>Loading...</p></section>;
  if (!user) {
    return (
      <section className="wrap narrow">
        <h1>Please log in</h1>
        <p>Log in to see your designs, quotations, approvals and orders.</p>
        <Link to="/login" className="btn gold">Log in</Link>
      </section>
    );
  }
  if (!reqs || !designs) return <section className="wrap narrow"><p>Loading...</p></section>;

  const approvals = reqs.filter(r => (r.productName || '').startsWith('Design approval'));
  const normal = reqs.filter(r => !(r.productName || '').startsWith('Design approval'));
  const quotes = normal
    .map(r => ({ r, q: [...r.quotes].sort((a, b) => b.version - a.version)[0] }))
    .filter(x => x.q);
  const waiting = quotes.filter(x => !x.q.response).length;
  const orders = normal.filter(r => ORDER_STATUSES.includes(r.status));

  return (
    <section className="wrap narrow">
      <h1>My dashboard</h1>
      {err && <p className="err" role="alert">{err}</p>}

      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', margin: '16px 0' }}>
        <Tile label="Saved designs" value={designs.length} />
        <Tile label="Quotations" value={quotes.length} />
        <Tile label="Waiting for your reply" value={waiting} />
        <Tile label="Approvals sent" value={approvals.length} />
        <Tile label="Orders" value={orders.length} />
      </div>

      <h2>Saved designs</h2>
      {designs.length === 0 && <p>No saved designs yet. <Link to="/design-studio">Open the Design Studio</Link>.</p>}
      <ul>
        {designs.slice(0, 5).map(d => (
          <li key={d.id}>{d.name || d.garment} ({d.garment}, {d.fabric}) - {fmt(d.createdAt)}</li>
        ))}
      </ul>
      {designs.length > 0 && <Link to="/design-studio" className="btn ghost">Open in Design Studio</Link>}

      <h2>Quotations</h2>
      {quotes.length === 0 && <p>No quotations yet.</p>}
      <ul>
        {quotes.map(({ r, q }) => {
          const total = q.unitPrice * q.quantity * (1 + q.gst / 100);
          const state = q.response === 'accepted' ? 'Accepted' : q.response === 'changes_requested' ? 'Changes requested' : 'Waiting for your reply';
          return <li key={r.id}>{r.productName} - quote v{q.version}, total Rs {money(total)} - {state}</li>;
        })}
      </ul>

      <h2>Design approvals</h2>
      {approvals.length === 0 && <p>No approvals sent yet.</p>}
      <ul>
        {approvals.map(r => <li key={r.id}>{r.productName} - {fmt(r.createdAt)} - {r.status}</li>)}
      </ul>

      <h2>Orders</h2>
      {orders.length === 0 && <p>No orders yet.</p>}
      <ul>
        {orders.map(r => <li key={r.id}>{r.productName} ({r.quantity} pcs) - {r.status}</li>)}
      </ul>

      <p><Link to="/my-requests" className="btn gold">See all requests and reply to quotes</Link></p>
    </section>
  );
}