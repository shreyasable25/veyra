import { X } from 'lucide-react';
import { cx } from '../../utils/helpers';

/**
 * Declarative filter sidebar.
 * groups: [{ key, label, options: [string | {value,label}], display: 'check' | 'chips', counts }]
 * values: { [key]: string[] }
 */
export default function FilterPanel({ groups, values, onToggle, onClear, open, onClose, resultCount }) {
  const activeCount = Object.values(values).reduce((n, v) => n + v.length, 0);
  return (
    <>
      {open && <div className="scrim" onClick={onClose} />}
      <aside className={cx('filter-panel', open && 'is-open')} aria-label="Filters">
        <div className="filter-panel__head">
          <h3>Filters</h3>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close filters">
            <X />
          </button>
        </div>
        <div className="row row--between">
          <span className="label">Refine{activeCount ? ` · ${activeCount}` : ''}</span>
          {activeCount > 0 && (
            <button type="button" className="small" style={{ color: 'var(--walnut)', fontWeight: 600 }} onClick={onClear}>
              Clear all
            </button>
          )}
        </div>
        {groups.map((g) => (
          <div className="filter-group" key={g.key}>
            <h4>{g.label}</h4>
            <div className={cx('filter-group__opts', g.display === 'chips' && 'filter-group__opts--chips')}>
              {g.options.map((o) => {
                const value = typeof o === 'string' ? o : o.value;
                const label = typeof o === 'string' ? o : o.label;
                const checked = (values[g.key] || []).includes(value);
                const count = g.counts?.[value];
                if (g.display === 'chips') {
                  return (
                    <button key={value} type="button" className={cx('chip', checked && 'is-active')} onClick={() => onToggle(g.key, value)} aria-pressed={checked}>
                      {g.swatch && <span className="mini-swatch" style={{ background: g.swatch[value] }} />}
                      {label}
                    </button>
                  );
                }
                return (
                  <label key={value} className="checkbox">
                    <input type="checkbox" checked={checked} onChange={() => onToggle(g.key, value)} />
                    <span>{label}</span>
                    {count != null && <span className="filter-count">{count}</span>}
                  </label>
                );
              })}
            </div>
          </div>
        ))}
        <button type="button" className="btn btn--primary btn--block filter-apply" onClick={onClose}>
          Show {resultCount} results
        </button>
      </aside>
    </>
  );
}
