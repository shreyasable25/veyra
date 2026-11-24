import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Shirt, Layers, Archive, Footprints, Gem, Glasses, Scan, WashingMachine, ArrowUpToLine, MoveVertical, ArrowRight } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import CatalogView from '../components/common/CatalogView';
import ItemCard from '../components/common/ItemCard';
import SectionHead from '../components/common/SectionHead';
import Texture from '../components/common/Texture';
import Img from '../components/common/Img';
import { WARDROBE_OPTIONS, STORAGE_SOLUTIONS } from '../data/wardrobes';
import { pick } from '../data/images';
import { budgetBands } from '../utils/filters';
import { formatCompactINR } from '../utils/formatCurrency';
import { getItems } from '../services/catalog';

const INTERNAL_ICONS = { 'Hanging sections': Shirt, 'Double hanging': Shirt, Drawers: Archive, Shelves: Layers, 'Shoe storage': Footprints, 'Jewellery trays': Gem, 'Accessory organizers': Glasses, 'Pull-out mirrors': Scan, 'Laundry storage': WashingMachine, 'Loft storage': ArrowUpToLine, 'Soft-close drawers': MoveVertical };

const FINISH_TEX = {
  Laminate: { kind: 'plain', base: '#D9CFC0', accent: '#CBBFAE' },
  Acrylic: { kind: 'plain', base: '#F1EEE8', accent: '#FFFFFF', gloss: true },
  Veneer: { kind: 'wood', base: '#A27B56', accent: '#8A6544' },
  PU: { kind: 'plain', base: '#9AA58A', accent: '#8C9879' },
  Glass: { kind: 'plain', base: '#C8D0CC', accent: '#B8C2BE', gloss: true },
  Mirror: { kind: 'plain', base: '#D9DEDF', accent: '#FFFFFF', gloss: true },
  'Wooden finish': { kind: 'wood', base: '#6B4A33', accent: '#4E3524' },
  'Textured finish': { kind: 'linen', base: '#E3D9C9', accent: '#C9BBA5' },
};

export default function Wardrobes() {
  const filters = useMemo(
    () => [
      { key: 'type', label: 'Wardrobe type', options: WARDROBE_OPTIONS.type, get: (w) => w.wardrobeType },
      { key: 'style', label: 'Style', options: WARDROBE_OPTIONS.style, get: (w) => w.style, display: 'chips' },
      { key: 'finish', label: 'Finish', options: WARDROBE_OPTIONS.finish, get: (w) => w.finish },
      { key: 'internal', label: 'Internal organisation', options: WARDROBE_OPTIONS.internal, get: (w) => w.internal },
      budgetBands([[0, 80000, 'Under ₹80K'], [80000, 150000, '₹80K – ₹1.5L'], [150000, Infinity, '₹1.5L+']]),
    ],
    [],
  );
  return (
    <>
      <PageHeader eyebrow="Wardrobe & storage solutions" title="Wardrobes, made to measure" lead="Thirteen wardrobe types with internal layouts, finishes, dimensions and indicative pricing — plus storage ideas for every corner." crumbs={[{ label: 'Interiors', to: '/interiors' }, { label: 'Wardrobes' }]} image={pick('wardrobe', 0)} />
      <section className="section section--tight">
        <div className="container">
          <CatalogView items={getItems('wardrobe')} filters={filters} renderItem={(w) => <ItemCard key={w.id} item={w} metaCount={6} ratio="4x3" />} searchPlaceholder="Search wardrobes" searchFields={(w) => `${w.title} ${w.style} ${w.finish} ${w.internal.join(' ')}`} />
        </div>
      </section>
      <section className="section section--paper">
        <div className="container">
          <SectionHead eyebrow="Internal organisation" title="Plan the inside first." lead="Good wardrobes are designed from the inside out. Mix these modules to suit how you dress." />
          <div className="feature-grid">
            {WARDROBE_OPTIONS.internal.map((x) => {
              const Icon = INTERNAL_ICONS[x] || Layers;
              return (
                <Link key={x} to={`/wardrobes?internal=${encodeURIComponent(x)}`} className="feature-tile">
                  <Icon />
                  <strong>{x}</strong>
                  <span className="xsmall soft">See wardrobes with this →</span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>
      <section className="section">
        <div className="container">
          <SectionHead eyebrow="Materials & finishes" title="Shutter finishes" />
          <div className="finish-row">
            {WARDROBE_OPTIONS.finish.map((f) => (
              <Link key={f} to={`/wardrobes?finish=${encodeURIComponent(f)}`} className="finish-chip">
                <Texture texture={FINISH_TEX[f]} ratio="3x4" />
                <span>{f}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>
      <section className="section section--paper">
        <div className="container">
          <SectionHead eyebrow="Storage solutions" title="Beyond the wardrobe" lead="Clever storage for shoes, linen, pantry and utility — priced as add-on modules." to="/vendors?category=Wardrobe+manufacturers" linkLabel="Wardrobe makers" />
          <div className="grid grid-4">
            {STORAGE_SOLUTIONS.map((s) => (
              <div key={s.name} className="card">
                <Img src={s.image} alt={s.name} ratio="4x3" />
                <div className="card__body">
                  <h3 className="card__title">{s.name}</h3>
                  <p className="small muted">{s.note}</p>
                  <div className="card__footer">
                    <span className="price">{formatCompactINR(s.price[0])} – {formatCompactINR(s.price[1])}</span>
                    <Link to={`/quote?service=${encodeURIComponent('Wardrobe manufacturers')}&work=${encodeURIComponent(s.name)}`} className="link-arrow" style={{ border: 0, padding: 0 }}>
                      Quote <ArrowRight />
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
