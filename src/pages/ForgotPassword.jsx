import { useState } from 'react';
import { Link } from 'react-router-dom';
import { MailCheck } from 'lucide-react';
import AuthShell from '../components/auth/AuthShell';
import { requestPasswordReset } from '../services/auth';
import { pick } from '../data/images';
import { cx } from '../utils/helpers';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await requestPasswordReset(email);
      setSent(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell title="Reset your password" lead="Enter your account email and we'll pass a reset request to the Veyra team." image={pick('dining', 0)}>
      {sent ? (
        <div className="stack">
          <div className="alert alert--ok"><MailCheck /> If an account exists for {email}, a reset request has been sent to an administrator. They'll share a temporary password with you.</div>
          <Link to="/login" className="btn btn--primary btn--block">Back to sign in</Link>
        </div>
      ) : (
        <form className="stack" style={{ '--stack': '18px' }} onSubmit={submit} noValidate>
          <div className="field">
            <label htmlFor="fp-email">Email</label>
            <input id="fp-email" className={cx('input', error && 'has-error')} type="email" value={email} onChange={(e) => { setEmail(e.target.value); setError(''); }} autoFocus />
            {error && <span className="field-error">{error}</span>}
          </div>
          <button type="submit" className="btn btn--primary btn--block" disabled={busy}>{busy ? 'Sending…' : 'Request reset'}</button>
          <p className="xsmall soft">Automatic reset emails will arrive once the backend is connected in a later phase.</p>
          <Link to="/login" className="small" style={{ color: 'var(--walnut)', fontWeight: 600 }}>← Back to sign in</Link>
        </form>
      )}
    </AuthShell>
  );
}
