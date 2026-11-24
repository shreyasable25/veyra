import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Users, ShieldCheck, UserPlus, FolderOpen, FileText, KeyRound, Copy, Trash2, Ban, CircleCheck, Eye, UserX, Mail, MailOpen, Inbox } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import Tabs from '../components/common/Tabs';
import Modal from '../components/common/Modal';
import SearchBar from '../components/common/SearchBar';
import EmptyState from '../components/common/EmptyState';
import ErrorState from '../components/common/ErrorState';
import { SkeletonGrid } from '../components/common/Skeleton';
import CatalogueManager from '../components/admin/CatalogueManager';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import * as auth from '../services/auth';
import * as quoteService from '../services/quotes';
import * as contact from '../services/contact';
import { formatDate, relativeTime, cx } from '../utils/helpers';
import { USE_API } from '../api/config';

export default function Admin() {
  const { user: me } = useAuth();
  const { toast } = useToast();
  const [params, setParams] = useSearchParams();
  const tab = params.get('tab') || 'overview';
  const [state, setState] = useState({ status: 'loading', data: null, error: null });

  const load = useCallback(
    async (quiet = false) => {
      if (!quiet) setState((s) => ({ ...s, status: 'loading' }));
      try {
        const [users, quotes, resets, messages] = await Promise.all([
          auth.adminListUsers(me.id),
          quoteService.adminListQuotes(),
          auth.adminListResetRequests(me.id),
          contact.adminListMessages(),
        ]);
        setState({ status: 'ready', data: { users, quotes, resets, messages }, error: null });
      } catch (err) {
        setState({ status: 'error', data: null, error: err });
      }
    },
    [me.id],
  );

  useEffect(() => {
    load();
  }, [load]);

  /** Runs an admin action, shows a toast, then refreshes the dashboard */
  const run = useCallback(
    async (fn, success) => {
      try {
        const r = await fn();
        if (success) toast(success);
        await load(true);
        return r;
      } catch (err) {
        toast(err.message, { tone: 'error' });
        return null;
      }
    },
    [toast, load],
  );

  const data = state.data || { users: [], quotes: [], resets: [], messages: [] };
  const stats = useMemo(() => {
    const { users, quotes, messages } = data;
    const weekAgo = Date.now() - 7 * 864e5;
    const days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setHours(0, 0, 0, 0);
      d.setDate(d.getDate() - (6 - i));
      const next = d.getTime() + 864e5;
      return { label: d.toLocaleDateString('en-IN', { weekday: 'short' }), count: users.filter((u) => new Date(u.createdAt).getTime() >= d.getTime() && new Date(u.createdAt).getTime() < next).length };
    });
    return {
      days,
      total: users.length,
      admins: users.filter((u) => u.role === 'admin').length,
      suspended: users.filter((u) => u.status !== 'active').length,
      newWeek: users.filter((u) => new Date(u.createdAt).getTime() > weekAgo).length,
      projects: users.reduce((s, u) => s + (u.stats?.projects || 0), 0),
      favorites: users.reduce((s, u) => s + (u.stats?.favorites || 0), 0),
      openQuotes: quotes.filter((q) => (q.status || 'New') === 'New').length,
      unread: messages.filter((m) => m.status === 'Unread').length,
    };
  }, [data]);

  return (
    <>
      <PageHeader eyebrow="Administration" title="Admin dashboard" lead={`Signed in as ${me.name} (${me.email}). ${USE_API ? 'Connected to the Veyra server.' : 'Running on data stored in this browser.'}`} crumbs={[{ label: 'Admin' }]}>
        <div className="budget-kpis admin-kpis" style={{ marginTop: 28 }}>
          <div className="kpi"><span>Users</span><strong>{state.data ? stats.total : '–'}</strong><em>{stats.newWeek} new this week</em></div>
          <div className="kpi"><span>Admins</span><strong>{state.data ? stats.admins : '–'}</strong><em>{stats.suspended} suspended</em></div>
          <div className="kpi"><span>Projects</span><strong>{state.data ? stats.projects : '–'}</strong><em>{stats.favorites} items saved</em></div>
          <div className="kpi"><span>Quote requests</span><strong>{state.data ? data.quotes.length : '–'}</strong><em>{stats.openQuotes} new</em></div>
        </div>
      </PageHeader>
      <div className="container">
        <Tabs
          tabs={[
            { value: 'overview', label: 'Overview' },
            { value: 'users', label: `Users (${data.users.length})` },
            { value: 'quotes', label: `Quotes (${data.quotes.length})` },
            { value: 'messages', label: `Messages${stats.unread ? ` (${stats.unread} new)` : ''}` },
            { value: 'resets', label: `Password resets (${data.resets.length})` },
            { value: 'catalogue', label: 'Catalogue' },
          ]}
          value={tab}
          onChange={(t) => setParams(t === 'overview' ? {} : { tab: t })}
        />
      </div>
      <section className="section section--tight">
        <div className="container">
          {tab === 'catalogue' ? (
            <CatalogueManager />
          ) : state.status === 'loading' && !state.data ? (
            <SkeletonGrid count={4} className="grid grid-2" />
          ) : state.status === 'error' ? (
            <ErrorState title="Couldn't load the dashboard" error={state.error} onRetry={() => load()} />
          ) : (
            <>
              {tab === 'overview' && <Overview data={data} stats={stats} go={(t) => setParams({ tab: t })} />}
              {tab === 'users' && <UsersTab users={data.users} me={me} run={run} />}
              {tab === 'quotes' && <QuotesTab quotes={data.quotes} run={run} />}
              {tab === 'messages' && <MessagesTab messages={data.messages} run={run} />}
              {tab === 'resets' && <ResetsTab resets={data.resets} users={data.users} me={me} run={run} />}
            </>
          )}
        </div>
      </section>
    </>
  );
}

function Overview({ data, stats, go }) {
  const max = Math.max(1, ...stats.days.map((d) => d.count));
  const recentUsers = [...data.users].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 5);
  return (
    <div className="admin-grid">
      <div className="panel">
        <div className="row row--between"><h3>Sign-ups, last 7 days</h3><UserPlus size={18} /></div>
        <div className="mini-bars">
          {stats.days.map((d) => (
            <div key={d.label}>
              <span className="mini-bars__val">{d.count}</span>
              <div className="mini-bars__bar" style={{ height: `${(d.count / max) * 100}%` }} />
              <span className="mini-bars__label">{d.label}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="panel">
        <div className="row row--between"><h3>Newest members</h3><button type="button" className="link-arrow" onClick={() => go('users')}>All users</button></div>
        <div className="admin-list">
          {recentUsers.map((u) => (
            <div key={u.id}>
              <Avatar user={u} />
              <div><strong>{u.name}</strong><span>{u.email}</span></div>
              <span className="xsmall soft">{relativeTime(u.createdAt)}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="panel">
        <div className="row row--between"><h3>Latest quote requests</h3><button type="button" className="link-arrow" onClick={() => go('quotes')}>All requests</button></div>
        {data.quotes.length === 0 ? <p className="small muted" style={{ marginTop: 12 }}>No requests yet.</p> : (
          <div className="admin-list">
            {data.quotes.slice(0, 5).map((q) => (
              <div key={q.ref}>
                <span className="avatar avatar--soft"><FileText size={15} /></span>
                <div><strong>{q.service}</strong><span>{q.userName} · {q.ref}</span></div>
                <span className={cx('badge', (q.status || 'New') === 'New' ? 'badge--danger' : 'badge--sage')}>{q.status || 'New'}</span>
              </div>
            ))}
          </div>
        )}
      </div>
      <div className="panel">
        <div className="row row--between"><h3>Needs attention</h3><KeyRound size={18} /></div>
        <ul className="check-list" style={{ marginTop: 14 }}>
          {[
            [`${data.resets.length} password reset request${data.resets.length === 1 ? '' : 's'}`, 'resets', data.resets.length],
            [`${stats.openQuotes} new quote request${stats.openQuotes === 1 ? '' : 's'}`, 'quotes', stats.openQuotes],
            [`${stats.unread} unread message${stats.unread === 1 ? '' : 's'}`, 'messages', stats.unread],
            [`${stats.suspended} suspended account${stats.suspended === 1 ? '' : 's'}`, 'users', 0],
          ].map(([label, t, n]) => (
            <li key={t}>
              <CircleCheck /> {label}
              {n > 0 && <button type="button" className="xsmall" style={{ color: 'var(--walnut)', fontWeight: 600, marginLeft: 8 }} onClick={() => go(t)}>Review</button>}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

const Avatar = ({ user }) => (user.avatar ? <img className="avatar avatar--img" src={user.avatar} alt="" /> : <span className="avatar">{user.initials}</span>);

function UsersTab({ users, me, run }) {
  const [q, setQ] = useState('');
  const [role, setRole] = useState('all');
  const [confirm, setConfirm] = useState(null);
  const [temp, setTemp] = useState(null);
  const [view, setView] = useState(null);
  const [viewProjects, setViewProjects] = useState({ status: 'idle', list: [] });
  const list = users
    .filter((u) => (role === 'all' || u.role === role || (role === 'suspended' && u.status !== 'active')) && `${u.name} ${u.email} ${u.city || ''}`.toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  const openView = async (u) => {
    setView(u);
    setViewProjects({ status: 'loading', list: [] });
    try {
      setViewProjects({ status: 'ready', list: await auth.adminUserProjects(me.id, u.id) });
    } catch (err) {
      setViewProjects({ status: 'error', list: [], error: err });
    }
  };

  return (
    <>
      <div className="toolbar">
        <div className="toolbar__left" style={{ flex: '1 1 280px' }}>
          <div style={{ flex: 1, maxWidth: 340 }}><SearchBar value={q} onChange={setQ} placeholder="Search name, email, city" /></div>
          <div className="chip-scroll">
            {[['all', 'All'], ['user', 'Users'], ['admin', 'Admins'], ['suspended', 'Suspended']].map(([v, l]) => (
              <button key={v} type="button" className={cx('chip', role === v && 'is-active')} onClick={() => setRole(v)}>{l}</button>
            ))}
          </div>
        </div>
        <span className="small muted">{list.length} accounts</span>
      </div>
      {list.length === 0 ? <EmptyState icon={Users} title="No accounts match" /> : (
        <div className="table-wrap">
          <table className="table admin-table">
            <thead>
              <tr><th>Account</th><th>Role</th><th>Status</th><th>Joined</th><th>Last sign-in</th><th>Projects</th><th style={{ textAlign: 'right' }}>Actions</th></tr>
            </thead>
            <tbody>
              {list.map((u) => {
                const self = u.id === me.id;
                return (
                  <tr key={u.id}>
                    <td>
                      <div className="admin-user">
                        <Avatar user={u} />
                        <div><strong>{u.name}{self && <span className="soft xsmall"> (you)</span>}</strong><span>{u.email}</span></div>
                      </div>
                    </td>
                    <td><span className={cx('badge', u.role === 'admin' ? '' : 'badge--outline')}>{u.role === 'admin' && <ShieldCheck />}{u.role}</span></td>
                    <td><span className={cx('badge', u.status === 'active' ? 'badge--sage' : 'badge--danger')}>{u.status}</span></td>
                    <td className="small">{formatDate(u.createdAt)}</td>
                    <td className="small muted">{u.lastLoginAt ? relativeTime(u.lastLoginAt) : 'Never'}</td>
                    <td>{u.stats?.projects ?? 0}</td>
                    <td>
                      <div className="admin-actions">
                        <button type="button" className="icon-btn" title="View details" aria-label={`View ${u.name}`} onClick={() => openView(u)}><Eye /></button>
                        <button type="button" className="btn btn--ghost btn--sm" disabled={self} onClick={() => run(() => auth.adminUpdateUser(me.id, u.id, { role: u.role === 'admin' ? 'user' : 'admin' }), u.role === 'admin' ? `${u.name} is now a regular user` : `${u.name} is now an admin`)}>
                          {u.role === 'admin' ? 'Remove admin' : 'Make admin'}
                        </button>
                        <button type="button" className="icon-btn" disabled={self} title={u.status === 'active' ? 'Suspend' : 'Re-activate'} aria-label={u.status === 'active' ? `Suspend ${u.name}` : `Activate ${u.name}`} onClick={() => run(() => auth.adminUpdateUser(me.id, u.id, { status: u.status === 'active' ? 'suspended' : 'active' }), u.status === 'active' ? `${u.name} suspended` : `${u.name} re-activated`)}>
                          {u.status === 'active' ? <Ban /> : <CircleCheck />}
                        </button>
                        <button type="button" className="icon-btn" title="Reset password" aria-label={`Reset password for ${u.name}`} onClick={() => setConfirm({ kind: 'reset', u })}><KeyRound /></button>
                        <button type="button" className="icon-btn" disabled={self} title="Delete account" aria-label={`Delete ${u.name}`} onClick={() => setConfirm({ kind: 'delete', u })}><Trash2 /></button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <Modal
        open={Boolean(confirm)}
        onClose={() => setConfirm(null)}
        title={confirm?.kind === 'delete' ? 'Delete this account?' : 'Reset password?'}
        subtitle={confirm ? `${confirm.u.name} · ${confirm.u.email}` : ''}
        footer={
          <>
            <button type="button" className="btn btn--ghost" onClick={() => setConfirm(null)}>Cancel</button>
            {confirm?.kind === 'delete' ? (
              <button type="button" className="btn btn--danger" onClick={async () => { const c = confirm; setConfirm(null); await run(() => auth.adminDeleteUser(me.id, c.u.id), 'Account deleted'); }}>Delete account</button>
            ) : (
              <button type="button" className="btn btn--primary" onClick={async () => { const c = confirm; setConfirm(null); const t = await run(() => auth.adminResetPassword(me.id, c.u.id)); if (t) setTemp({ u: c.u, t }); }}>Generate temporary password</button>
            )}
          </>
        }
      >
        <p className="muted">{confirm?.kind === 'delete' ? 'This permanently removes the account along with its projects, favourites, collections and budget plans.' : "Their current password stops working. You'll get a temporary password to share with them securely."}</p>
      </Modal>
      <TempPasswordModal temp={temp} onClose={() => setTemp(null)} />
      <Modal open={Boolean(view)} onClose={() => setView(null)} title={view?.name} subtitle={view?.email}>
        {view && (
          <>
            <dl className="kv">
              {[['Role', view.role], ['Status', view.status], ['Mobile', view.phone || '—'], ['City', view.city || '—'], ['Joined', formatDate(view.createdAt)], ['Last sign-in', view.lastLoginAt ? relativeTime(view.lastLoginAt) : 'Never'], ['Projects', view.stats?.projects ?? 0], ['Saved items', view.stats?.favorites ?? 0]].map(([k, v]) => (
                <div key={k}><dt>{k}</dt><dd>{v}</dd></div>
              ))}
            </dl>
            <h4 style={{ margin: '22px 0 10px' }}>Projects</h4>
            {viewProjects.status === 'loading' ? <p className="small muted">Loading…</p> : viewProjects.status === 'error' ? <p className="field-error">{viewProjects.error.message}</p> : viewProjects.list.length === 0 ? <p className="small muted">No projects yet.</p> : (
              <ul className="check-list">
                {viewProjects.list.map((p) => (
                  <li key={p.id}><FolderOpen /> {p.name} · {p.bhk} · {p.status}</li>
                ))}
              </ul>
            )}
          </>
        )}
      </Modal>
    </>
  );
}

function TempPasswordModal({ temp, onClose }) {
  const { toast } = useToast();
  return (
    <Modal open={Boolean(temp)} onClose={onClose} title="Temporary password" subtitle={temp?.u.email} footer={<button type="button" className="btn btn--primary" onClick={onClose}>Done</button>}>
      {temp && (
        <>
          <p className="muted">Share this with {temp.u.name}. They can sign in with it and set a new password from their profile.</p>
          <div className="ref-box" style={{ marginTop: 18 }}>
            <strong>{temp.t}</strong>
            <button type="button" className="icon-btn" aria-label="Copy password" onClick={() => { navigator.clipboard?.writeText(temp.t).then(() => toast('Copied'), () => toast('Copy failed: select the text instead', { tone: 'error' })); }}><Copy /></button>
          </div>
        </>
      )}
    </Modal>
  );
}

function QuotesTab({ quotes, run }) {
  const [status, setStatus] = useState('All');
  const [confirm, setConfirm] = useState(null);
  const [view, setView] = useState(null);
  const list = quotes.filter((q) => status === 'All' || (q.status || 'New') === status);
  if (quotes.length === 0) return <EmptyState icon={FileText} title="No quote requests yet" text="Requests submitted from the quote form, vendor profiles and packages appear here." />;
  return (
    <>
      <div className="chip-scroll" style={{ marginBottom: 18 }}>
        {['All', ...quoteService.QUOTE_STATUSES].map((s) => (
          <button key={s} type="button" className={cx('chip', status === s && 'is-active')} onClick={() => setStatus(s)}>{s} ({s === 'All' ? quotes.length : quotes.filter((q) => (q.status || 'New') === s).length})</button>
        ))}
      </div>
      <div className="table-wrap">
        <table className="table admin-table">
          <thead><tr><th>Reference</th><th>Customer</th><th>Service</th><th>Budget</th><th>Date</th><th>Status</th><th /></tr></thead>
          <tbody>
            {list.map((q) => (
              <tr key={q.ref}>
                <td><button type="button" className="link-plain" onClick={() => setView(q)}><strong>{q.ref}</strong></button></td>
                <td><div className="admin-user"><div><strong>{q.userName || q.contactName || 'Guest'}</strong><span>{q.userEmail || q.contactEmail || q.contactPhone || '—'}</span></div></div></td>
                <td>{q.service}{q.vendor ? <div className="xsmall soft">{q.vendor}</div> : null}</td>
                <td className="small">{q.budget || '—'}</td>
                <td className="small">{formatDate(q.createdAt)}</td>
                <td>
                  <select className="select admin-select" value={q.status || 'New'} onChange={(e) => run(() => quoteService.adminUpdateQuote(q.ref, { status: e.target.value }), `${q.ref} marked ${e.target.value}`)} aria-label={`Status for ${q.ref}`}>
                    {quoteService.QUOTE_STATUSES.map((s) => <option key={s}>{s}</option>)}
                  </select>
                </td>
                <td>
                  <div className="admin-actions">
                    <button type="button" className="icon-btn" aria-label={`View ${q.ref}`} onClick={() => setView(q)}><Eye /></button>
                    <button type="button" className="icon-btn" aria-label={`Delete ${q.ref}`} onClick={() => setConfirm(q)}><Trash2 /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Modal open={Boolean(view)} onClose={() => setView(null)} title={view?.ref} subtitle={view?.service}>
        {view && (
          <dl className="kv">
            {[['Customer', view.userName || view.contactName || 'Guest'], ['Email', view.userEmail || view.contactEmail || '—'], ['Mobile', view.contactPhone || '—'], ['City', view.city || '—'], ['Room / area', view.area || '—'], ['Work', view.work || '—'], ['Budget', view.budget || '—'], ['Timeline', view.timeline || '—'], ['Vendor', view.vendor || 'Matched by Veyra'], ['Status', view.status || 'New']].map(([k, v]) => (
              <div key={k}><dt>{k}</dt><dd>{v}</dd></div>
            ))}
          </dl>
        )}
      </Modal>
      <Modal open={Boolean(confirm)} onClose={() => setConfirm(null)} title="Delete quote request?" subtitle={confirm?.ref} footer={<><button type="button" className="btn btn--ghost" onClick={() => setConfirm(null)}>Cancel</button><button type="button" className="btn btn--danger" onClick={async () => { const c = confirm; setConfirm(null); await run(() => quoteService.adminDeleteQuote(c.ref), 'Request deleted'); }}>Delete</button></>}>
        <p className="muted">The customer will no longer see this request in their profile.</p>
      </Modal>
    </>
  );
}

function MessagesTab({ messages, run }) {
  const [open, setOpen] = useState(null);
  const [confirm, setConfirm] = useState(null);
  if (messages.length === 0) return <EmptyState icon={Inbox} title="No messages yet" text="Messages sent from the Contact page appear here." />;
  const view = (m) => {
    setOpen(m);
    if (m.status === 'Unread') run(() => contact.adminUpdateMessage(m.id, { status: 'Read' }));
  };
  return (
    <>
      <div className="message-list">
        {messages.map((m) => (
          <div key={m.id} className={cx('message-row', m.status === 'Unread' && 'is-unread')}>
            <button type="button" className="message-row__main" onClick={() => view(m)}>
              {m.status === 'Unread' ? <Mail /> : <MailOpen />}
              <div>
                <strong>{m.subject || 'No subject'}</strong>
                <span>{m.name} · {m.email} · {relativeTime(m.createdAt)}</span>
                <p className="small muted clamp-2">{m.message}</p>
              </div>
            </button>
            <div className="admin-actions">
              <button type="button" className="btn btn--ghost btn--sm" onClick={() => run(() => contact.adminUpdateMessage(m.id, { status: m.status === 'Unread' ? 'Read' : 'Unread' }))}>{m.status === 'Unread' ? 'Mark read' : 'Mark unread'}</button>
              <button type="button" className="icon-btn" aria-label="Delete message" onClick={() => setConfirm(m)}><Trash2 /></button>
            </div>
          </div>
        ))}
      </div>
      <Modal open={Boolean(open)} onClose={() => setOpen(null)} title={open?.subject || 'Message'} subtitle={open ? `${open.name} · ${open.email}${open.phone ? ` · ${open.phone}` : ''}` : ''} footer={<button type="button" className="btn btn--primary" onClick={() => setOpen(null)}>Close</button>}>
        {open && (
          <>
            <p style={{ whiteSpace: 'pre-wrap' }}>{open.message}</p>
            <p className="xsmall soft" style={{ marginTop: 18 }}>Received {formatDate(open.createdAt)}. Reply to {open.email} from your email app.</p>
          </>
        )}
      </Modal>
      <Modal open={Boolean(confirm)} onClose={() => setConfirm(null)} title="Delete message?" footer={<><button type="button" className="btn btn--ghost" onClick={() => setConfirm(null)}>Cancel</button><button type="button" className="btn btn--danger" onClick={async () => { const c = confirm; setConfirm(null); await run(() => contact.adminDeleteMessage(c.id), 'Message deleted'); }}>Delete</button></>}>
        <p className="muted">This can't be undone.</p>
      </Modal>
    </>
  );
}

function ResetsTab({ resets, users, me, run }) {
  const [temp, setTemp] = useState(null);
  return (
    <>
      {resets.length === 0 && <EmptyState icon={KeyRound} title="No pending reset requests" text="When someone uses “Forgot password”, their request appears here." />}
      <div className="stack">
        {resets.map((r) => {
          const u = users.find((x) => x.email === r.email);
          return (
            <div key={r.email} className="panel row row--between">
              <div className="admin-user">
                {u ? <Avatar user={u} /> : <span className="avatar">?</span>}
                <div><strong>{u?.name || 'Unknown account'}</strong><span>{r.email} · requested {relativeTime(r.requestedAt)}</span></div>
              </div>
              <div className="row">
                <button type="button" className="btn btn--ghost btn--sm" onClick={() => run(() => auth.adminResolveResetRequest(me.id, r.email), 'Request dismissed')}><UserX /> Dismiss</button>
                {u && (
                  <button
                    type="button"
                    className="btn btn--primary btn--sm"
                    onClick={async () => {
                      const t = await run(async () => {
                        const pw = await auth.adminResetPassword(me.id, u.id);
                        await auth.adminResolveResetRequest(me.id, r.email);
                        return pw;
                      });
                      if (t) setTemp({ u, t });
                    }}
                  >
                    <KeyRound /> Reset & get password
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
      <TempPasswordModal temp={temp} onClose={() => setTemp(null)} />
    </>
  );
}
