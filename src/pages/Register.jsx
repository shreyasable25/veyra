import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import AuthShell from '../components/auth/AuthShell';
import PasswordField from '../components/auth/PasswordField';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { isEmail, isIndianMobile, passwordProblems } from '../services/auth';
import { pick } from '../data/images';
import { cx } from '../utils/helpers';

export default function Register() {
  const { register } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const next = params.get('next');
  const [f, setF] = useState({ name: '', email: '', phone: '', city: '', password: '', confirm: '', terms: false });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const set = (k, v) => setF((x) => ({ ...x, [k]: v }));

  const submit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (f.name.trim().length < 2) errs.name = 'Please enter your full name';
    if (!isEmail(f.email)) errs.email = 'Please enter a valid email address';
    if (f.phone && !isIndianMobile(f.phone)) errs.phone = 'Enter a valid 10-digit mobile number';
    const problems = passwordProblems(f.password);
    if (problems.length) errs.password = `Password needs ${problems.join(', ')}`;
    if (f.confirm !== f.password) errs.confirm = 'Passwords do not match';
    if (!f.terms) errs.terms = 'Please accept the terms to continue';
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setBusy(true);
    try {
      const u = await register(f);
      toast(`Welcome to Veyra, ${u.name.split(' ')[0]}! Your account is ready.`);
      navigate(next && next.startsWith('/') ? next : '/explore', { replace: true });
    } catch (err) {
      setErrors({ [err.field || 'form']: err.message });
      setBusy(false);
    }
  };

  return (
    <AuthShell title="Create your account" lead="Free to join. Save ideas, plan projects and budgets, and request quotes." image={pick('bedroom', 0)} quote="Your home. Your vision. Everything in one place.">
      <form className="form-grid" onSubmit={submit} noValidate>
        {errors.form && <div className="alert alert--danger span-2" role="alert">{errors.form}</div>}
        <div className="field span-2">
          <label htmlFor="rg-name">Full name *</label>
          <input id="rg-name" className={cx('input', errors.name && 'has-error')} autoComplete="name" value={f.name} onChange={(e) => set('name', e.target.value)} autoFocus />
          {errors.name && <span className="field-error">{errors.name}</span>}
        </div>
        <div className="field span-2">
          <label htmlFor="rg-email">Email *</label>
          <input id="rg-email" className={cx('input', errors.email && 'has-error')} type="email" autoComplete="email" value={f.email} onChange={(e) => set('email', e.target.value)} />
          {errors.email && <span className="field-error">{errors.email}</span>}
        </div>
        <div className="field">
          <label htmlFor="rg-phone">Mobile (optional)</label>
          <input id="rg-phone" className={cx('input', errors.phone && 'has-error')} inputMode="tel" autoComplete="tel" placeholder="98XXXXXXXX" value={f.phone} onChange={(e) => set('phone', e.target.value)} />
          {errors.phone && <span className="field-error">{errors.phone}</span>}
        </div>
        <div className="field">
          <label htmlFor="rg-city">City (optional)</label>
          <input id="rg-city" className="input" autoComplete="address-level2" value={f.city} onChange={(e) => set('city', e.target.value)} />
        </div>
        <div className="span-2">
          <PasswordField id="rg-password" label="Password *" autoComplete="new-password" value={f.password} onChange={(v) => set('password', v)} error={errors.password} showStrength hint="At least 8 characters with a letter and a number" />
        </div>
        <div className="span-2">
          <PasswordField id="rg-confirm" label="Confirm password *" autoComplete="new-password" value={f.confirm} onChange={(v) => set('confirm', v)} error={errors.confirm} />
        </div>
        <div className="span-2">
          <label className="checkbox">
            <input type="checkbox" checked={f.terms} onChange={(e) => set('terms', e.target.checked)} />
            <span>I agree to the <Link to="/terms" target="_blank" style={{ textDecoration: 'underline' }}>Terms of Use</Link> and <Link to="/privacy" target="_blank" style={{ textDecoration: 'underline' }}>Privacy Policy</Link></span>
          </label>
          {errors.terms && <span className="field-error" style={{ display: 'block', marginTop: 4 }}>{errors.terms}</span>}
        </div>
        <button type="submit" className="btn btn--primary btn--block span-2" disabled={busy}>
          {busy ? 'Creating account…' : <>Create account <ArrowRight /></>}
        </button>
        <p className="small muted span-2" style={{ textAlign: 'center' }}>
          Already have an account? <Link to={`/login${next ? `?next=${encodeURIComponent(next)}` : ''}`} style={{ color: 'var(--walnut)', fontWeight: 600 }}>Sign in</Link>
        </p>
      </form>
    </AuthShell>
  );
}
