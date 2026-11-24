import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import AuthShell from '../components/auth/AuthShell';
import PasswordField from '../components/auth/PasswordField';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { isEmail } from '../services/auth';
import { cx } from '../utils/helpers';

export default function Login() {
  const { login } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const next = params.get('next');
  const [form, setForm] = useState({ email: '', password: '', remember: true });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!isEmail(form.email)) errs.email = 'Enter the email you registered with';
    if (!form.password) errs.password = 'Enter your password';
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setBusy(true);
    try {
      const u = await login(form.email, form.password, { remember: form.remember });
      toast(`Welcome back, ${u.name.split(' ')[0]}`);
      navigate(next && next.startsWith('/') ? next : u.role === 'admin' ? '/admin' : '/', { replace: true });
    } catch (err) {
      setErrors({ form: err.message });
      setBusy(false);
    }
  };

  return (
    <AuthShell title="Welcome back" lead="Sign in to your projects, favourites and saved plans.">
      <form className="stack" style={{ '--stack': '18px' }} onSubmit={submit} noValidate>
        {errors.form && <div className="alert alert--danger" role="alert">{errors.form}</div>}
        <div className="field">
          <label htmlFor="li-email">Email</label>
          <input id="li-email" className={cx('input', errors.email && 'has-error')} type="email" autoComplete="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} autoFocus />
          {errors.email && <span className="field-error">{errors.email}</span>}
        </div>
        <PasswordField id="li-password" value={form.password} onChange={(v) => setForm({ ...form, password: v })} error={errors.password} />
        <div className="row row--between">
          <label className="checkbox">
            <input type="checkbox" checked={form.remember} onChange={(e) => setForm({ ...form, remember: e.target.checked })} />
            Keep me signed in
          </label>
          <Link to="/forgot-password" className="small" style={{ color: 'var(--walnut)', fontWeight: 600 }}>Forgot password?</Link>
        </div>
        <button type="submit" className="btn btn--primary btn--block" disabled={busy}>
          {busy ? 'Signing in…' : <>Sign in <ArrowRight /></>}
        </button>
        <p className="small muted" style={{ textAlign: 'center' }}>
          New to Veyra? <Link to={`/register${next ? `?next=${encodeURIComponent(next)}` : ''}`} style={{ color: 'var(--walnut)', fontWeight: 600 }}>Create an account</Link>
        </p>
      </form>
    </AuthShell>
  );
}
