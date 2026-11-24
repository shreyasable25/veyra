import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import SearchBar from '../components/common/SearchBar';
import EmptyState from '../components/common/EmptyState';
import Img from '../components/common/Img';
import { SkeletonGrid } from '../components/common/Skeleton';
import { renderAny } from './Favorites';
import { search, SEARCH_GROUPS, POPULAR_SEARCHES, simulateLoad } from '../services/catalog';
import { cx } from '../utils/helpers';

export default function SearchResults() {
  const [params, setParams] = useSearchParams();
  const q = params.get('q') || '';
  const group = params.get('in') || 'all';
  const [input, setInput] = useState(q);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setInput(q);
    setLoading(true);
    let alive = true;
    simulateLoad(300).then(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [q]);

  const results = useMemo(() => search(q), [q]);
  const counts = useMemo(() => results.reduce((m, r) => ({ ...m, [r.group]: (m[r.group] || 0) + 1 }), {}), [results]);
  const grouped = useMemo(() => SEARCH_GROUPS.map((g) => ({ ...g, rows: results.filter((r) => r.group === g.key) })).filter((g) => g.rows.length && (group === 'all' || g.key === group)), [results, group]);

  const submit = (value) => setParams(value.trim() ? { q: value.trim() } : {});

  return (
    <>
      <PageHeader eyebrow="Search" title={q ? `Results for “${q}”` : 'Search Veyra'} lead={q ? `${results.length} results across ${Object.keys(counts).length} categories` : 'Search interiors, rooms, kitchens, wardrobes, tiles, marble, flooring, furniture, lighting, decor, vendors and packages.'} crumbs={[{ label: 'Search' }]}>
        <div style={{ maxWidth: 640, marginTop: 24 }}>
          <SearchBar value={input} onChange={setInput} onSubmit={submit} placeholder="Search everything" autoFocus={!q} />
        </div>
      </PageHeader>
      <section className="section section--tight">
        <div className="container">
          {!q ? (
            <div>
              <span className="label">Suggestions</span>
              <div className="tag-list" style={{ marginTop: 12 }}>
                {POPULAR_SEARCHES.map((s) => (
                  <button key={s} type="button" className="chip" onClick={() => submit(s)}>{s}</button>
                ))}
              </div>
            </div>
          ) : loading ? (
            <SkeletonGrid count={6} className="grid grid-3" />
          ) : results.length === 0 ? (
            <EmptyState
              title={`No results for “${q}”`}
              text="Check the spelling or try a broader term."
              action={
                <div className="tag-list" style={{ justifyContent: 'center' }}>
                  {POPULAR_SEARCHES.slice(0, 5).map((s) => (
                    <button key={s} type="button" className="chip" onClick={() => submit(s)}>{s}</button>
                  ))}
                </div>
              }
            />
          ) : (
            <>
              <div className="chip-scroll" style={{ marginBottom: 32 }}>
                <button type="button" className={cx('chip', group === 'all' && 'is-active')} onClick={() => setParams({ q })}>All ({results.length})</button>
                {SEARCH_GROUPS.filter((g) => counts[g.key]).map((g) => (
                  <button key={g.key} type="button" className={cx('chip', group === g.key && 'is-active')} onClick={() => setParams({ q, in: g.key })}>{g.label} ({counts[g.key]})</button>
                ))}
              </div>
              {grouped.map((g) => (
                <div key={g.key} className="search-group">
                  <div className="row row--between" style={{ marginBottom: 18 }}>
                    <h2 style={{ fontSize: '1.9rem' }}>{g.label} <span className="soft small">({g.rows.length})</span></h2>
                    {group === 'all' && g.rows.length > 3 && (
                      <button type="button" className="link-arrow" onClick={() => setParams({ q, in: g.key })}>See all <ArrowRight /></button>
                    )}
                  </div>
                  <div className="grid grid-3">
                    {(group === 'all' ? g.rows.slice(0, 3) : g.rows).map(({ item }) =>
                      item.type === 'room' ? (
                        <Link key={item.slug} to={`/rooms/${item.slug}`} className="tile" style={{ aspectRatio: '4/3' }}>
                          <Img src={item.image} alt={item.name} />
                          <div className="tile__content">
                            <div className="tile__title">{item.name}</div>
                            <div className="tile__sub">{item.styles.join(' · ')}</div>
                          </div>
                        </Link>
                      ) : (
                        renderAny(item)
                      ),
                    )}
                  </div>
                </div>
              ))}
            </>
          )}
        </div>
      </section>
    </>
  );
}
