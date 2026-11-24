import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, X, ArrowRight, TrendingUp } from 'lucide-react';
import Media from '../common/Media';
import Img from '../common/Img';
import { search, SEARCH_GROUPS, POPULAR_SEARCHES, TYPE_META } from '../../services/catalog';

export const resultPath = (item) => (item.type === 'room' ? `/rooms/${item.slug}` : TYPE_META[item.type]?.path(item.id) || '/');

export default function SearchOverlay({ onClose }) {
  const [q, setQ] = useState('');
  const [focus, setFocus] = useState(-1);
  const navigate = useNavigate();
  const inputRef = useRef(null);

  useEffect(() => {
    inputRef.current?.focus();
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener('keydown', onKey);
    };
  }, [onClose]);

  const results = useMemo(() => search(q, { limitPerGroup: 3 }).slice(0, 9), [q]);
  const total = useMemo(() => (q ? search(q).length : 0), [q]);
  const label = (g) => SEARCH_GROUPS.find((x) => x.key === g)?.label || g;

  const submit = (e) => {
    e.preventDefault();
    if (focus >= 0 && results[focus]) navigate(resultPath(results[focus].item));
    else if (q.trim()) navigate(`/search?q=${encodeURIComponent(q.trim())}`);
  };

  const onKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setFocus((f) => Math.min(f + 1, results.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setFocus((f) => Math.max(f - 1, -1));
    }
  };

  return (
    <div className="search-overlay" role="dialog" aria-modal="true" aria-label="Search Veyra">
      <div className="container">
        <form className="search-overlay__bar" onSubmit={submit}>
          <Search />
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setFocus(-1);
            }}
            onKeyDown={onKeyDown}
            placeholder="Search interiors, kitchens, marble, vendors…"
            aria-label="Search"
          />
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close search">
            <X />
          </button>
        </form>
        <div className="search-suggest">
          <div>
            <span className="eyebrow">Popular searches</span>
            <div className="tag-list" style={{ marginTop: 16 }}>
              {POPULAR_SEARCHES.map((s) => (
                <button key={s} type="button" className="chip" onClick={() => setQ(s)}>
                  <TrendingUp /> {s}
                </button>
              ))}
            </div>
            <span className="eyebrow" style={{ marginTop: 32 }}>Browse</span>
            <div className="search-browse">
              {[['Interiors', '/interiors'], ['Modular kitchens', '/modular-kitchen'], ['Materials', '/materials'], ['Furniture', '/furniture'], ['Vendors', '/vendors'], ['Ready solutions', '/ready-solutions']].map(([l, to]) => (
                <Link key={l} to={to} className="link-arrow" style={{ borderBottom: 0 }}>
                  {l} <ArrowRight />
                </Link>
              ))}
            </div>
          </div>
          <div>
            {!q ? (
              <p className="muted serif italic" style={{ fontSize: '1.4rem' }}>Start typing — results appear as you go. Use ↑ ↓ and Enter to jump.</p>
            ) : results.length === 0 ? (
              <p className="muted">No matches for “{q}”. Try “marble”, “L-shaped” or a city like “Pune”.</p>
            ) : (
              <>
                <div className="row row--between" style={{ marginBottom: 10 }}>
                  <span className="eyebrow eyebrow--plain">Top matches</span>
                  <Link to={`/search?q=${encodeURIComponent(q)}`} className="link-arrow">
                    All {total} results <ArrowRight />
                  </Link>
                </div>
                {results.map(({ item, group }, i) => (
                  <Link key={`${item.type}-${item.id}`} to={resultPath(item)} className={`suggest-item ${focus === i ? 'is-focused' : ''}`}>
                    {item.type === 'room' ? <Img src={item.image} alt="" /> : <Media item={item} ratio="1x1" className="" />}
                    <div>
                      <div className="suggest-item__title">{item.title}</div>
                      <div className="suggest-item__type">{label(group)}</div>
                    </div>
                  </Link>
                ))}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
