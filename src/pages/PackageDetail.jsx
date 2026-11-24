import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Check, FileText, FolderPlus, CalendarClock, House as HomeIcon, Palette } from 'lucide-react';
import Breadcrumbs from '../components/common/Breadcrumbs';
import Img from '../components/common/Img';
import SaveButton from '../components/common/SaveButton';
import PackageCard from '../components/common/PackageCard';
import Modal from '../components/common/Modal';
import EmptyState from '../components/common/EmptyState';
import { getItem, getItems } from '../services/catalog';
import useDocumentTitle from '../utils/useDocumentTitle';
import { useApp } from '../context/AppContext';
import { formatCompactINR } from '../utils/formatCurrency';
import { itemKey } from '../utils/helpers';

export default function PackageDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const pkg = getItem('package', id);
  const { addRecent, openProjectPicker, addQuote, toast } = useApp();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: '', phone: '', city: '', notes: '' });
  const [errors, setErrors] = useState({});
  const [img, setImg] = useState(0);
  useDocumentTitle(pkg?.title || 'Not found');
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (pkg) addRecent(itemKey(pkg));
    setImg(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  if (!pkg) {
    return (
      <div className="container" style={{ paddingTop: 'calc(var(--nav-h) + 60px)', paddingBottom: 80 }}>
        <EmptyState title="Package not found" action={<Link to="/ready-solutions" className="btn btn--primary">All packages</Link>} />
      </div>
    );
  }

  const submit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (form.name.trim().length < 2) errs.name = 'Please enter your name';
    if (!/^[6-9]\d{9}$/.test(form.phone.replace(/\D/g, '').slice(-10))) errs.phone = 'Enter a valid 10-digit mobile number';
    if (!form.city.trim()) errs.city = 'City is required';
    setErrors(errs);
    if (Object.keys(errs).length) return;
    const ref = `VY-PKG-${Math.floor(100000 + Math.random() * 900000)}`;
    setSending(true);
    try {
      await addQuote({ ref, service: pkg.title, contactName: form.name, contactPhone: form.phone, city: form.city, createdAt: new Date().toISOString(), status: 'New', budget: `${formatCompactINR(pkg.priceMin)} – ${formatCompactINR(pkg.priceMax)}` });
      toast(`Quote request ${ref} sent. Track it in your profile.`);
      setOpen(false);
    } catch (err) {
      toast(err.message, { tone: 'error' });
      return;
    } finally {
      setSending(false);
    }
    setForm({ name: '', phone: '', city: '', notes: '' });
  };

  return (
    <div className="detail">
      <div className="container" style={{ paddingTop: 'calc(var(--nav-h) + 28px)' }}>
        <button type="button" className="back-link" onClick={() => navigate(-1)}>
          <ArrowLeft /> Back
        </button>
        <Breadcrumbs items={[{ label: 'Ready Solutions', to: '/ready-solutions' }, { label: pkg.title }]} />
        <div className="detail__grid">
          <div className="detail__media">
            <Img src={pkg.gallery[img]} alt={pkg.title} ratio="4x3" eager />
            <div className="detail__thumbs">
              {pkg.gallery.map((g, i) => (
                <button key={g + i} type="button" className={i === img ? 'is-active' : ''} onClick={() => setImg(i)} aria-label={`Image ${i + 1}`}>
                  <Img src={g} alt="" ratio="4x3" />
                </button>
              ))}
            </div>
          </div>
          <div className="detail__info">
            <span className="eyebrow">Ready solution</span>
            <h1 className="detail__title">{pkg.title}</h1>
            <div className="detail__price">
              {formatCompactINR(pkg.priceMin)} – {formatCompactINR(pkg.priceMax)}
              <span className="small soft"> · estimated budget</span>
            </div>
            <p className="detail__desc">{pkg.description}</p>
            <div className="pkg-facts">
              <div><HomeIcon /><span>Rooms covered</span><strong>{pkg.rooms.join(', ')}</strong></div>
              <div><Palette /><span>Style</span><strong>{pkg.style}</strong></div>
              <div><CalendarClock /><span>Scope of work</span><strong>{pkg.scope}</strong></div>
            </div>
            <h4 style={{ margin: '28px 0 12px' }}>What's included</h4>
            <ul className="check-list check-list--2">
              {pkg.includes.map((x) => (
                <li key={x}><Check /> {x}</li>
              ))}
            </ul>
            <div className="detail__actions">
              <button type="button" className="btn btn--primary" onClick={() => setOpen(true)}>
                <FileText /> Request a quote
              </button>
              <button type="button" className="btn btn--outline" onClick={() => openProjectPicker(pkg)}>
                <FolderPlus /> Add to project
              </button>
              <SaveButton item={pkg} withLabel />
            </div>
            <p className="demo-note" style={{ marginTop: 24 }}>Package contents and budgets are illustrative. Quote requests go to the Veyra team for review.</p>
          </div>
        </div>
      </div>
      <section className="section section--paper" style={{ marginTop: 80 }}>
        <div className="container">
          <h2 style={{ marginBottom: 28 }}>Other packages</h2>
          <div className="grid grid-3">
            {getItems('package').filter((p) => p.id !== pkg.id).slice(0, 3).map((p) => (
              <PackageCard key={p.id} pkg={p} />
            ))}
          </div>
        </div>
      </section>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Request a quote"
        subtitle={pkg.title}
        footer={
          <>
            <button type="button" className="btn btn--ghost" onClick={() => setOpen(false)}>Cancel</button>
            <button type="submit" form="pkg-quote" className="btn btn--primary" disabled={sending}>{sending ? 'Sending…' : 'Submit request'}</button>
          </>
        }
      >
        <form id="pkg-quote" className="form-grid" onSubmit={submit} noValidate>
          <div className="field">
            <label htmlFor="pq-name">Name</label>
            <input id="pq-name" className={`input ${errors.name ? 'has-error' : ''}`} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            {errors.name && <span className="field-error">{errors.name}</span>}
          </div>
          <div className="field">
            <label htmlFor="pq-phone">Mobile</label>
            <input id="pq-phone" className={`input ${errors.phone ? 'has-error' : ''}`} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="98XXXXXXXX" inputMode="tel" />
            {errors.phone && <span className="field-error">{errors.phone}</span>}
          </div>
          <div className="field span-2">
            <label htmlFor="pq-city">City</label>
            <input id="pq-city" className={`input ${errors.city ? 'has-error' : ''}`} value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
            {errors.city && <span className="field-error">{errors.city}</span>}
          </div>
          <div className="field span-2">
            <label htmlFor="pq-notes">Notes (optional)</label>
            <textarea id="pq-notes" className="textarea" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
          </div>
        </form>
      </Modal>
    </div>
  );
}
