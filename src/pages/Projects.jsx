import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, FolderOpen } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import ProjectCard, { projectSpend } from '../components/projects/ProjectCard';
import ProjectForm from '../components/projects/ProjectForm';
import Modal from '../components/common/Modal';
import EmptyState from '../components/common/EmptyState';
import SearchBar from '../components/common/SearchBar';
import { useApp } from '../context/AppContext';
import { PROJECT_STATUSES } from '../data/projects';
import { formatCompactINR } from '../utils/formatCurrency';
import { cx } from '../utils/helpers';

export default function Projects() {
  const { projects, createProject, updateProject, deleteProject, toast } = useApp();
  const navigate = useNavigate();
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [confirm, setConfirm] = useState(null);
  const [status, setStatus] = useState('All');
  const [q, setQ] = useState('');
  const [sort, setSort] = useState('updated');

  const list = useMemo(() => {
    const l = projects.filter((p) => (status === 'All' || p.status === status) && p.name.toLowerCase().includes(q.toLowerCase()));
    const fns = { updated: (a, b) => b.updatedAt.localeCompare(a.updatedAt), created: (a, b) => b.createdAt.localeCompare(a.createdAt), budget: (a, b) => b.budget - a.budget, name: (a, b) => a.name.localeCompare(b.name) };
    return [...l].sort(fns[sort]);
  }, [projects, status, q, sort]);

  const totals = useMemo(() => ({ budget: projects.reduce((s, p) => s + p.budget, 0), spend: projects.reduce((s, p) => s + projectSpend(p), 0), items: projects.reduce((s, p) => s + p.items.length, 0) }), [projects]);

  return (
    <>
      <PageHeader
        eyebrow="My projects"
        title="Your home projects"
        lead="Group designs, materials, furniture and vendors into projects, then track estimated expenses against your budget. Saved in this browser."
        crumbs={[{ label: 'Projects' }]}
        aside={
          <div className="row" style={{ justifyContent: 'flex-end' }}>
            <button type="button" className="btn btn--primary" onClick={() => { setEditing(null); setFormOpen(true); }}>
              <Plus /> New project
            </button>
          </div>
        }
      >
        <div className="budget-kpis" style={{ marginTop: 28 }}>
          <div className="kpi"><span>Projects</span><strong>{projects.length}</strong></div>
          <div className="kpi"><span>Items saved</span><strong>{totals.items}</strong></div>
          <div className="kpi"><span>Combined budget</span><strong>{formatCompactINR(totals.budget)}</strong></div>
          <div className="kpi"><span>Estimated spend</span><strong>{formatCompactINR(totals.spend)}</strong></div>
        </div>
      </PageHeader>
      <section className="section section--tight">
        <div className="container">
          <div className="toolbar">
            <div className="toolbar__left" style={{ flex: '1 1 300px' }}>
              <div style={{ flex: 1, maxWidth: 320 }}>
                <SearchBar value={q} onChange={setQ} placeholder="Search projects" />
              </div>
              <div className="chip-scroll">
                {['All', ...PROJECT_STATUSES].map((s) => (
                  <button key={s} type="button" className={cx('chip', status === s && 'is-active')} onClick={() => setStatus(s)}>{s}</button>
                ))}
              </div>
            </div>
            <select className="select" value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort projects">
              <option value="updated">Last edited</option>
              <option value="created">Newest</option>
              <option value="budget">Budget</option>
              <option value="name">Name</option>
            </select>
          </div>
          {projects.length === 0 ? (
            <EmptyState icon={FolderOpen} title="No projects yet" text="Create a project to start collecting ideas, materials and vendors for a room or your whole home." action={<button type="button" className="btn btn--primary" onClick={() => setFormOpen(true)}><Plus /> Create your first project</button>} />
          ) : list.length === 0 ? (
            <EmptyState title="No projects match" text="Try another status or search term." />
          ) : (
            <div className="grid grid-3">
              {list.map((p) => (
                <ProjectCard key={p.id} project={p} onEdit={(x) => { setEditing(x); setFormOpen(true); }} onDelete={setConfirm} />
              ))}
              <button type="button" className="new-project-tile" onClick={() => { setEditing(null); setFormOpen(true); }}>
                <Plus />
                <span>New project</span>
              </button>
            </div>
          )}
        </div>
      </section>
      {formOpen && (
        <ProjectForm
          open
          title={editing ? 'Edit project' : 'New project'}
          initial={editing || undefined}
          onClose={() => setFormOpen(false)}
          onSubmit={(data) => {
            if (editing) {
              updateProject(editing.id, data);
              toast('Project updated');
              setFormOpen(false);
            } else {
              const id = createProject(data);
              toast('Project created');
              setFormOpen(false);
              navigate(`/projects/${id}`);
            }
          }}
        />
      )}
      <Modal
        open={Boolean(confirm)}
        onClose={() => setConfirm(null)}
        title="Delete project?"
        subtitle={confirm?.name}
        footer={
          <>
            <button type="button" className="btn btn--ghost" onClick={() => setConfirm(null)}>Cancel</button>
            <button type="button" className="btn btn--danger" onClick={() => { deleteProject(confirm.id); toast('Project deleted'); setConfirm(null); }}>Delete</button>
          </>
        }
      >
        <p className="muted">This removes the project and its saved item list from this browser. Your favourites and collections are not affected.</p>
      </Modal>
    </>
  );
}
