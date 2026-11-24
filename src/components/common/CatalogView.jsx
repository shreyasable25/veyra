import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, X } from 'lucide-react';
import FilterPanel from './FilterPanel';
import SearchBar from './SearchBar';
import EmptyState from './EmptyState';
import { SkeletonGrid } from './Skeleton';
import { simulateLoad } from '../../services/catalog';
import { itemEstimate } from '../../utils/formatCurrency';

export const PRICE_SORTS = [
  { value: 'popular', label: 'Most popular', fn: (a, b) => (b.popularity || 0) - (a.popularity || 0) },
  { value: 'price-asc', label: 'Price: low to high', fn: (a, b) => itemEstimate(a, 1) - itemEstimate(b, 1) },
  { value: 'price-desc', label: 'Price: high to low', fn: (a, b) => itemEstimate(b, 1) - itemEstimate(a, 1) },
  { value: 'name', label: 'Name: A–Z', fn: (a, b) => a.title.localeCompare(b.title) },
];

const toArray = (v) => (Array.isArray(v) ? v : v == null ? [] : [v]);

/**
 * Generic, filterable catalogue: sidebar filters + search + sort + grid.
 * filters: [{ key, label, options, get: item => value | value[], display }]
 */
export default function CatalogView({
  items,
  filters,
  sorts = PRICE_SORTS,
  renderItem,
  searchPlaceholder = 'Search this catalogue',
  gridClass = 'grid grid-3 catalog-grid',
  pageSize = 12,
  emptyText = 'Try removing a filter or searching for something broader.',
  searchFields = (i) => [i.title, i.category, i.style, i.description].join(' '),
}) {
  const [params] = useSearchParams();
  const paramKey = params.toString();

  const initialValues = useMemo(() => {
    const v = {};
    filters.forEach((f) => {
      const p = params.getAll(f.key);
      if (p.length) v[f.key] = p;
    });
    return v;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paramKey]);

  const [values, setValues] = useState(initialValues);
  const [query, setQuery] = useState(params.get('q') || '');
  const [sort, setSort] = useState(sorts[0].value);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [visible, setVisible] = useState(pageSize);

  useEffect(() => {
    setValues(initialValues);
    setQuery(params.get('q') || '');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialValues]);

  useEffect(() => {
    let alive = true;
    simulateLoad(380).then(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => setVisible(pageSize), [values, query, sort, pageSize]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = items.filter((item) => {
      for (const f of filters) {
        const selected = values[f.key];
        if (!selected?.length) continue;
        if (f.test) {
          if (!selected.some((s) => f.test(item, s))) return false;
        } else {
          const val = toArray(f.get(item));
          if (!selected.some((s) => val.includes(s))) return false;
        }
      }
      if (q && !q.split(/\s+/).every((t) => searchFields(item).toLowerCase().includes(t))) return false;
      return true;
    });
    const sorter = sorts.find((s) => s.value === sort)?.fn;
    return sorter ? [...list].sort(sorter) : list;
  }, [items, filters, values, query, sort, sorts, searchFields]);

  const groups = useMemo(
    () =>
      filters.map((f) => {
        const counts = {};
        if (!f.test) items.forEach((i) => toArray(f.get(i)).forEach((v) => (counts[v] = (counts[v] || 0) + 1)));
        return { ...f, counts: f.display === 'chips' || f.test ? undefined : counts };
      }),
    [filters, items],
  );

  const toggle = (key, value) =>
    setValues((v) => {
      const cur = v[key] || [];
      return { ...v, [key]: cur.includes(value) ? cur.filter((x) => x !== value) : [...cur, value] };
    });
  const clear = () => {
    setValues({});
    setQuery('');
  };

  const active = Object.entries(values).flatMap(([k, vs]) => vs.map((v) => ({ k, v, label: filters.find((f) => f.key === k)?.optionLabel?.(v) || v })));

  return (
    <div className="catalog">
      <FilterPanel groups={groups} values={values} onToggle={toggle} onClear={clear} open={open} onClose={() => setOpen(false)} resultCount={filtered.length} />
      <div>
        <div className="toolbar">
          <div className="toolbar__left" style={{ flex: '1 1 280px' }}>
            <div style={{ flex: 1, maxWidth: 380 }}>
              <SearchBar value={query} onChange={setQuery} placeholder={searchPlaceholder} />
            </div>
            <button type="button" className="btn btn--outline btn--sm filter-toggle" onClick={() => setOpen(true)}>
              <SlidersHorizontal /> Filters{active.length ? ` (${active.length})` : ''}
            </button>
          </div>
          <div className="row">
            <span className="small muted">{filtered.length} results</span>
            <select className="select" value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort results">
              {sorts.map((s) => (
                <option key={s.value} value={s.value}>{s.label}</option>
              ))}
            </select>
          </div>
        </div>
        {active.length > 0 && (
          <div className="active-filters">
            {active.map(({ k, v, label }) => (
              <button key={k + v} type="button" className="chip" onClick={() => toggle(k, v)}>
                {label} <X />
              </button>
            ))}
            <button type="button" className="chip" onClick={clear} style={{ background: 'transparent' }}>
              Clear all
            </button>
          </div>
        )}
        {loading ? (
          <SkeletonGrid count={6} className={gridClass} />
        ) : filtered.length === 0 ? (
          <EmptyState title="Nothing matches yet" text={emptyText} action={<button type="button" className="btn btn--outline" onClick={clear}>Reset filters</button>} />
        ) : (
          <>
            <div className={gridClass}>{filtered.slice(0, visible).map(renderItem)}</div>
            {visible < filtered.length && (
              <div style={{ textAlign: 'center', marginTop: 40 }}>
                <button type="button" className="btn btn--outline" onClick={() => setVisible((v) => v + pageSize)}>
                  Load more · {filtered.length - visible} remaining
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
