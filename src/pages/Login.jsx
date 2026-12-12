import { useEffect, useId, useState } from 'react';
import { useNavigate, useLocation, useSearchParams, Link } from 'react-router-dom';
import { useAuth } from '../services/auth.jsx';
import usePageMeta from '../hooks/usePageMeta.js';

const safePath = v => (typeof v === 'string' && /^\/(?!\/)/.test(v) ? v : '');

// Google's four-colour "G" (official button styling: white, grey border, "Sign in with Google").
const GoogleG = () => (
  <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
    <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z" />
    <path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.5 5.8c4.4-4.1 7.1-10.1 7.1-17.5z" />
    <path fill="#FBBC05" d="M10.5 28.7a14.5 14.5 0 0 1 0-9.4l-7.9-6.1a24 24 0 0 0 0 21.6l7.9-6.1z" />
    <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.5-5.8c-2.1 1.4-4.9 2.3-8.4 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z" />
  </svg>
);

function PasswordField({ label, value, onChange, autoComplete, aside }) {
  const id = useId();
  const [show, setShow] = useState(false);
  return (
    <div className="pw-field">
      <div className="pw-head"><label htmlFor={id}>{label}</label>{aside}</div>
      <div className="pw-wrap">
        <input id={id} type={show ? 'text' : 'password'} value={value} onChange={onChange} required autoComplete={autoComplete} />
        <button type="button" className="pw-toggle" aria-pressed={show} aria-label={show ? 'Hide password' : 'Show password'} onClick={() => setShow(!show)}>{show ? 'Hide' : 'Show'}</button>
      </div>
    </div>
  );
}

export default function Login() {
  const { user, role, signIn, signUp, signOut, resetPassword, signInWithGoogle, updatePassword } = useAuth();
  const nav = useNavigate();
  const location = useLocation();
  const [params] = useSearchParams();
  const from = location.state?.from || safePath(params.get('next'));
  const [mode, setMode] = useState(location.state?.signup ? 'signup' : 'login');
  usePageMeta(mode === 'login' ? 'Sign in to KSMG' : mode === 'forgot' ? 'Reset password' : 'Create account');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [err, setErr] = useState('');
  const [credErr, setCredErr] = useState(false);
  const [info, setInfo] = useState('');
  const [busy, setBusy] = useState(false);
  const [newPw, setNewPw] = useState('');
  const [pwMsg, setPwMsg] = useState('');

  useEffect(() => {
    if (user && from) nav(from, { replace: true });
  }, [user, from, nav]);

  const switchMode = m => { setMode(m); setErr(''); setCredErr(false); setInfo(''); };
  const google = async () => {
    setErr(''); setCredErr(false);
    const { error } = await signInWithGoogle(from);
    if (error) setErr('Google sign-in is not available right now. Please use your email and password.');
  };
    const changePw = async e => {
    e.preventDefault();
    setPwMsg('');
    if (newPw.length < 8) return setPwMsg('Password must be at least 8 characters.');
    setBusy(true);
    const { error } = await updatePassword(newPw);
    setBusy(false);
    if (error) return setPwMsg(error.message || 'Could not change the password.');
    setNewPw('');
    setPwMsg('Password changed. Use it next time you log in.');
  };

  const submit = async e => {
    e.preventDefault();
    setErr(''); setCredErr(false); setInfo('');
    const mail = email.trim();
    if (mode === 'forgot') {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(mail)) return setErr('Please enter the email you registered with.');
      setBusy(true);
      const { error } = await resetPassword(mail);
      setBusy(false);
      if (error) return setErr('Could not send the reset email right now. Please try again in a few minutes.');
      return setInfo('If an account exists for this email, we have sent a link to reset your password. Please check your inbox and spam folder.');
    }
    if (mode === 'signup') {
      if (name.trim().length < 2) return setErr('Please enter your name.');
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(mail)) return setErr('Please enter a valid email, like name@example.com.');
      if (password.length < 8) return setErr('Password must be at least 8 characters.');
      if (password !== confirm) return setErr('The two passwords do not match.');
    }
    setBusy(true);
    if (mode === 'login') {
      const { error } = await signIn(mail, password);
      setBusy(false);
      if (error) { setCredErr(true); return setErr('Check your email and password, or reset your password.'); }
      return from ? undefined : nav('/');
    }
    const { data, error } = await signUp(mail, password, name.trim());
    setBusy(false);
    if (error) return setErr(error.message || 'Could not create the account. Please try again.');
    if (data.user && data.user.identities && data.user.identities.length === 0) {
      return setErr('This email may already have an account. Try signing in.');
    }
    if (data.session) return from ? undefined : nav('/');
    setInfo('Account created. Please check your email and click the link to confirm, then sign in.');
    setPassword(''); setConfirm('');
  };

  if (user) {
    return (
      <section className="wrap narrow">
        <h1>You are signed in</h1>
        <p>{user.email} ({role})</p>
        <p className="row"><Link to="/dashboard" className="btn gold">Open dashboard</Link><Link to="/account" className="btn ghost">Account</Link></p>
                <form onSubmit={changePw}>
          <label>New password<input type="password" value={newPw} onChange={e => setNewPw(e.target.value)} required autoComplete="new-password" /></label>
          {pwMsg && <p role="status">{pwMsg}</p>}
          <button className="btn gold" disabled={busy}>Change password</button>
        </form>
        <button className="btn ghost" onClick={signOut}>Sign out</button>
      </section>
    );
  }

  return (
    <section className="wrap narrow">
      <h1>{mode === 'login' ? 'Sign in to KSMG' : mode === 'forgot' ? 'Reset your password' : 'Create an account'}</h1>
      {mode === 'login' && <p className="note">Sign in to the Buyer Portal to see your saved designs, samples, quotes and orders.</p>}
      {mode === 'forgot' && <p className="note">Enter your email and we will send you a link to choose a new password.</p>}
      {mode !== 'forgot' && (
        <>
          <button type="button" className="gsi-btn" onClick={google}><GoogleG /><span>{mode === 'login' ? 'Sign in with Google' : 'Sign up with Google'}</span></button>
          <p className="or-line"><span>or use your email</span></p>
        </>
      )}
      <form onSubmit={submit}>
        {mode === 'signup' && (
          <label>Your name<input value={name} onChange={e => setName(e.target.value)} required autoComplete="name" /></label>
        )}
        <label>Email<input type="email" value={email} onChange={e => setEmail(e.target.value)} required autoComplete="username" /></label>
        {mode !== 'forgot' && (
          <PasswordField label="Password" value={password} onChange={e => setPassword(e.target.value)} autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
            aside={mode === 'login' ? <button type="button" className="linklike" onClick={() => switchMode('forgot')}>Forgot password?</button> : null} />
        )}
        {mode === 'signup' && (
          <PasswordField label="Confirm password" value={confirm} onChange={e => setConfirm(e.target.value)} autoComplete="new-password" />
        )}
        {err && (
          <p className="err" role="alert">{err}{credErr && <> <button type="button" className="linklike" onClick={() => switchMode('forgot')}>Reset your password</button></>}</p>
        )}
        {info && <p role="status">{info}</p>}
        <button className="btn gold" disabled={busy}>
          {busy ? 'Please wait...' : mode === 'login' ? 'Sign in' : mode === 'forgot' ? 'Send reset link' : 'Create account'}
        </button>
      </form>
      {mode === 'forgot' && <p><button type="button" className="linklike" onClick={() => switchMode('login')}>Back to sign in</button></p>}
      <p>
        {mode === 'login'
          ? <>New to KSMG? <button type="button" className="btn ghost" onClick={() => switchMode('signup')}>Create an account</button></>
          : mode === 'forgot' ? null : <>Already have an account? <button type="button" className="btn ghost" onClick={() => switchMode('login')}>Sign in</button></>}
      </p>
    </section>
  );
}
