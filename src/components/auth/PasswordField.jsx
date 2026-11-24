import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { passwordStrength } from '../../services/auth';
import { cx } from '../../utils/helpers';

const LABELS = ['Too weak', 'Weak', 'Fair', 'Good', 'Strong'];

export default function PasswordField({ id, label = 'Password', value, onChange, error, autoComplete = 'current-password', showStrength = false, hint }) {
  const [visible, setVisible] = useState(false);
  const score = passwordStrength(value || '');
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <div className="password-input">
        <input id={id} className={cx('input', error && 'has-error')} type={visible ? 'text' : 'password'} value={value} onChange={(e) => onChange(e.target.value)} autoComplete={autoComplete} aria-invalid={Boolean(error)} />
        <button type="button" className="icon-btn" onClick={() => setVisible((v) => !v)} aria-label={visible ? 'Hide password' : 'Show password'}>
          {visible ? <EyeOff /> : <Eye />}
        </button>
      </div>
      {showStrength && value && (
        <div className="pw-strength" data-score={score}>
          <div>{[0, 1, 2, 3].map((i) => <span key={i} className={i < score ? 'on' : ''} />)}</div>
          <small>{LABELS[score]}</small>
        </div>
      )}
      {error ? <span className="field-error">{error}</span> : hint ? <span className="field-hint">{hint}</span> : null}
    </div>
  );
}
