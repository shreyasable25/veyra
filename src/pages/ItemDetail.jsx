import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Bookmark, FolderPlus, FileText, Scale, Check, Share2 } from 'lucide-react';
import Breadcrumbs from '../components/common/Breadcrumbs';
import Img from '../components/common/Img';
import Texture from '../components/common/Texture';
import RoomPreview from '../components/common/RoomPreview';
import SaveButton from '../components/common/SaveButton';
import ItemCard, { metaFor } from '../components/common/ItemCard';
import EmptyState from '../components/common/EmptyState';
import { getItem, getItems, TYPE_META } from '../services/catalog';
import useDocumentTitle from '../utils/useDocumentTitle';
import { useApp } from '../context/AppContext';
import { formatItemPrice, formatINR } from '../utils/formatCurrency';
import { itemKey, cx } from '../utils/helpers';
import { getUnit, toSqft } from '../utils/units';

const QUOTE_SERVICE = {
  interior: 'Interior designers', kitchen: 'Modular kitchen manufacturers', wardrobe: 'Wardrobe manufacturers', material: 'Flooring contractors',
  wall: 'Painting contractors', paint: 'Painting contractors', ceiling: 'False ceiling contractors', light: 'Electrical contractors',
  door: 'Door manufacturers', furniture: 'Furniture stores',
};

const PREVIEW_ROOMS = ['Living room', 'Bedroom', 'Kitchen', 'Bathroom', 'Dining'];

export default function ItemDetail({ type, types }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addRecent, openCollectionPicker, openProjectPicker, toast } = useApp();
  const item = useMemo(() => {
    for (const t of types || [type]) {
      const found = getItem(t, id);
      if (found) return found;
    }
    return null;
  }, [id, type, types]);

  const [activeImg, setActiveImg] = useState(0);
  useDocumentTitle(item?.title || 'Not found');
  const [previewRoom, setPreviewRoom] = useState('Living room');
  const [area, setArea] = useState(150);

  useEffect(() => {
    setActiveImg(0);
    if (item) {
      addRecent(itemKey(item));
      if (item.applications) setPreviewRoom(PREVIEW_ROOMS.find((r) => item.applications.some((a) => a.toLowerCase().startsWith(r.toLowerCase().slice(0, 4)))) || 'Living room');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [item?.id]);

  const related = useMemo(() => {
    if (!item) return [];
    const pool = getItems(item.type).filter((x) => x.id !== item.id);
    const same = pool.filter((x) => (x.category && x.category === item.category) || (x.room && x.room === item.room) || (x.style && x.style === item.style) || (x.materialType && x.materialType === item.materialType));
    return [...same, ...pool].filter((x, i, arr) => arr.indexOf(x) === i).slice(0, 4);
  }, [item]);

  if (!item) {
    return (
      <div className="container" style={{ paddingTop: 'calc(var(--nav-h) + 60px)', paddingBottom: 80 }}>
        <EmptyState title="We couldn't find that item" text="It may have been removed from the demo catalogue." action={<button type="button" className="btn btn--primary" onClick={() => navigate(-1)}>Go back</button>} />
      </div>
    );
  }

  const meta = TYPE_META[item.type];
  const gallery = item.gallery || (item.image ? [item.image] : []);
  const isSurface = ['material', 'wall', 'paint'].includes(item.type);
  const perSqft = item.priceUnit === 'sq ft';
  const service = QUOTE_SERVICE[item.type];

  const lists = [
    item.features && ['Design highlights', item.features],
    item.storage && ['Storage features', item.storage],
    item.appliances && ['Appliance integration', item.appliances],
    item.internal && ['Internal organisation', item.internal],
    item.customization && ['Customisation options', item.customization],
    item.applications && ['Areas of application', item.applications],
  ].filter(Boolean);

  const facts = [
    ...metaFor(item),
    ...(item.countertop && item.type === 'kitchen' ? [['Backsplash', item.backsplash], ['Colour', item.color]] : []),
    ...(item.delivery ? [['Delivery', item.delivery]] : []),
    ...(item.sizeClass ? [['Format', item.sizeClass]] : []),
  ].filter(([, v], i, arr) => v != null && arr.findIndex(([k]) => k === arr[i][0]) === i);

  return (
    <div className="detail">
      <div className="container" style={{ paddingTop: 'calc(var(--nav-h) + 28px)' }}>
        <button type="button" className="back-link" onClick={() => navigate(-1)}>
          <ArrowLeft /> Back
        </button>
        <Breadcrumbs items={[meta.section, { label: item.title }]} />

        <div className="detail__grid">
          <div className="detail__media">
            {isSurface ? (
              <>
                {item.type === 'paint' ? (
                  <div className="detail__swatch" style={{ background: item.hex }} />
                ) : (
                  <Texture texture={{ ...item.texture, finish: item.finish }} className="detail__swatch" />
                )}
                <div className="panel" style={{ marginTop: 16 }}>
                  <div className="row row--between" style={{ marginBottom: 12 }}>
                    <span className="label">Room preview</span>
                    <div className="chip-scroll">
                      {PREVIEW_ROOMS.map((r) => (
                        <button key={r} type="button" className={cx('chip', previewRoom === r && 'is-active')} onClick={() => setPreviewRoom(r)} style={{ height: 30 }}>{r}</button>
                      ))}
                    </div>
                  </div>
                  {item.type === 'material' ? (
                    <RoomPreview room={previewRoom} floor={item.texture} />
                  ) : item.type === 'paint' ? (
                    <RoomPreview room={previewRoom} wall={item.hex} floor={{ kind: 'wood', base: '#C49A6C', accent: '#A97F55', planks: true }} />
                  ) : (
                    <RoomPreview room={previewRoom} wallTexture={item.texture} floor={{ kind: 'wood', base: '#C49A6C', accent: '#A97F55', planks: true }} />
                  )}
                  <p className="xsmall soft" style={{ marginTop: 8 }}>Stylised preview for visual reference only.</p>
                </div>
              </>
            ) : item.type === 'palette' ? null : (
              <>
                <Img src={gallery[activeImg]} alt={item.title} ratio="4x3" className="detail__main-img" eager />
                {gallery.length > 1 && (
                  <div className="detail__thumbs">
                    {gallery.map((g, i) => (
                      <button key={g + i} type="button" className={cx(i === activeImg && 'is-active')} onClick={() => setActiveImg(i)} aria-label={`Image ${i + 1}`}>
                        <Img src={g} alt="" ratio="4x3" />
                      </button>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>

          <div className="detail__info">
            <span className="eyebrow">{meta.label}</span>
            <h1 className="detail__title">{item.title}</h1>
            {item.subtitle && <p className="muted">{item.subtitle}</p>}
            <div className="detail__price">
              {formatItemPrice(item)}
              {['interior', 'kitchen', 'wardrobe', 'ceiling'].includes(item.type) && <span className="small soft"> · estimated range</span>}
            </div>
            {item.palette && (
              <div className="row" style={{ gap: 6, marginTop: 10 }}>
                {item.palette.map((c) => (
                  <span key={c} className="dot" style={{ background: c }} title={c} />
                ))}
              </div>
            )}
            <p className="detail__desc">{item.description}</p>

            <dl className="kv" style={{ marginTop: 24 }}>
              {facts.map(([k, v]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>{String(v)}</dd>
                </div>
              ))}
            </dl>

            {perSqft && (
              <div className="calc">
                <label className="label" htmlFor="area">Quick estimate · area in {getUnit()}</label>
                <div className="row" style={{ flexWrap: 'nowrap' }}>
                  <input id="area" className="input" type="number" min="1" value={area} onChange={(e) => setArea(Math.max(0, Number(e.target.value)))} style={{ maxWidth: 140 }} />
                  <div>
                    <strong style={{ fontSize: 18 }}>{formatINR(item.priceMin * toSqft(area))} – {formatINR(item.priceMax * toSqft(area))}</strong>
                    <div className="xsmall soft">Supply only, add ~10% wastage</div>
                  </div>
                </div>
              </div>
            )}

            <div className="detail__actions">
              <SaveButton item={item} withLabel />
              <button type="button" className="btn btn--outline" onClick={() => openCollectionPicker(item)}>
                <Bookmark /> Collection
              </button>
              <button type="button" className="btn btn--primary" onClick={() => openProjectPicker(item)}>
                <FolderPlus /> Add to project
              </button>
            </div>
            <div className="detail__actions" style={{ marginTop: 10 }}>
              {service && (
                <Link to={`/quote?service=${encodeURIComponent(service)}&work=${encodeURIComponent(item.title)}`} className="btn btn--ghost">
                  <FileText /> Request a quote
                </Link>
              )}
              {item.compareId && (
                <Link to={`/compare?ids=${item.compareId}`} className="btn btn--ghost">
                  <Scale /> Compare
                </Link>
              )}
              <button
                type="button"
                className="btn btn--ghost"
                onClick={() => {
                  navigator.clipboard?.writeText(window.location.href).catch(() => {});
                  toast('Link copied to clipboard');
                }}
              >
                <Share2 /> Share
              </button>
            </div>

            {lists.map(([title, list]) => (
              <div key={title} style={{ marginTop: 28 }}>
                <h4 style={{ marginBottom: 12 }}>{title}</h4>
                <ul className="check-list">
                  {list.map((x) => (
                    <li key={x}>
                      <Check /> {x}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
            {item.type !== 'paint' && <p className="demo-note" style={{ marginTop: 28 }}>Prices and specifications are mock data for this prototype and will vary by city, site and vendor.</p>}
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section className="section section--paper" style={{ marginTop: 80 }}>
          <div className="container">
            <div className="section-head">
              <div>
                <span className="eyebrow">You may also like</span>
                <h2 style={{ marginTop: 12 }}>More {meta.plural.toLowerCase()}</h2>
              </div>
              <Link to={meta.section.to} className="link-arrow">View all</Link>
            </div>
            <div className="grid grid-4">
              {related.map((r) => (
                <ItemCard key={r.id} item={r} metaCount={2} />
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
