import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../services/auth.jsx';
import usePageMeta from '../hooks/usePageMeta.js';

// Opened from the link in the password-reset email. Supabase signs the person in for this step.
export default function ResetPassword() {
  usePageMeta('Choose a new password');
  const { user, loading, updatePassword } = useAuth();
  const [pw, setPw] = useState('');
  const [again, setAgain] = useState('');
  const [err, setErr] = useState('');
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);
  const [waited, setWaited] = useState(false);
  useEffect(() => { const t = setTimeout(() => setWaited(true), 2500); return () => clearTimeout(t); }, []);

  const submit = async e => {
    e.preventDefault();
    if (pw.length < 8) return setErr('Password must be at least 8 characters.');
    if (pw !== again) return setErr('The two passwords do not match.');
    setErr(''); setBusy(true);
    const { error } = await updatePassword(pw);
    setBusy(false);
    if (error) return setErr('Could not change the password. The link may have expired. Please request a new one.');
    setDone(true);
  };

  if (done) {
    return (
      <section className="wrap narrow">
        <h1>Password changed</h1>
        <p>You can now use your new password.</p>
        <Link to="/my-requests" className="btn gold">Open Buyer Portal</Link>
      </section>
    );
  }
  if (loading || (!user && !waited)) return <section className="wrap narrow"><p>Checking your reset link...</p></section>;
  if (!user) {
    return (
      <section className="wrap narrow">
        <h1>Reset link not valid</h1>
        <p>This link has expired or was already used. Please request a new one.</p>
        <Link to="/login" className="btn gold">Back to log in</Link>
      </section>
    );
  }
  return (
    <section className="wrap narrow">
      <h1>Choose a new password</h1>
      <form onSubmit={submit}>
        <label>New password<input type="password" value={pw} onChange={e => setPw(e.target.value)} required autoComplete="new-password" /></label>
        <label>Confirm new password<input type="password" value={again} onChange={e => setAgain(e.target.value)} required autoComplete="new-password" /></label>
        {err && <p className="err" role="alert">{err}</p>}
        <button className="btn gold" disabled={busy}>{busy ? 'Please wait...' : 'Change password'}</button>
      </form>
    </section>
  );
}
