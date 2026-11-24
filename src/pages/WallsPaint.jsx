import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Check, X, Heart, ArrowRight, Plus } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import CatalogView from '../components/common/CatalogView';
import ItemCard from '../components/common/ItemCard';
import Tabs from '../components/common/Tabs';
import RoomPreview from '../components/common/RoomPreview';
import EmptyState from '../components/common/EmptyState';
import { getItem, getItems } from '../services/catalog';
import { unique, cx, itemKey } from '../utils/helpers';
import { useApp } from '../context/AppContext';
import { pick } from '../data/images';


const ROOMS = ['Living room', 'Bedroom', 'Dining', 'Office', 'Kitchen'];

export default function WallsPaint() {
  const [params, setParams] = useSearchParams();
  const tab = params.get('tab') || 'finishes';
  return (
    <>
      <PageHeader eyebrow="Walls, paint & feature walls" title="Walls with character" lead="Paint colours and palettes, texture paint, wallpaper, fluted and wooden panels, stone and brick cladding — preview them in a room and match them to floors and furniture." crumbs={[{ label: 'Materials', to: '/materials' }, { label: 'Walls & Paint' }]} image={pick('living', 3)} />
      <div className="container">
        <Tabs
          tabs={[
            { value: 'finishes', label: 'Wall finishes' },
            { value: 'colors', label: 'Paint colours' },
            { value: 'palettes', label: 'Palettes & matching' },
          ]}
          value={tab}
          onChange={(t) => setParams({ tab: t })}
        />
      </div>
      <section className="section section--tight">
        <div className="container">{tab === 'finishes' ? <Finishes /> : tab === 'colors' ? <Colors /> : <Palettes />}</div>
      </section>
    </>
  );
}

function Finishes() {
  const filters = useMemo(() => [{ key: 'group', label: 'Type', options: unique(getItems('wall').map((w) => w.group)), get: (w) => w.group, display: 'chips' }, { key: 'category', label: 'Finish', options: getItems('wall').map((w) => w.category), get: (w) => w.category }], []);
  return <CatalogView items={getItems('wall')} filters={filters} renderItem={(w) => <ItemCard key={w.id} item={w} />} searchPlaceholder="Search panels, wallpaper, cladding" />;
}

function Colors() {
  const FAMILIES = unique(getItems('paint').map((p) => p.family));
  const { toggleFavorite, isFavorite, toast } = useApp();
  const [family, setFamily] = useState('All');
  const [active, setActive] = useState(getItems('paint')[3] || getItems('paint')[0]);
  const [compare, setCompare] = useState(() => [getItems('paint')[3], getItems('paint')[8]].filter(Boolean));
  const [room, setRoom] = useState('Living room');
  const list = family === 'All' ? getItems('paint') : getItems('paint').filter((p) => p.family === family);

  const toggleCompare = (c) =>
    setCompare((cur) => {
      if (cur.some((x) => x.id === c.id)) return cur.filter((x) => x.id !== c.id);
      if (cur.length >= 4) {
        toast('You can compare up to 4 colours', { tone: 'error' });
        return cur;
      }
      return [...cur, c];
    });

  return (
    <div className="paint-layout">
      <div>
        <div className="chip-scroll" style={{ marginBottom: 20 }}>
          {['All', ...FAMILIES].map((f) => (
            <button key={f} type="button" className={cx('chip', family === f && 'is-active')} onClick={() => setFamily(f)}>{f}</button>
          ))}
        </div>
        <div className="paint-grid">
          {list.map((c) => (
            <div key={c.id} className={cx('paint-chip', active.id === c.id && 'is-active')}>
              <button type="button" className="paint-chip__color" style={{ background: c.hex }} onClick={() => setActive(c)} aria-label={`Preview ${c.title}`} />
              <div className="paint-chip__body">
                <Link to={`/walls-paint/${c.id}`}><strong>{c.title}</strong></Link>
                <span>{c.code} · {c.hex}</span>
              </div>
              <div className="paint-chip__actions">
                <button type="button" className={cx('icon-btn', compare.some((x) => x.id === c.id) && 'is-active')} onClick={() => toggleCompare(c)} aria-label={`Compare ${c.title}`} title="Compare">
                  {compare.some((x) => x.id === c.id) ? <Check /> : <Plus />}
                </button>
                <button type="button" className={cx('icon-btn', isFavorite(itemKey(c)) && 'is-active')} onClick={() => toggleFavorite(c)} aria-label={`Save ${c.title}`}>
                  <Heart />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
      <aside className="paint-aside">
        <div className="panel">
          <span className="label">Room preview</span>
          <div className="chip-scroll" style={{ margin: '10px 0 14px' }}>
            {ROOMS.map((r) => (
              <button key={r} type="button" className={cx('chip', room === r && 'is-active')} onClick={() => setRoom(r)}>{r}</button>
            ))}
          </div>
          <RoomPreview room={room} wall={active.hex} floor={{ kind: 'wood', base: '#C49A6C', accent: '#A97F55', planks: true }} caption={`${active.title} · ${active.finish}`} />
          <div className="row row--between" style={{ marginTop: 14 }}>
            <div>
              <strong className="serif" style={{ fontSize: '1.4rem' }}>{active.title}</strong>
              <div className="xsmall soft">{active.family} · LRV {active.lrv} · ₹{active.price}/litre</div>
            </div>
            <Link to={`/walls-paint/${active.id}`} className="btn btn--outline btn--sm">Details</Link>
          </div>
        </div>
        <div className="panel" style={{ marginTop: 16 }}>
          <div className="row row--between">
            <span className="label">Compare colours ({compare.length}/4)</span>
            {compare.length > 0 && <button type="button" className="xsmall" style={{ color: 'var(--walnut)', fontWeight: 600 }} onClick={() => setCompare([])}>Clear</button>}
          </div>
          {compare.length === 0 ? (
            <p className="small muted" style={{ marginTop: 10 }}>Tap + on any colour to compare.</p>
          ) : (
            <div className="compare-swatches">
              {compare.map((c) => (
                <div key={c.id} className="compare-swatch">
                  <div style={{ background: c.hex }}>
                    <button type="button" className="icon-btn icon-btn--solid" onClick={() => toggleCompare(c)} aria-label={`Remove ${c.title}`}>
                      <X />
                    </button>
                  </div>
                  <strong>{c.title}</strong>
                  <span>LRV {c.lrv}</span>
                  <span>{c.finish}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}

function Palettes() {
  const { toggleFavorite, isFavorite, openProjectPicker } = useApp();
  const [active, setActive] = useState(getItems('palette')[0]);
  const [room, setRoom] = useState('Living room');
  const floor = getItem('material', active.floor);
  const furniture = useMemo(() => {
    const wood = active.wood.toLowerCase().split(' ').pop();
    const hits = getItems('furniture').filter((f) => `${f.material} ${f.color}`.toLowerCase().includes(wood));
    return (hits.length >= 3 ? hits : [...hits, ...getItems('furniture').filter((f) => f.group !== 'Decor')]).slice(0, 3);
  }, [active]);

  return (
    <div className="palette-layout">
      <div className="palette-list">
        {getItems('palette').map((p) => (
          <button key={p.id} type="button" className={cx('palette-option', active.id === p.id && 'is-selected')} onClick={() => setActive(p)}>
            <div className="palette-strip">
              {p.colors.map((c) => (
                <span key={c} style={{ background: c }} />
              ))}
            </div>
            <div>
              <strong>{p.name}</strong>
              <span>{p.mood}</span>
            </div>
          </button>
        ))}
      </div>
      <div>
        <div className="panel">
          <div className="row row--between">
            <div>
              <span className="eyebrow eyebrow--plain">Palette</span>
              <h3 style={{ fontSize: '2rem', marginTop: 4 }}>{active.name}</h3>
              <p className="small muted">{active.mood}</p>
            </div>
            <div className="row">
              <button type="button" className={cx('btn btn--sm', isFavorite(itemKey(active)) ? 'btn--walnut' : 'btn--outline')} onClick={() => toggleFavorite(active)}>
                <Heart /> {isFavorite(itemKey(active)) ? 'Combination saved' : 'Save combination'}
              </button>
              <button type="button" className="btn btn--primary btn--sm" onClick={() => openProjectPicker(active)}>Add to project</button>
            </div>
          </div>
          <div className="chip-scroll" style={{ margin: '18px 0 14px' }}>
            {ROOMS.map((r) => (
              <button key={r} type="button" className={cx('chip', room === r && 'is-active')} onClick={() => setRoom(r)}>{r}</button>
            ))}
          </div>
          <RoomPreview room={room} wall={active.colors[0]} accent={active.colors[2]} floor={floor?.texture} caption={`Walls ${active.colors[0]} · accents ${active.colors[2]} · ${floor?.title || ''}`} />
          <div className="palette-hexes">
            {active.colors.map((c, i) => (
              <div key={c}>
                <span style={{ background: c }} />
                <strong>{['Walls', 'Secondary', 'Accent', 'Anchor'][i]}</strong>
                <code>{c}</code>
              </div>
            ))}
          </div>
        </div>
        <h3 style={{ margin: '36px 0 16px' }}>Matches well with</h3>
        {floor ? (
          <div className="grid grid-4">
            <ItemCard item={floor} metaCount={2} />
            {furniture.map((f) => (
              <ItemCard key={f.id} item={f} metaCount={2} ratio="4x3" />
            ))}
          </div>
        ) : (
          <EmptyState title="No matches" />
        )}
        <Link to="/design-studio" className="link-arrow" style={{ marginTop: 28 }}>
          Use this palette in the Design Studio <ArrowRight />
        </Link>
      </div>
    </div>
  );
}
