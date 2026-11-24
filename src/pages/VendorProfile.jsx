import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, MapPin, BadgeCheck, Phone, Mail, Briefcase, Calendar, Check, Quote, Info } from 'lucide-react';
import Breadcrumbs from '../components/common/Breadcrumbs';
import Img from '../components/common/Img';
import Rating from '../components/common/Rating';
import SaveButton from '../components/common/SaveButton';
import Tabs from '../components/common/Tabs';
import BeforeAfter from '../components/common/BeforeAfter';
import VendorCard from '../components/common/VendorCard';
import EmptyState from '../components/common/EmptyState';
import { getItem, getItems } from '../services/catalog';
import useDocumentTitle from '../utils/useDocumentTitle';
import { useApp } from '../context/AppContext';
import { formatCompactINR } from '../utils/formatCurrency';
import { itemKey } from '../utils/helpers';

export default function VendorProfile() {
  const { id } = useParams();
  const navigate = useNavigate();
  const vendor = getItem('vendor', id);
  const { addRecent, toast, addQuote, openProjectPicker } = useApp();
  const [tab, setTab] = useState('overview');
  const [form, setForm] = useState({ name: '', phone: '', work: '', budget: '' });
  const [errors, setErrors] = useState({});
  const [lightbox, setLightbox] = useState(null);
  useDocumentTitle(vendor?.title || 'Not found');
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (vendor) addRecent(itemKey(vendor));
    setTab('overview');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  if (!vendor) {
    return (
      <div className="container" style={{ paddingTop: 'calc(var(--nav-h) + 60px)', paddingBottom: 80 }}>
        <EmptyState title="Vendor not found" action={<Link to="/vendors" className="btn btn--primary">All vendors</Link>} />
      </div>
    );
  }

  const submit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (form.name.trim().length < 2) errs.name = 'Enter your name';
    if (!/^[6-9]\d{9}$/.test(form.phone.replace(/\D/g, '').slice(-10))) errs.phone = 'Enter a valid 10-digit mobile';
    if (!form.work) errs.work = 'Choose a service';
    setErrors(errs);
    if (Object.keys(errs).length) return;
    const ref = `VY-${Math.floor(100000 + Math.random() * 900000)}`;
    setSending(true);
    try {
      await addQuote({ ref, service: form.work, vendor: vendor.title, contactName: form.name, contactPhone: form.phone, city: vendor.city, createdAt: new Date().toISOString(), status: 'New', budget: form.budget || 'Not specified' });
      toast(`Request ${ref} sent. Track it in your profile.`);
      setForm({ name: '', phone: '', work: '', budget: '' });
    } catch (err) {
      toast(err.message, { tone: 'error' });
    } finally {
      setSending(false);
    }
  };

  const similar = getItems('vendor').filter((v) => v.id !== vendor.id && (v.category === vendor.category || v.city === vendor.city)).slice(0, 3);
  const price = vendor.priceMin ? `${formatCompactINR(vendor.priceMin)} – ${formatCompactINR(vendor.priceMax)}` : vendor.startingNote;

  return (
    <div>
      <div className="vendor-hero">
        <Img src={vendor.image} alt={vendor.title} eager />
        <div className="vendor-hero__shade" />
      </div>
      <div className="container vendor-head">
        <button type="button" className="back-link" onClick={() => navigate(-1)} style={{ color: 'var(--off-white)' }}>
          <ArrowLeft /> Back
        </button>
        <div className="vendor-head__card">
          <span className="vendor-logo vendor-logo--lg">{vendor.logo}</span>
          <div style={{ flex: 1, minWidth: 0 }}>
            <Breadcrumbs items={[{ label: 'Vendors', to: '/vendors' }, { label: vendor.category, to: `/vendors?category=${encodeURIComponent(vendor.category)}` }, { label: vendor.title }]} />
            <h1 style={{ fontSize: 'clamp(2rem,4vw,3rem)', marginTop: 10 }}>{vendor.title}</h1>
            <div className="row small muted" style={{ marginTop: 8, gap: 16 }}>
              <span>{vendor.category}</span>
              <span className="row" style={{ gap: 4 }}><MapPin size={14} /> {vendor.locality}, {vendor.city}</span>
              <Rating value={vendor.rating} count={vendor.reviews} />
              {vendor.verified && <span className="badge"><BadgeCheck /> Verified · demo indicator</span>}
            </div>
          </div>
          <div className="row">
            <SaveButton item={vendor} withLabel />
            <button type="button" className="btn btn--outline" onClick={() => openProjectPicker(vendor)}>Add to project</button>
          </div>
        </div>
      </div>

      <div className="container vendor-body">
        <div>
          <Tabs
            tabs={[
              { value: 'overview', label: 'Overview' },
              { value: 'portfolio', label: 'Portfolio' },
              { value: 'projects', label: 'Completed projects' },
              { value: 'reviews', label: `Testimonials (${vendor.testimonials.length})` },
            ]}
            value={tab}
            onChange={setTab}
          />
          <div style={{ paddingTop: 28 }}>
            {tab === 'overview' && (
              <div className="stack" style={{ '--stack': '28px' }}>
                <p className="lead" style={{ maxWidth: 'none' }}>{vendor.description}</p>
                <p className="muted">{vendor.about}</p>
                <div className="vendor-stats">
                  <div className="stat"><div className="stat__num">{vendor.experience}</div><div className="stat__label">Years experience</div></div>
                  <div className="stat"><div className="stat__num">{vendor.projects}+</div><div className="stat__label">Projects (sample)</div></div>
                  <div className="stat"><div className="stat__num">{vendor.rating}</div><div className="stat__label">Demo rating</div></div>
                </div>
                <div>
                  <h4 style={{ marginBottom: 12 }}>Services offered</h4>
                  <ul className="check-list check-list--2">
                    {vendor.services.map((s) => (
                      <li key={s}><Check /> {s}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h4 style={{ marginBottom: 12 }}>Service locations</h4>
                  <div className="tag-list">
                    {vendor.serviceAreas.map((a) => (
                      <span key={a} className="tag"><MapPin size={12} style={{ display: 'inline', verticalAlign: '-2px' }} /> {a}</span>
                    ))}
                  </div>
                </div>
                <div>
                  <h4 style={{ marginBottom: 12 }}>Before & after</h4>
                  <BeforeAfter before={vendor.gallery[1]} after={vendor.gallery[0]} alt={`${vendor.title} transformation`} />
                  <p className="xsmall soft" style={{ marginTop: 8 }}>Illustrative imagery for this demo profile.</p>
                </div>
              </div>
            )}
            {tab === 'portfolio' && (
              <div className="portfolio-grid">
                {vendor.gallery.map((g, i) => (
                  <button key={g + i} type="button" onClick={() => setLightbox(g)} aria-label={`Open portfolio image ${i + 1}`}>
                    <Img src={g} alt={`${vendor.title} portfolio ${i + 1}`} ratio={i % 3 === 0 ? '3x4' : '4x3'} />
                  </button>
                ))}
              </div>
            )}
            {tab === 'projects' && (
              <div className="grid grid-3">
                {vendor.completed.map((p) => (
                  <div key={p.title} className="card">
                    <Img src={p.image} alt={p.title} ratio="4x3" />
                    <div className="card__body">
                      <span className="card__kicker">{p.year}</span>
                      <h3 className="card__title">{p.title}</h3>
                      <span className="xsmall soft">Sample project</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
            {tab === 'reviews' && (
              <div className="stack">
                <div className="demo-note"><Info /> These testimonials are sample text written for the prototype — not genuine customer reviews.</div>
                {vendor.testimonials.map((t) => (
                  <blockquote key={t.author} className="testimonial">
                    <Quote />
                    <p>{t.text}</p>
                    <footer>
                      <strong>{t.author}</strong>
                      <Rating value={t.rating} />
                    </footer>
                  </blockquote>
                ))}
              </div>
            )}
          </div>
        </div>

        <aside className="vendor-aside">
          <div className="panel">
            <span className="label">Estimated price range</span>
            <div className="serif" style={{ fontSize: '2rem', marginTop: 4 }}>{price}</div>
            <div className={`avail avail--${vendor.availability.startsWith('Available') ? 'ok' : 'busy'}`} style={{ marginTop: 8 }}>{vendor.availability} · demo</div>
            <hr className="divider" style={{ margin: '18px 0' }} />
            <span className="label">Contact (sample)</span>
            <div className="contact-lines">
              <button type="button" onClick={() => toast('Demo only — no call is placed')}><Phone /> {vendor.phone}</button>
              <button type="button" onClick={() => toast('Demo only — no email is sent')}><Mail /> {vendor.email}</button>
              <span><Briefcase /> {vendor.segment.join(' & ')}</span>
              <span><Calendar /> {vendor.tier} tier</span>
            </div>
          </div>
          <form className="panel" style={{ marginTop: 16 }} onSubmit={submit} noValidate>
            <h3 style={{ marginBottom: 4 }}>Request a quotation</h3>
            <p className="xsmall soft" style={{ marginBottom: 16 }}>Sent to the Veyra team for follow-up.</p>
            <div className="stack" style={{ '--stack': '12px' }}>
              <div className="field">
                <label htmlFor="vq-name">Name</label>
                <input id="vq-name" className={`input ${errors.name ? 'has-error' : ''}`} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                {errors.name && <span className="field-error">{errors.name}</span>}
              </div>
              <div className="field">
                <label htmlFor="vq-phone">Mobile</label>
                <input id="vq-phone" className={`input ${errors.phone ? 'has-error' : ''}`} inputMode="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                {errors.phone && <span className="field-error">{errors.phone}</span>}
              </div>
              <div className="field">
                <label htmlFor="vq-work">Service</label>
                <select id="vq-work" className={`select ${errors.work ? 'has-error' : ''}`} value={form.work} onChange={(e) => setForm({ ...form, work: e.target.value })}>
                  <option value="">Select…</option>
                  {vendor.services.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
                {errors.work && <span className="field-error">{errors.work}</span>}
              </div>
              <div className="field">
                <label htmlFor="vq-budget">Budget (optional)</label>
                <select id="vq-budget" className="select" value={form.budget} onChange={(e) => setForm({ ...form, budget: e.target.value })}>
                  <option value="">Select…</option>
                  {['Under ₹1L', '₹1L – ₹3L', '₹3L – ₹7L', '₹7L – ₹15L', '₹15L+'].map((b) => (
                    <option key={b}>{b}</option>
                  ))}
                </select>
              </div>
              <button type="submit" className="btn btn--primary btn--block" disabled={sending}>{sending ? 'Sending…' : 'Send request'}</button>
              <Link to={`/quote?vendor=${vendor.id}&service=${encodeURIComponent(vendor.category)}`} className="btn btn--ghost btn--block">Detailed quote form</Link>
            </div>
          </form>
        </aside>
      </div>

      {similar.length > 0 && (
        <section className="section section--paper" style={{ marginTop: 80 }}>
          <div className="container">
            <h2 style={{ marginBottom: 28 }}>Similar professionals</h2>
            <div className="grid grid-3">
              {similar.map((v) => (
                <VendorCard key={v.id} vendor={v} />
              ))}
            </div>
          </div>
        </section>
      )}

      {lightbox && (
        <div className="lightbox" onClick={() => setLightbox(null)} role="dialog" aria-label="Image preview">
          <img src={lightbox} alt="" />
          <span className="xsmall">Tap anywhere to close</span>
        </div>
      )}
    </div>
  );
}
