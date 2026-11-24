import { useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { FolderOpen, Heart, Bookmark, Clock, Wallet, Users, FileText, Trash2, ShieldCheck, LogOut } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import Tabs from '../components/common/Tabs';
import Media from '../components/common/Media';
import Modal from '../components/common/Modal';
import EmptyState from '../components/common/EmptyState';
import VendorCard from '../components/common/VendorCard';
import ProjectCard from '../components/projects/ProjectCard';
import PasswordField from '../components/auth/PasswordField';
import ImageInput from '../components/common/ImageInput';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { getByKey, TYPE_META } from '../services/catalog';
import { formatDate, relativeTime, cx } from '../utils/helpers';
import { formatINR } from '../utils/formatCurrency';

const TABS = [
  { value: 'overview', label: 'Profile' },
  { value: 'recent', label: 'Recently viewed' },
  { value: 'budgets', label: 'Budget plans' },
  { value: 'quotes', label: 'Quote requests' },
  { value: 'vendors', label: 'Saved vendors' },
  { value: 'account', label: 'Account & security' },
];

export default function Profile() {
  const { projects, favorites, collections, recent, clearRecent, budgetPlans, deleteBudgetPlan, quotes, settings, setSettings, clearMyData, toast } = useApp();
  const { user, isAdmin, updateProfile, changePassword, deleteAccount, logout } = useAuth();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const tab = params.get('tab') || 'overview';
  const [form, setForm] = useState({ name: user.name, email: user.email, phone: user.phone || '', city: user.city || '', homeType: user.homeType || '', bio: user.bio || '' });
  const [formErr, setFormErr] = useState({});
  const [pw, setPw] = useState({ current: '', next: '', confirm: '' });
  const [pwErr, setPwErr] = useState({});
  const [danger, setDanger] = useState(null); // 'clear' | 'delete'
  const [delPw, setDelPw] = useState('');
  const [delErr, setDelErr] = useState('');
  const recentItems = useMemo(() => recent.map(getByKey).filter(Boolean), [recent]);
  const savedVendors = useMemo(() => favorites.filter((k) => k.startsWith('vendor:')).map(getByKey).filter(Boolean), [favorites]);

  const [busy, setBusy] = useState(null);

  const saveProfile = async (e) => {
    e.preventDefault();
    setBusy('profile');
    try {
      await updateProfile(form);
      setFormErr({});
      toast('Profile updated');
    } catch (err) {
      setFormErr({ [err.field || 'form']: err.message });
    } finally {
      setBusy(null);
    }
  };

  const savePassword = async (e) => {
    e.preventDefault();
    if (pw.next !== pw.confirm) return setPwErr({ confirm: 'Passwords do not match' });
    setBusy('password');
    try {
      await changePassword(pw.current, pw.next);
      setPw({ current: '', next: '', confirm: '' });
      setPwErr({});
      toast('Password changed');
    } catch (err) {
      setPwErr({ [err.field === 'next' ? 'next' : 'current']: err.message });
    } finally {
      setBusy(null);
    }
    return undefined;
  };

  const removeAccount = async () => {
    setBusy('delete');
    try {
      await deleteAccount(delPw);
      toast('Your account has been deleted');
      navigate('/');
    } catch (err) {
      setDelErr(err.message);
      setBusy(null);
    }
  };

  return (
    <>
      <PageHeader eyebrow={isAdmin ? 'Administrator' : `Member since ${formatDate(user.createdAt)}`} title={user.name} lead={user.bio || user.email} crumbs={[{ label: 'Profile' }]}
        aside={isAdmin && <div className="row" style={{ justifyContent: 'flex-end' }}><Link to="/admin" className="btn btn--walnut"><ShieldCheck /> Admin dashboard</Link></div>}
      >
        <div className="profile-stats">
          {[[FolderOpen, projects.length, 'Projects', '/projects'], [Heart, favorites.length, 'Favourites', '/favorites'], [Bookmark, collections.length, 'Collections', '/collections'], [Wallet, budgetPlans.length, 'Budget plans', '/profile?tab=budgets'], [FileText, quotes.length, 'Quote requests', '/profile?tab=quotes']].map(([Icon, n, l, to]) => (
            <Link key={l} to={to} className="profile-stat">
              <Icon />
              <strong>{n}</strong>
              <span>{l}</span>
            </Link>
          ))}
        </div>
      </PageHeader>
      <div className="container">
        <Tabs tabs={TABS} value={tab} onChange={(t) => setParams(t === 'overview' ? {} : { tab: t })} />
      </div>
      <section className="section section--tight">
        <div className="container">
          {tab === 'overview' && (
            <div className="profile-grid">
              <form className="panel" onSubmit={saveProfile} noValidate>
                <div style={{ marginBottom: 20 }}>
                  <ImageInput
                    id="pf-avatar"
                    label="Profile photo"
                    shape="round"
                    allowUrl={false}
                    maxSize={320}
                    value={user.avatar || ''}
                    onChange={async (url) => {
                      try {
                        await updateProfile({ avatar: url || null });
                        toast(url ? 'Profile photo updated' : 'Profile photo removed');
                      } catch (err) {
                        toast(err.message, { tone: 'error' });
                      }
                    }}
                    hint={`${user.email} · last signed in ${user.lastLoginAt ? relativeTime(user.lastLoginAt) : 'now'}`}
                  />
                </div>
                {formErr.form && <div className="alert alert--danger" style={{ marginBottom: 14 }}>{formErr.form}</div>}
                <div className="form-grid">
                  {[['name', 'Full name'], ['email', 'Email'], ['phone', 'Mobile'], ['city', 'City'], ['homeType', 'Home type']].map(([k, l]) => (
                    <div key={k} className="field">
                      <label htmlFor={`pf-${k}`}>{l}</label>
                      <input id={`pf-${k}`} className={cx('input', formErr[k] && 'has-error')} value={form[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value })} placeholder={k === 'homeType' ? 'e.g. 3 BHK apartment' : ''} />
                      {formErr[k] && <span className="field-error">{formErr[k]}</span>}
                    </div>
                  ))}
                  <div className="field span-2">
                    <label htmlFor="pf-bio">About my home</label>
                    <textarea id="pf-bio" className="textarea" value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} placeholder="What are you renovating or planning?" />
                  </div>
                </div>
                <button type="submit" className="btn btn--primary" style={{ marginTop: 18 }} disabled={busy === 'profile'}>{busy === 'profile' ? 'Saving…' : 'Save profile'}</button>
              </form>
              <div>
                <div className="row row--between" style={{ marginBottom: 14 }}>
                  <h3>My projects</h3>
                  <Link to="/projects" className="link-arrow">All projects</Link>
                </div>
                {projects.length ? (
                  <div className="stack">
                    {projects.slice(0, 2).map((p) => <ProjectCard key={p.id} project={p} />)}
                  </div>
                ) : (
                  <EmptyState icon={FolderOpen} title="No projects yet" text="Create one to collect designs, materials and vendors." action={<Link to="/projects" className="btn btn--primary">Create a project</Link>} />
                )}
              </div>
            </div>
          )}
          {tab === 'recent' &&
            (recentItems.length ? (
              <>
                <div className="row row--between" style={{ marginBottom: 18 }}>
                  <span className="small muted">{recentItems.length} items viewed recently</span>
                  <button type="button" className="btn btn--ghost btn--sm" onClick={() => { clearRecent(); toast('History cleared'); }}><Trash2 /> Clear history</button>
                </div>
                <div className="recent-row recent-row--grid">
                  {recentItems.map((it) => (
                    <Link key={`${it.type}-${it.id}`} to={TYPE_META[it.type].path(it.id)} className="recent-item">
                      <Media item={it} ratio="1x1" />
                      <div>
                        <span className="xsmall soft">{TYPE_META[it.type].label}</span>
                        <strong>{it.title}</strong>
                      </div>
                    </Link>
                  ))}
                </div>
              </>
            ) : (
              <EmptyState icon={Clock} title="No browsing history yet" text="Items you open will appear here." action={<Link to="/explore" className="btn btn--primary">Explore</Link>} />
            ))}
          {tab === 'budgets' &&
            (budgetPlans.length ? (
              <div className="grid grid-3">
                {budgetPlans.map((p) => (
                  <div key={p.id} className="panel">
                    <div className="row row--between">
                      <strong>{p.name}</strong>
                      <button type="button" className="icon-btn" onClick={() => { deleteBudgetPlan(p.id); toast('Plan deleted'); }} aria-label="Delete plan"><Trash2 /></button>
                    </div>
                    <p className="xsmall soft">{p.propertyType} · {p.bhk} · {p.room}</p>
                    <div className="serif" style={{ fontSize: '1.8rem', margin: '10px 0' }}>{formatINR(p.total)}</div>
                    <p className="small muted">Allocated {formatINR(p.allocated)} · saved {relativeTime(p.savedAt)}</p>
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState icon={Wallet} title="No saved budget plans" action={<Link to="/budget-planner" className="btn btn--primary">Open budget planner</Link>} />
            ))}
          {tab === 'quotes' &&
            (quotes.length ? (
              <div className="table-wrap">
                <table className="table">
                  <thead>
                    <tr><th>Reference</th><th>Service</th><th>Vendor</th><th>Budget</th><th>Date</th><th>Status</th></tr>
                  </thead>
                  <tbody>
                    {quotes.map((q) => (
                      <tr key={q.ref}>
                        <td><strong>{q.ref}</strong></td>
                        <td>{q.service}</td>
                        <td>{q.vendor || 'Matched by Veyra'}</td>
                        <td>{q.budget}</td>
                        <td>{formatDate(q.createdAt)}</td>
                        <td><span className="badge badge--sage">{q.status || 'New'}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <EmptyState icon={FileText} title="No quote requests yet" text="Requests you submit are listed here with their reference numbers and status." action={<Link to="/quote" className="btn btn--primary">Request a quote</Link>} />
            ))}
          {tab === 'vendors' &&
            (savedVendors.length ? (
              <div className="grid grid-3">{savedVendors.map((v) => <VendorCard key={v.id} vendor={v} />)}</div>
            ) : (
              <EmptyState icon={Users} title="No saved vendors" text="Tap the heart on a vendor to save them here." action={<Link to="/vendors" className="btn btn--primary">Find professionals</Link>} />
            ))}
          {tab === 'account' && (
            <div className="profile-grid">
              <form className="panel stack" onSubmit={savePassword} noValidate>
                <h3>Change password</h3>
                <PasswordField id="cp-current" label="Current password" value={pw.current} onChange={(v) => setPw({ ...pw, current: v })} error={pwErr.current} />
                <PasswordField id="cp-next" label="New password" autoComplete="new-password" value={pw.next} onChange={(v) => setPw({ ...pw, next: v })} error={pwErr.next} showStrength hint="At least 8 characters with a letter and a number" />
                <PasswordField id="cp-confirm" label="Confirm new password" autoComplete="new-password" value={pw.confirm} onChange={(v) => setPw({ ...pw, confirm: v })} error={pwErr.confirm} />
                <button type="submit" className="btn btn--primary" disabled={!pw.current || !pw.next || busy === 'password'}>{busy === 'password' ? 'Updating…' : 'Update password'}</button>
              </form>
              <div className="stack">
                <div className="panel stack">
                  <h3>Preferences</h3>
                  {[['emailUpdates', 'Email me design inspiration'], ['priceAlerts', 'Price-drop alerts on saved items']].map(([k, l]) => (
                    <label key={k} className="toggle-row">
                      <span>{l}</span>
                      <input type="checkbox" className="toggle" checked={Boolean(settings[k])} onChange={(e) => { setSettings({ ...settings, [k]: e.target.checked }); toast('Preference saved'); }} />
                    </label>
                  ))}
                  <div className="field">
                    <label htmlFor="units">Area units</label>
                    <select id="units" className="select" value={settings.units} onChange={(e) => { setSettings({ ...settings, units: e.target.value }); toast('Preference saved'); }}>
                      <option value="sq ft">Square feet</option>
                      <option value="sq m">Square metres</option>
                    </select>
                  </div>
                </div>
                <div className="panel stack">
                  <h3>Session & data</h3>
                  <button type="button" className="btn btn--outline" onClick={() => { logout(); toast('Signed out'); navigate('/'); }}><LogOut /> Sign out</button>
                  <button type="button" className="btn btn--outline" onClick={() => setDanger('clear')}><Trash2 /> Clear my saved data</button>
                  <button type="button" className="btn btn--danger" onClick={() => { setDelPw(''); setDelErr(''); setDanger('delete'); }}><Trash2 /> Delete my account</button>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>
      <Modal open={danger === 'clear'} onClose={() => setDanger(null)} title="Clear your saved data?" footer={<><button type="button" className="btn btn--ghost" onClick={() => setDanger(null)}>Cancel</button><button type="button" className="btn btn--danger" onClick={clearMyData}>Clear & reload</button></>}>
        <p className="muted">This removes your projects, favourites, collections, history and budget plans. Your account stays active.</p>
      </Modal>
      <Modal open={danger === 'delete'} onClose={() => setDanger(null)} title="Delete your account?" footer={<><button type="button" className="btn btn--ghost" onClick={() => setDanger(null)}>Cancel</button><button type="button" className="btn btn--danger" onClick={removeAccount} disabled={!delPw || busy === 'delete'}>{busy === 'delete' ? 'Deleting…' : 'Delete permanently'}</button></>}>
        <p className="muted" style={{ marginBottom: 16 }}>This permanently deletes your account and everything saved in it. Enter your password to confirm.</p>
        <PasswordField id="del-pw" value={delPw} onChange={(v) => { setDelPw(v); setDelErr(''); }} error={delErr} />
      </Modal>
    </>
  );
}
