import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, Phone, MapPin, Clock, CircleCheck, Send } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { sendMessage } from '../services/contact';
import { isEmail, isIndianMobile } from '../services/auth';
import { cx } from '../utils/helpers';

const SUBJECTS = ['General question', 'Help with my account', 'Interior design enquiry', 'List my business as a vendor', 'Partnerships', 'Feedback'];
const FAQ = [
  ['Is Veyra free to use?', 'Yes. Browsing, saving ideas, projects and budget plans are free. Professionals quote you directly for their work.'],
  ['Are the prices exact?', 'Prices are indicative ranges for metro cities. Final costs depend on site conditions, brand choices and the professional you hire.'],
  ['How do I list my business?', 'Choose “List my business as a vendor” in the form and tell us about your services. Our team will get back to you.'],
  ['I forgot my password', 'Use “Forgot password” on the sign-in page. An administrator will issue you a temporary password.'],
];

export default function Contact() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [f, setF] = useState({ name: user?.name || '', email: user?.email || '', phone: user?.phone || '', subject: SUBJECTS[0], message: '' });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const set = (k, v) => setF((x) => ({ ...x, [k]: v }));

  const submit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (f.name.trim().length < 2) errs.name = 'Please enter your name';
    if (!isEmail(f.email)) errs.email = 'Please enter a valid email';
    if (f.phone && !isIndianMobile(f.phone)) errs.phone = 'Enter a valid 10-digit mobile number';
    if (f.message.trim().length < 10) errs.message = 'Please write at least a sentence (10+ characters)';
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setBusy(true);
    try {
      await sendMessage({ ...f, userId: user?.id || null });
      setSent(true);
    } catch (err) {
      toast(err.message, { tone: 'error' });
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <PageHeader eyebrow="Contact" title="We'd love to hear from you" lead="Questions about Veyra, your account or listing your business? Send us a message and the team will reply by email." crumbs={[{ label: 'Contact' }]} />
      <section className="section section--tight">
        <div className="container contact-layout">
          <div className="panel">
            {sent ? (
              <div className="contact-sent">
                <div className="quote-success__icon"><CircleCheck /></div>
                <h2>Message sent</h2>
                <p className="muted" style={{ marginTop: 10 }}>Thanks, {f.name.split(' ')[0]}. We'll reply to {f.email}, usually within one working day.</p>
                <div className="row" style={{ justifyContent: 'center', marginTop: 24 }}>
                  <button type="button" className="btn btn--outline" onClick={() => { setSent(false); set('message', ''); }}>Send another</button>
                  <Link to="/explore" className="btn btn--primary">Keep exploring</Link>
                </div>
              </div>
            ) : (
              <form className="form-grid" onSubmit={submit} noValidate>
                <div className="field">
                  <label htmlFor="ct-name">Name *</label>
                  <input id="ct-name" className={cx('input', errors.name && 'has-error')} value={f.name} onChange={(e) => set('name', e.target.value)} autoComplete="name" />
                  {errors.name && <span className="field-error">{errors.name}</span>}
                </div>
                <div className="field">
                  <label htmlFor="ct-email">Email *</label>
                  <input id="ct-email" className={cx('input', errors.email && 'has-error')} type="email" value={f.email} onChange={(e) => set('email', e.target.value)} autoComplete="email" />
                  {errors.email && <span className="field-error">{errors.email}</span>}
                </div>
                <div className="field">
                  <label htmlFor="ct-phone">Mobile (optional)</label>
                  <input id="ct-phone" className={cx('input', errors.phone && 'has-error')} inputMode="tel" value={f.phone} onChange={(e) => set('phone', e.target.value)} />
                  {errors.phone && <span className="field-error">{errors.phone}</span>}
                </div>
                <div className="field">
                  <label htmlFor="ct-subject">Subject</label>
                  <select id="ct-subject" className="select" value={f.subject} onChange={(e) => set('subject', e.target.value)}>
                    {SUBJECTS.map((s) => <option key={s}>{s}</option>)}
                  </select>
                </div>
                <div className="field span-2">
                  <label htmlFor="ct-message">Message *</label>
                  <textarea id="ct-message" className={cx('textarea', errors.message && 'has-error')} rows={6} value={f.message} onChange={(e) => set('message', e.target.value)} />
                  {errors.message && <span className="field-error">{errors.message}</span>}
                </div>
                <button type="submit" className="btn btn--primary span-2" disabled={busy}>{busy ? 'Sending…' : <>Send message <Send /></>}</button>
              </form>
            )}
          </div>
          <aside className="stack">
            <div className="panel contact-lines" style={{ marginTop: 0 }}>
              <span><Mail /> hello@veyra.example</span>
              <span><Phone /> +91 80 0000 0000</span>
              <span><MapPin /> Bengaluru, Karnataka, India</span>
              <span><Clock /> Mon–Sat, 10:00–18:00 IST</span>
            </div>
            <div className="panel">
              <h3 style={{ marginBottom: 12 }}>Common questions</h3>
              {FAQ.map(([q, a]) => (
                <details key={q} className="faq">
                  <summary>{q}</summary>
                  <p className="small muted">{a}</p>
                </details>
              ))}
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
