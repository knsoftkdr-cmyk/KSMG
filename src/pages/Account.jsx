import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../services/auth.jsx';
import usePageMeta from '../hooks/usePageMeta.js';

const NAMES = { email: 'Email and password', google: 'Google' };

// Account settings, including connected sign-in methods. Connecting Google happens while signed in,
// so the Google login is attached to the same KSMG account and quote history stays together.
export default function Account() {
  usePageMeta('Account');
  const { user, role, loading, signOut, linkGoogle, listIdentities, unlinkIdentity } = useAuth();
  const [ids, setIds] = useState(null);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const load = () => listIdentities().then(({ data }) => setIds(data?.identities || [])).catch(() => setIds([]));
  useEffect(() => { if (user) load(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [user]);

  if (loading) return <section className="wrap narrow"><p>Loading...</p></section>;
  if (!user) return <section className="wrap narrow"><h1>Please sign in</h1><Link className="btn gold" to="/login" state={{ from: '/account' }}>Sign in</Link></section>;

  const has = p => (ids || []).some(i => i.provider === p);
  const connect = async () => {
    setErr(''); setMsg('');
    if (!window.confirm('Connect your Google account to this KSMG account? You will sign in to Google to confirm it is yours. Your quotes and orders stay on this same account.')) return;
    const { error } = await linkGoogle();
    if (error) setErr('Could not connect Google. Connecting accounts may not be switched on yet. Please contact us.');
  };
  const disconnect = async identity => {
    setErr(''); setMsg('');
    if ((ids || []).length < 2) return setErr('You need at least one other way to sign in before you disconnect this one.');
    if (!window.confirm(`Disconnect ${NAMES[identity.provider] || identity.provider}? You can connect it again later.`)) return;
    const { error } = await unlinkIdentity(identity);
    if (error) return setErr('Could not disconnect it. Please try again.');
    setMsg('Disconnected.'); load();
  };
  const name = user.user_metadata?.full_name || user.user_metadata?.name || '';

  return (
    <section className="wrap narrow">
      <h1>Account</h1>
      <div className="card">
        {name && <p><strong>{name}</strong></p>}
        <p>{user.email}{role && role !== 'customer' ? ` (${role})` : ''}</p>
        <p className="row"><Link className="btn ghost" to="/reset-password">Change password</Link><button type="button" className="btn ghost" onClick={signOut}>Sign out</button></p>
      </div>
      <h2>Connected accounts</h2>
      <p className="note">Ways you can sign in to this KSMG account. Your quote history stays with this one profile.</p>
      {ids === null && <p>Loading...</p>}
      {ids && (
        <ul className="acct-ids">
          {ids.map(i => (
            <li key={i.identity_id || i.id}><span><strong>{NAMES[i.provider] || i.provider}</strong>{i.identity_data?.email ? ` (${i.identity_data.email})` : ''}</span>
              {ids.length > 1 && <button type="button" className="btn ghost" onClick={() => disconnect(i)}>Disconnect</button>}</li>
          ))}
          {!has('google') && <li><span><strong>Google</strong> is not connected</span><button type="button" className="gsi-btn gsi-small" onClick={connect}>Connect Google</button></li>}
        </ul>
      )}
      {msg && <p role="status">{msg}</p>}
      {err && <p className="err" role="alert">{err}</p>}
    </section>
  );
}
