import { Link } from 'react-router-dom';
import { FolderPlus } from 'lucide-react';
import Media from './Media';
import SaveButton from './SaveButton';
import { TYPE_META } from '../../services/catalog';
import { formatItemPrice } from '../../utils/formatCurrency';
import { useApp } from '../../context/AppContext';
import { formatArea } from '../../utils/units';

/** Per-type key facts shown on cards and detail pages */
export function metaFor(item) {
  switch (item.type) {
    case 'interior':
      return [['Room', item.room], ['Style', item.style], ['Category', item.subcategory], ['Area', `~${formatArea(item.area)}`]];
    case 'kitchen':
      return [['Layout', item.layout], ['Style', item.style], ['Finish', item.finish], ['Size', item.size ? formatArea(item.size) : item.sizeLabel], ['Counter', item.countertop], ['Storage', item.storage.slice(0, 2).join(', ')]];
    case 'wardrobe':
      return [['Type', item.wardrobeType], ['Style', item.style], ['Finish', item.finish], ['Size', item.dimensions], ['Storage', item.internal.slice(0, 2).join(', ')], ['Options', item.customization.slice(0, 2).join(', ')]];
    case 'material':
      return [['Type', item.category], ['Finish', item.finish], ['Colour', item.color], ['Size', item.size], ['Use', item.applications.slice(0, 2).join(', ')]];
    case 'wall':
      return [['Category', item.category], ['Group', item.group], ['Rooms', item.rooms.join(', ')]];
    case 'paint':
      return [['Family', item.family], ['Code', item.code], ['Finish', item.finish], ['LRV', item.lrv]];
    case 'ceiling':
      return [['Type', 'False ceiling'], ['Room', item.room]];
    case 'light':
      return [['Type', item.category], ['Style', item.style], ['Colour temp', item.colorTemp], ['Use', item.usage]];
    case 'door':
      return [['Range', item.group], ['Style', item.style], ['Material', item.material], ['Size', item.dimensions]];
    case 'furniture':
      return [['Category', item.category], ['Material', item.material], ['Colour', item.color], ['Size', item.dimensions]];
    case 'package':
      return [['Style', item.style], ['Rooms', item.rooms.join(', ')]];
    default:
      return [];
  }
}

const kickerFor = (item) =>
  ({
    interior: item.group,
    kitchen: `${item.layout} kitchen`,
    wardrobe: 'Wardrobe',
    material: item.materialType,
    wall: item.group,
    paint: item.family,
    ceiling: item.room,
    light: item.category,
    door: item.group,
    furniture: item.category,
    package: 'Ready solution',
  })[item.type] || TYPE_META[item.type]?.label;

export default function ItemCard({ item, metaCount = 4, ratio = '4x3', showProject = true }) {
  const { openProjectPicker } = useApp();
  const to = TYPE_META[item.type]?.path(item.id) || '#';
  const meta = metaFor(item).slice(0, metaCount);
  return (
    <article className="card fade-in">
      <div className="card__media">
        <Link to={to} aria-label={item.title} tabIndex={-1}>
          <Media item={item} ratio={ratio} />
        </Link>
        <div className="card__actions">
          {showProject && (
            <button
              type="button"
              className="icon-btn icon-btn--solid"
              aria-label={`Add ${item.title} to a project`}
              onClick={(e) => {
                e.preventDefault();
                openProjectPicker(item);
              }}
            >
              <FolderPlus />
            </button>
          )}
          <SaveButton item={item} />
        </div>
      </div>
      <div className="card__body">
        <div className="card__kicker">{kickerFor(item)}</div>
        <h3 className="card__title">
          <Link to={to}>{item.title}</Link>
        </h3>
        {meta.length > 0 && (
          <dl className="card__meta">
            {meta.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd title={String(v)}>{v}</dd>
              </div>
            ))}
          </dl>
        )}
        <div className="card__footer">
          <span className="price">
            {formatItemPrice(item)}
            {item.type === 'kitchen' || item.type === 'interior' || item.type === 'wardrobe' ? <small> est.</small> : null}
          </span>
          <Link to={to} className="link-arrow" style={{ borderBottom: 0, paddingBottom: 0 }}>
            Details
          </Link>
        </div>
      </div>
    </article>
  );
}
