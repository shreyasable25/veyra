import { useMemo, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, CircleCheck, Copy, Info } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import { VENDOR_CATEGORIES } from '../data/vendors';
import { getItem } from '../services/catalog';
import { useApp } from '../context/AppContext';
import { cx } from '../utils/helpers';
import { formatArea, getUnit, toSqft, fromSqft } from '../utils/units';

const AREAS = ['Entire home', 'Living room', 'Bedroom', 'Kitchen', 'Bathroom', 'Dining', 'Balcony', 'Home office', 'Pooja room', 'Foyer', 'Exterior'];
const WORK_BY_SERVICE = {
  default: ['Design consultation', 'Full execution', 'Supply only', 'Repair / refresh', 'Site visit & estimate'],
  'Interior designers': ['Full-home design', '3D visualisation', 'Space planning', 'Turnkey execution', 'Styling & decor'],
  'Modular kitchen manufacturers': ['New modular kitchen', 'Shutter replacement', 'Countertop change', 'Storage upgrade', 'Appliance integration'],
  'Wardrobe manufacturers': ['Sliding wardrobe', 'Hinged wardrobe', 'Walk-in closet', 'Loft storage', 'Internal accessories'],
  'Flooring contractors': ['New flooring', 'Wooden / SPC floor', 'Tile laying', 'Floor polishing', 'Floor repair'],
  'Painting contractors': ['Interior repaint', 'Texture / accent wall', 'Waterproofing', 'Wood polish', 'Exterior paint'],
  'False ceiling contractors': ['Gypsum ceiling', 'POP ceiling', 'Cove lighting', 'Wooden ceiling', 'Repair'],
  'Bathroom renovation specialists': ['Full remodel', 'Waterproofing', 'Shower partition', 'Vanity & fittings', 'Retiling'],
};
const BUDGETS = ['Under ₹50K', '₹50K – ₹1L', '₹1L – ₹3L', '₹3L – ₹7L', '₹7L – ₹15L', '₹15L – ₹30L', '₹30L+'];
const TIMELINES = ['As soon as possible', 'Within 1 month', '1–3 months', '3–6 months', 'Just exploring'];
const STEPS = ['Service', 'Room / area', 'Work required', 'Dimensions', 'Budget', 'Timeline', 'Contact details', 'Review'];

/** Remount the flow when arriving with different prefill params */
export default function QuoteRequest() {
  const { search } = useLocation();
  return <QuoteFlow key={search} />;
}

function QuoteFlow() {
  const [params] = useSearchParams();
  const { addQuote, toast, user } = useApp();
  const vendor = params.get('vendor') ? getItem('vendor', params.get('vendor')) : null;
  const initialService = params.get('service') || vendor?.category || '';
  const [step, setStep] = useState(initialService ? 1 : 0);
  const [data, setData] = useState({
    service: initialService,
    area: params.get('area') || '',
    work: params.get('work') ? [params.get('work')] : [],
    length: '',
    width: '',
    sqft: '',
    budget: '',
    timeline: '',
    name: '',
    phone: '',
    email: '',
    city: vendor?.city || '',
    contactPref: 'Phone call',
    notes: '',
    consent: false,
  });
  const [errors, setErrors] = useState({});
  const [done, setDone] = useState(null);

  const set = (k, v) => setData((d) => ({ ...d, [k]: v }));
  const workOptions = useMemo(() => {
    const base = WORK_BY_SERVICE[data.service] || WORK_BY_SERVICE.default;
    return [...new Set([...data.work, ...base])];
  }, [data.service, data.work]);
  const area = data.length && data.width ? Math.round(Number(data.length) * Number(data.width)) : Math.round(toSqft(Number(data.sqft) || 0));

  const validate = (s = step) => {
    const e = {};
    if (s === 0 && !data.service) e.service = 'Please choose a service';
    if (s === 1 && !data.area) e.area = 'Please choose a room or area';
    if (s === 2 && data.work.length === 0) e.work = 'Select at least one type of work';
    if (s === 3) {
      if (!area) e.dim = 'Enter length & width, or total area';
      else if (area < 10 || area > 20000) e.dim = `Area should be between ${formatArea(10)} and ${formatArea(20000)}`;
    }
    if (s === 4 && !data.budget) e.budget = 'Please choose a budget range';
    if (s === 5 && !data.timeline) e.timeline = 'Please choose a timeline';
    if (s === 6) {
      if (data.name.trim().length < 2) e.name = 'Please enter your full name';
      if (!/^[6-9]\d{9}$/.test(data.phone.replace(/\D/g, '').slice(-10)) || data.phone.replace(/\D/g, '').length < 10) e.phone = 'Enter a valid 10-digit Indian mobile number';
      if (data.email && !/^\S+@\S+\.\S+$/.test(data.email)) e.email = 'Enter a valid email address';
      if (!data.city.trim()) e.city = 'City is required';
      if (!data.consent) e.consent = 'Please agree so we can contact you';
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const next = () => validate() && setStep((s) => Math.min(s + 1, STEPS.length - 1));
  const back = () => setStep((s) => Math.max(s - 1, 0));
  const goTo = (i) => {
    if (i < step) setStep(i);
    else {
      for (let s = step; s < i; s++) if (!validate(s)) return setStep(s);
      setStep(i);
    }
    return undefined;
  };

  const [sending, setSending] = useState(false);
  const submit = async () => {
    for (let s = 0; s < 7; s++) {
      if (!validate(s)) {
        setStep(s);
        toast('Please complete the highlighted step', { tone: 'error' });
        return;
      }
    }
    const ref = `VY-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 89999)}`;
    const record = { ref, service: data.service, area: data.area, work: data.work.join(', '), budget: data.budget, timeline: data.timeline, vendor: vendor?.title, createdAt: new Date().toISOString(), status: 'New', contactName: data.name, contactEmail: data.email, contactPhone: data.phone, city: data.city };
    setSending(true);
    try {
      await addQuote(record);
      setDone({ ...record, ...data, sqftTotal: area });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      toast(err.message, { tone: 'error' });
    } finally {
      setSending(false);
    }
  };

  if (done) {
    return (
      <div className="container quote-success">
        <div className="quote-success__icon">
          <CircleCheck />
        </div>
        <span className="eyebrow eyebrow--plain">Request received</span>
        <h1 style={{ fontSize: 'clamp(2.4rem,5vw,3.6rem)', marginTop: 12 }}>Thank you, {done.name.split(' ')[0]}.</h1>
        <p className="lead" style={{ margin: '16px auto 0' }}>Your quotation request has been sent to the Veyra team. You can track its status from your profile.</p>
        <div className="ref-box">
          <span className="label">Reference number</span>
          <strong>{done.ref}</strong>
          <button type="button" className="icon-btn" onClick={() => { navigator.clipboard?.writeText(done.ref).catch(() => {}); toast('Reference copied'); }} aria-label="Copy reference">
            <Copy />
          </button>
        </div>
        <dl className="kv" style={{ textAlign: 'left', maxWidth: 640, margin: '32px auto 0' }}>
          {[['Service', done.service], ['Area', done.area], ['Work', done.work.join(', ')], ['Size', formatArea(done.sqftTotal)], ['Budget', done.budget], ['Timeline', done.timeline], ['Vendor', done.vendor || 'Matched by Veyra'], ['Contact', done.contactPref]].map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
        <div className="demo-note" style={{ maxWidth: 640, margin: '28px auto 0', textAlign: 'left' }}>
          <Info /> Vendors aren't contacted automatically yet. The Veyra team reviews each request and updates its status.
        </div>
        <div className="row" style={{ justifyContent: 'center', marginTop: 32 }}>
          <Link to="/profile?tab=quotes" className="btn btn--primary">View my requests</Link>
          <Link to="/vendors" className="btn btn--outline">Browse vendors</Link>
          <button type="button" className="btn btn--ghost" onClick={() => { setDone(null); setStep(0); setData((d) => ({ ...d, service: '', area: '', work: [], length: '', width: '', sqft: '', budget: '', timeline: '', notes: '', consent: false })); }}>New request</button>
        </div>
      </div>
    );
  }

  const Options = ({ field, options, multi }) => (
    <div className="option-grid option-grid--text">
      {options.map((o) => {
        const selected = multi ? data[field].includes(o) : data[field] === o;
        return (
          <button
            key={o}
            type="button"
            className={cx('option option--text', selected && 'is-selected')}
            onClick={() => (multi ? set(field, selected ? data[field].filter((x) => x !== o) : [...data[field], o]) : set(field, o))}
            aria-pressed={selected}
          >
            {selected && (
              <span className="option__tick">
                <Check />
              </span>
            )}
            <strong style={{ fontSize: 14 }}>{o}</strong>
          </button>
        );
      })}
    </div>
  );

  return (
    <>
      <PageHeader eyebrow="Request a quote" title="Tell us about your project" lead="Eight quick steps. We'll package your requirements into a clear brief for the right professionals." crumbs={[{ label: 'Vendors', to: '/vendors' }, { label: 'Request a quote' }]} />
      <section className="section section--tight">
        <div className="container quote-layout">
          <ol className="stepper" aria-label="Progress">
            {STEPS.map((s, i) => (
              <li key={s} className={cx(i === step && 'is-current', i < step && 'is-done')}>
                <button type="button" onClick={() => goTo(i)}>
                  <span className="stepper__num">{i < step ? <Check /> : i + 1}</span>
                  <span>{s}</span>
                </button>
              </li>
            ))}
          </ol>
          <div className="panel quote-panel">
            {vendor && (
              <div className="demo-note" style={{ marginBottom: 20 }}>
                <Info /> Requesting from <strong>&nbsp;{vendor.title}&nbsp;</strong> ({vendor.locality}, {vendor.city}).
              </div>
            )}
            <span className="label">Step {step + 1} of {STEPS.length}</span>
            <div className="bar" style={{ margin: '10px 0 24px' }}>
              <div className="bar__fill" style={{ width: `${((step + 1) / STEPS.length) * 100}%` }} />
            </div>

            {step === 0 && (
              <>
                <h2>Which service do you need?</h2>
                <div style={{ marginTop: 20 }}>
                  <Options field="service" options={VENDOR_CATEGORIES} />
                </div>
                {errors.service && <p className="field-error" style={{ marginTop: 10 }}>{errors.service}</p>}
              </>
            )}
            {step === 1 && (
              <>
                <h2>Which room or area?</h2>
                <div style={{ marginTop: 20 }}>
                  <Options field="area" options={AREAS} />
                </div>
                {errors.area && <p className="field-error" style={{ marginTop: 10 }}>{errors.area}</p>}
              </>
            )}
            {step === 2 && (
              <>
                <h2>What work is required?</h2>
                <p className="muted small" style={{ marginTop: 6 }}>Select all that apply.</p>
                <div style={{ marginTop: 20 }}>
                  <Options field="work" options={workOptions} multi />
                </div>
                {errors.work && <p className="field-error" style={{ marginTop: 10 }}>{errors.work}</p>}
              </>
            )}
            {step === 3 && (
              <>
                <h2>Approximate dimensions</h2>
                <p className="muted small" style={{ marginTop: 6 }}>Enter room length and width in feet, or the total carpet area.</p>
                <div className="form-grid" style={{ marginTop: 20, maxWidth: 520 }}>
                  <div className="field">
                    <label htmlFor="q-l">Length (ft)</label>
                    <input id="q-l" className="input" type="number" min="1" value={data.length} onChange={(e) => set('length', e.target.value)} />
                  </div>
                  <div className="field">
                    <label htmlFor="q-w">Width (ft)</label>
                    <input id="q-w" className="input" type="number" min="1" value={data.width} onChange={(e) => set('width', e.target.value)} />
                  </div>
                  <div className="field span-2">
                    <label htmlFor="q-a">…or total area ({getUnit()})</label>
                    <input id="q-a" className="input" type="number" min="1" value={data.sqft} onChange={(e) => set('sqft', e.target.value)} disabled={Boolean(data.length && data.width)} />
                  </div>
                </div>
                <p style={{ marginTop: 14 }}>
                  <strong>{area ? formatArea(area) : '—'}</strong> <span className="small muted">calculated area</span>
                </p>
                {errors.dim && <p className="field-error">{errors.dim}</p>}
              </>
            )}
            {step === 4 && (
              <>
                <h2>What's your budget range?</h2>
                <div style={{ marginTop: 20 }}>
                  <Options field="budget" options={BUDGETS} />
                </div>
                {errors.budget && <p className="field-error" style={{ marginTop: 10 }}>{errors.budget}</p>}
              </>
            )}
            {step === 5 && (
              <>
                <h2>When would you like to start?</h2>
                <div style={{ marginTop: 20 }}>
                  <Options field="timeline" options={TIMELINES} />
                </div>
                {errors.timeline && <p className="field-error" style={{ marginTop: 10 }}>{errors.timeline}</p>}
              </>
            )}
            {step === 6 && (
              <>
                <h2>Your contact details</h2>
                {user ? (
                  <button type="button" className="small" style={{ color: 'var(--walnut)', fontWeight: 600, marginTop: 6 }} onClick={() => setData((d) => ({ ...d, name: user.name, phone: user.phone || d.phone, email: user.email, city: user.city || d.city }))}>
                    Use my account details
                  </button>
                ) : (
                  <p className="small muted" style={{ marginTop: 6 }}>
                    <Link to="/login?next=/quote" style={{ color: 'var(--walnut)', fontWeight: 600 }}>Sign in</Link> to track this request in your profile.
                  </p>
                )}
                <div className="form-grid" style={{ marginTop: 18 }}>
                  <div className="field">
                    <label htmlFor="q-name">Full name *</label>
                    <input id="q-name" className={cx('input', errors.name && 'has-error')} value={data.name} onChange={(e) => set('name', e.target.value)} autoComplete="name" />
                    {errors.name && <span className="field-error">{errors.name}</span>}
                  </div>
                  <div className="field">
                    <label htmlFor="q-phone">Mobile *</label>
                    <input id="q-phone" className={cx('input', errors.phone && 'has-error')} value={data.phone} onChange={(e) => set('phone', e.target.value)} inputMode="tel" placeholder="98XXXXXXXX" />
                    {errors.phone && <span className="field-error">{errors.phone}</span>}
                  </div>
                  <div className="field">
                    <label htmlFor="q-email">Email</label>
                    <input id="q-email" className={cx('input', errors.email && 'has-error')} type="email" value={data.email} onChange={(e) => set('email', e.target.value)} />
                    {errors.email && <span className="field-error">{errors.email}</span>}
                  </div>
                  <div className="field">
                    <label htmlFor="q-city">City *</label>
                    <input id="q-city" className={cx('input', errors.city && 'has-error')} value={data.city} onChange={(e) => set('city', e.target.value)} />
                    {errors.city && <span className="field-error">{errors.city}</span>}
                  </div>
                  <div className="field span-2">
                    <label>Preferred contact</label>
                    <div className="row">
                      {['Phone call', 'WhatsApp', 'Email'].map((c) => (
                        <button key={c} type="button" className={cx('chip', data.contactPref === c && 'is-active')} onClick={() => set('contactPref', c)}>{c}</button>
                      ))}
                    </div>
                  </div>
                  <div className="field span-2">
                    <label htmlFor="q-notes">Anything else?</label>
                    <textarea id="q-notes" className="textarea" value={data.notes} onChange={(e) => set('notes', e.target.value)} placeholder="Site status, preferred materials, links to saved designs…" />
                  </div>
                  <label className="checkbox span-2">
                    <input type="checkbox" checked={data.consent} onChange={(e) => set('consent', e.target.checked)} />
                    I agree to be contacted by the Veyra team about this request.
                  </label>
                  {errors.consent && <span className="field-error span-2">{errors.consent}</span>}
                </div>
              </>
            )}
            {step === 7 && (
              <>
                <h2>Review your request</h2>
                <dl className="kv" style={{ marginTop: 20 }}>
                  {[['Service', data.service, 0], ['Room / area', data.area, 1], ['Work', data.work.join(', '), 2], ['Size', formatArea(area), 3], ['Budget', data.budget, 4], ['Timeline', data.timeline, 5], ['Name', data.name, 6], ['Mobile', data.phone, 6], ['Email', data.email || '—', 6], ['City', data.city, 6]].map(([k, v, s]) => (
                    <div key={k}>
                      <dt className="row row--between">
                        {k}
                        <button type="button" className="xsmall" style={{ color: 'var(--walnut)' }} onClick={() => setStep(s)}>Edit</button>
                      </dt>
                      <dd>{v}</dd>
                    </div>
                  ))}
                </dl>
              </>
            )}

            <div className="quote-nav">
              <button type="button" className="btn btn--ghost" onClick={back} disabled={step === 0}>
                <ArrowLeft /> Back
              </button>
              {step < STEPS.length - 1 ? (
                <button type="button" className="btn btn--primary" onClick={next}>
                  Continue <ArrowRight />
                </button>
              ) : (
                <button type="button" className="btn btn--walnut" onClick={submit} disabled={sending}>
                  {sending ? 'Sending…' : <>Submit request <Check /></>}
                </button>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
