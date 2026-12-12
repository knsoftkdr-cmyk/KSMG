import { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { myRequests, listMyMessages } from '../services/enquiries.js';
import { useAuth } from '../services/auth.jsx';
import { nextAction, needsAction, displayStatus, requestTitle } from '../services/nextAction.js';
import usePageMeta from '../hooks/usePageMeta.js';

// Customer dashboard: the latest request, its status and the next action. All requests live in My requests.
export default function CustomerDashboard() {
  usePageMeta('Dashboard');
  const { user, role, loading } = useAuth();
  const [list, setList] = useState(null);
  const [err, setErr] = useState('');
  const [msgs, setMsgs] = useState([]);
  useEffect(() => { if (user) listMyMessages().then(setMsgs).catch(() => setMsgs([])); }, [user]);
  useEffect(() => { if (user) myRequests().then(setList).catch(() => { setErr('Could not load your requests.'); setList([]); }); }, [user]);

  if (loading) return <section className="wrap narrow"><p>Loading...</p></section>;
  if (!user) return <section className="wrap narrow"><h1>Please sign in</h1><Link className="btn gold" to="/login" state={{ from: '/dashboard' }}>Sign in</Link></section>;
  if (['sales', 'super_admin'].includes(role)) return <Navigate to="/admin/dashboard" replace />;
  if (!list) return <section className="wrap narrow"><p>Loading...</p></section>;

  const mm = r => msgs.filter(m => m.enquiryId === r.id);
  const latest = [...list].sort((a, b) => b.createdAt - a.createdAt)[0];
  const open = list.filter(r => !['Delivered', 'Closed'].includes(r.status)).length;
  const action = list.filter(needsAction).length;
  return (
    <section className="wrap narrow">
      <h1>Dashboard</h1>
      {err && <p className="err" role="alert">{err}</p>}
      {!latest ? (
        <>
          <p>You have no quote requests yet.</p>
          <p className="row"><Link className="btn gold" to="/quote">Request a quote</Link><Link className="btn ghost" to="/guide">Help me choose</Link></p>
        </>
      ) : (
        <>
          <div className="card dash-latest">
            <p className="rfq-id small">Latest request: {latest.rfqId}</p>
            <h2>{requestTitle(latest)}{latest.quantity && ` | Qty ${latest.quantity}`}</h2>
            <p><span className={`status status-${displayStatus(latest, mm(latest)).replace(' ', '-').toLowerCase()}`}>{displayStatus(latest, mm(latest))}</span></p>
            <p><strong>Next:</strong> {nextAction(latest, mm(latest))}</p>
            <Link className="btn gold" to={`/my-requests?ref=${encodeURIComponent(latest.rfqId)}`}>Open this request</Link>
          </div>
          <ul className="dash-counts">
            <li><strong>{list.length}</strong><span>Total requests</span></li>
            <li><strong>{open}</strong><span>In progress</span></li>
            <li><strong>{action}</strong><span>Need your action</span></li>
          </ul>
          <p className="row">
            <Link className="btn ghost" to="/my-requests">All my requests</Link>
            {action > 0 && <Link className="btn ghost" to="/my-requests?view=approvals">Samples &amp; approvals</Link>}
            <Link className="btn ghost" to="/quote">New quote request</Link>
          </p>
        </>
      )}
    </section>
  );
}
