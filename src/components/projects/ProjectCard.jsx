import { Link } from 'react-router-dom';
import { Pencil, Trash2 } from 'lucide-react';
import Img from '../common/Img';
import { formatCompactINR, itemEstimate } from '../../utils/formatCurrency';
import { getByKey } from '../../services/catalog';
import { relativeTime } from '../../utils/helpers';

export const projectSpend = (p) =>
  p.items.reduce((s, i) => (i.key.startsWith('vendor:') ? s : s + itemEstimate(getByKey(i.key), i.qty)), 0);

export default function ProjectCard({ project, onEdit, onDelete }) {
  const spend = projectSpend(project);
  const pct = project.budget ? Math.min(100, (spend / project.budget) * 100) : 0;
  return (
    <article className="card project-card fade-in">
      <div className="card__media">
        <Link to={`/projects/${project.id}`} tabIndex={-1} aria-label={project.name}>
          <Img src={project.cover} alt={project.name} ratio="16x9" />
        </Link>
        <div className="card__badges">
          <span className="badge badge--dark">{project.status}</span>
        </div>
        {(onEdit || onDelete) && (
          <div className="card__actions">
            {onEdit && (
              <button type="button" className="icon-btn icon-btn--solid" onClick={() => onEdit(project)} aria-label={`Edit ${project.name}`}>
                <Pencil />
              </button>
            )}
            {onDelete && (
              <button type="button" className="icon-btn icon-btn--solid" onClick={() => onDelete(project)} aria-label={`Delete ${project.name}`}>
                <Trash2 />
              </button>
            )}
          </div>
        )}
      </div>
      <div className="card__body">
        <div className="card__kicker">{project.propertyType} · {project.bhk} · {project.room}</div>
        <h3 className="card__title">
          <Link to={`/projects/${project.id}`}>{project.name}</Link>
        </h3>
        <div className="row" style={{ gap: 4 }}>
          {(project.palette || []).map((c) => <span key={c} className="dot" style={{ background: c }} />)}
          <span className="xsmall soft" style={{ marginLeft: 8 }}>{project.style} · {project.items.length} items</span>
        </div>
        <div style={{ marginTop: 8 }}>
          <div className="row row--between xsmall">
            <span>Estimated {formatCompactINR(spend)}</span>
            <span className="soft">Budget {formatCompactINR(project.budget)}</span>
          </div>
          <div className="bar" style={{ marginTop: 6 }}>
            <div className="bar__fill" style={{ width: `${pct}%`, background: spend > project.budget ? 'var(--danger)' : undefined }} />
          </div>
        </div>
        <div className="card__footer">
          <span className="xsmall soft">Edited {relativeTime(project.updatedAt)}</span>
          <Link to={`/projects/${project.id}`} className="btn btn--outline btn--sm">Open</Link>
        </div>
      </div>
    </article>
  );
}
