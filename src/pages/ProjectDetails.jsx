import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Pencil, Trash2, Plus, Minus, X, Layers, Sofa, LayoutGrid, Users, FileText } from 'lucide-react';
import Breadcrumbs from '../components/common/Breadcrumbs';
import Img from '../components/common/Img';
import Media from '../components/common/Media';
import Modal from '../components/common/Modal';
import SearchBar from '../components/common/SearchBar';
import Tabs from '../components/common/Tabs';
import EmptyState from '../components/common/EmptyState';
import ProjectForm from '../components/projects/ProjectForm';
import { projectSpend } from '../components/projects/ProjectCard';
import useDocumentTitle from '../utils/useDocumentTitle';
import { useApp } from '../context/AppContext';
import { getByKey, getItems, TYPE_META } from '../services/catalog';
import { formatINR, formatCompactINR, formatItemPrice, itemEstimate } from '../utils/formatCurrency';
import { formatDate, relativeTime, itemKey, cx } from '../utils/helpers';
import { PROJECT_STATUSES } from '../data/projects';
import { getUnit, fromSqft, toSqft } from '../utils/units';

const ADD_TABS = [
  { value: 'material', label: 'Materials', icon: Layers, types: ['material', 'wall', 'paint'] },
  { value: 'furniture', label: 'Furniture', icon: Sofa, types: ['furniture', 'light'] },
  { value: 'interior', label: 'Interiors', icon: LayoutGrid, types: ['interior', 'kitchen', 'wardrobe', 'ceiling', 'door', 'package'] },
  { value: 'vendor', label: 'Vendors', icon: Users, types: ['vendor'] },
];
const GROUPS = [
  ['Interiors & modular', ['interior', 'kitchen', 'wardrobe', 'ceiling', 'door', 'package', 'palette']],
  ['Materials & finishes', ['material', 'wall', 'paint']],
  ['Furniture, lighting & decor', ['furniture', 'light']],
  ['Vendors', ['vendor']],
];

export default function ProjectDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { projects, updateProject, deleteProject, addItemToProject, removeItemFromProject, updateProjectItemQty, toast } = useApp();
  const project = projects.find((p) => p.id === id);
  const [edit, setEdit] = useState(false);
  useDocumentTitle(project?.name || 'Not found');
  const [confirm, setConfirm] = useState(false);
  const [adder, setAdder] = useState(null);
  const [q, setQ] = useState('');

  const resolved = useMemo(() => (project ? project.items.map((i) => ({ ...i, item: getByKey(i.key) })).filter((x) => x.item) : []), [project]);
  const spend = project ? projectSpend(project) : 0;

  const addPool = useMemo(() => {
    if (!adder) return [];
    const tab = ADD_TABS.find((t) => t.value === adder);
    const term = q.toLowerCase();
    return tab.types.flatMap(getItems).filter((i) => `${i.title} ${i.category || ''} ${i.style || ''}`.toLowerCase().includes(term)).slice(0, 40);
  }, [adder, q]);

  if (!project) {
    return (
      <div className="container" style={{ paddingTop: 'calc(var(--nav-h) + 60px)', paddingBottom: 80 }}>
        <EmptyState title="Project not found" text="It may have been deleted." action={<Link to="/projects" className="btn btn--primary">My projects</Link>} />
      </div>
    );
  }

  const over = spend > project.budget;
  const byCat = GROUPS.map(([label, types]) => ({ label, rows: resolved.filter((r) => types.includes(r.item.type)) }));

  return (
    <div>
      <div className="project-hero">
        <Img src={project.cover} alt="" eager />
        <div className="vendor-hero__shade" />
        <div className="container project-hero__inner">
          <button type="button" className="back-link" style={{ color: 'var(--off-white)' }} onClick={() => navigate('/projects')}>
            <ArrowLeft /> All projects
          </button>
          <div style={{ color: 'rgba(252,250,246,.85)' }}>
            <Breadcrumbs items={[{ label: 'Projects', to: '/projects' }, { label: project.name }]} />
          </div>
          <h1 style={{ color: '#fff', marginTop: 14, fontSize: 'clamp(2.2rem,5vw,3.6rem)' }}>{project.name}</h1>
          <p style={{ color: 'rgba(252,250,246,.85)', marginTop: 8 }}>{project.propertyType} · {project.bhk} · {project.room} · {project.style}</p>
          <div className="row" style={{ marginTop: 18 }}>
            <button type="button" className="btn btn--light btn--sm" onClick={() => setEdit(true)}><Pencil /> Edit project</button>
            <button type="button" className="btn btn--ghost-light btn--sm" onClick={() => setConfirm(true)}><Trash2 /> Delete</button>
          </div>
        </div>
      </div>

      <div className="container project-body">
        <div>
          <div className="row row--between" style={{ marginBottom: 18 }}>
            <h2>Project items</h2>
            <div className="row">
              {ADD_TABS.map((t) => (
                <button key={t.value} type="button" className="btn btn--outline btn--sm" onClick={() => { setQ(''); setAdder(t.value); }}>
                  <Plus /> {t.label}
                </button>
              ))}
            </div>
          </div>
          {resolved.length === 0 ? (
            <EmptyState icon={Layers} title="This project is empty" text="Add materials, furniture, interior ideas and vendors — or use the + buttons on any card across Veyra." action={<button type="button" className="btn btn--primary" onClick={() => setAdder('material')}><Plus /> Add items</button>} />
          ) : (
            byCat.filter((g) => g.rows.length).map((g) => (
              <div key={g.label} className="project-group">
                <h4>{g.label} <span className="soft small">({g.rows.length})</span></h4>
                {g.rows.map(({ key, qty, item }) => {
                  const isArea = item.priceUnit === 'sq ft';
                  const unit = isArea ? getUnit() : item.priceUnit || 'qty';
                  const est = item.type === 'vendor' ? null : itemEstimate(item, qty);
                  return (
                    <div key={key} className="project-row">
                      <Link to={TYPE_META[item.type].path(item.id)} className="project-row__media"><Media item={item} ratio="1x1" /></Link>
                      <div className="project-row__info">
                        <span className="xsmall soft">{TYPE_META[item.type].label}</span>
                        <Link to={TYPE_META[item.type].path(item.id)}><strong>{item.title}</strong></Link>
                        <span className="xsmall muted">{formatItemPrice(item)}</span>
                      </div>
                      {item.type !== 'vendor' && item.type !== 'palette' ? (
                        <div className="qty">
                          <button type="button" className="icon-btn" onClick={() => updateProjectItemQty(project.id, key, qty - (isArea ? 10 : 1))} aria-label="Decrease"><Minus /></button>
                          <input className="input" type="number" min="1" value={isArea ? fromSqft(qty) : qty} onChange={(e) => updateProjectItemQty(project.id, key, isArea ? Math.round(toSqft(e.target.value)) : e.target.value)} aria-label={`Quantity (${unit})`} />
                          <button type="button" className="icon-btn" onClick={() => updateProjectItemQty(project.id, key, qty + (isArea ? 10 : 1))} aria-label="Increase"><Plus /></button>
                          <span className="xsmall soft">{unit}</span>
                        </div>
                      ) : (
                        <Link to={item.type === 'vendor' ? `/quote?vendor=${item.id}` : '/walls-paint?tab=palettes'} className="btn btn--ghost btn--sm">{item.type === 'vendor' ? <><FileText /> Quote</> : 'View'}</Link>
                      )}
                      <strong className="project-row__est">{est != null ? formatINR(est) : '—'}</strong>
                      <button type="button" className="icon-btn" onClick={() => { removeItemFromProject(project.id, key); toast('Removed from project'); }} aria-label={`Remove ${item.title}`}><X /></button>
                    </div>
                  );
                })}
              </div>
            ))
          )}
        </div>

        <aside className="project-aside">
          <div className="panel">
            <span className="label">Estimated expenses</span>
            <div className="serif" style={{ fontSize: '2.4rem', lineHeight: 1.1 }}>{formatINR(spend)}</div>
            <div className="bar" style={{ margin: '12px 0 8px' }}>
              <div className="bar__fill" style={{ width: `${Math.min(100, (spend / project.budget) * 100)}%`, background: over ? 'var(--danger)' : undefined }} />
            </div>
            <div className="row row--between small">
              <span className={over ? 'text-danger' : 'muted'}>{over ? `${formatCompactINR(spend - project.budget)} over` : `${formatCompactINR(project.budget - spend)} left`}</span>
              <span className="soft">Budget {formatCompactINR(project.budget)}</span>
            </div>
            <div className="breakdown" style={{ marginTop: 18 }}>
              {byCat.filter((g) => !g.label.startsWith('Vendors')).map((g) => {
                const v = g.rows.reduce((s, r) => s + itemEstimate(r.item, r.qty), 0);
                return (
                  <div key={g.label} className="breakdown__row">
                    <span>{g.label.split(' ')[0]}</span>
                    <div className="bar"><div className="bar__fill" style={{ width: `${spend ? (v / spend) * 100 : 0}%` }} /></div>
                    <strong>{formatCompactINR(v)}</strong>
                  </div>
                );
              })}
            </div>
            <Link to="/budget-planner" className="btn btn--outline btn--sm btn--block" style={{ marginTop: 18 }}>Plan in budget planner</Link>
          </div>
          <div className="panel" style={{ marginTop: 16 }}>
            <span className="label">Status</span>
            <select className="select" style={{ marginTop: 8 }} value={project.status} onChange={(e) => { updateProject(project.id, { status: e.target.value }); toast(`Status set to ${e.target.value}`); }}>
              {PROJECT_STATUSES.map((s) => <option key={s}>{s}</option>)}
            </select>
            <span className="label" style={{ display: 'block', marginTop: 18 }}>Colour palette</span>
            <div className="palette-strip" style={{ height: 44, marginTop: 8, borderRadius: 6 }}>
              {(project.palette || []).map((c) => <span key={c} style={{ background: c }} />)}
            </div>
            {project.notes && (
              <>
                <span className="label" style={{ display: 'block', marginTop: 18 }}>Notes</span>
                <p className="small muted" style={{ marginTop: 6 }}>{project.notes}</p>
              </>
            )}
            <dl className="kv" style={{ marginTop: 18 }}>
              <div><dt>Created</dt><dd>{formatDate(project.createdAt)}</dd></div>
              <div><dt>Last edited</dt><dd>{relativeTime(project.updatedAt)}</dd></div>
            </dl>
          </div>
        </aside>
      </div>

      {edit && (
        <ProjectForm open title="Edit project" initial={project} onClose={() => setEdit(false)} onSubmit={(data) => { updateProject(project.id, data); toast('Project updated'); setEdit(false); }} />
      )}
      <Modal
        open={confirm}
        onClose={() => setConfirm(false)}
        title="Delete this project?"
        subtitle={project.name}
        footer={
          <>
            <button type="button" className="btn btn--ghost" onClick={() => setConfirm(false)}>Cancel</button>
            <button type="button" className="btn btn--danger" onClick={() => { deleteProject(project.id); toast('Project deleted'); navigate('/projects'); }}>Delete project</button>
          </>
        }
      >
        <p className="muted">This can't be undone in the demo.</p>
      </Modal>
      <Modal open={Boolean(adder)} onClose={() => setAdder(null)} title="Add to project" subtitle={project.name} wide footer={<button type="button" className="btn btn--primary" onClick={() => setAdder(null)}>Done</button>}>
        <Tabs tabs={ADD_TABS.map((t) => ({ value: t.value, label: t.label }))} value={adder} onChange={(v) => { setAdder(v); setQ(''); }} />
        <div style={{ margin: '16px 0' }}>
          <SearchBar value={q} onChange={setQ} placeholder="Search to add…" />
        </div>
        <div className="add-list">
          {addPool.map((it) => {
            const key = itemKey(it);
            const inside = project.items.some((x) => x.key === key);
            return (
              <div key={key} className={cx('add-row', inside && 'is-added')}>
                <Media item={it} ratio="1x1" />
                <div>
                  <strong>{it.title}</strong>
                  <span className="xsmall soft">{TYPE_META[it.type].label} · {it.type === 'vendor' ? `${it.city}` : formatItemPrice(it)}</span>
                </div>
                <button type="button" className={cx('btn btn--sm', inside ? 'btn--walnut' : 'btn--outline')} onClick={() => (inside ? removeItemFromProject(project.id, key) : addItemToProject(project.id, key, it.priceUnit === 'sq ft' ? 100 : 1))}>
                  {inside ? 'Added' : 'Add'}
                </button>
              </div>
            );
          })}
          {addPool.length === 0 && <p className="muted small">No matches.</p>}
        </div>
      </Modal>
    </div>
  );
}
