import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import Img from '../components/common/Img';
import Texture from '../components/common/Texture';
import { pick } from '../data/images';
import { ROOMS } from '../data/interiors';
import { getItems } from '../services/catalog';

const sections = () => [
  { title: 'Explore by room', to: '/rooms', count: `${ROOMS.length} rooms`, img: pick('living', 1), text: 'Room-by-room ideas with popular styles and featured designs.' },
  { title: 'Interior catalogue', to: '/interiors', count: `${getItems('interior').length} designs`, img: pick('bedroom', 0), text: 'Living, bedroom, dining, bath, office, balcony, pooja and whole-home concepts.' },
  { title: 'Modular kitchens', to: '/modular-kitchen', count: `${getItems('kitchen').length} kitchens`, img: pick('kitchen', 0), text: 'Layouts, finishes, countertops, storage and an instant estimator.' },
  { title: 'Wardrobes & storage', to: '/wardrobes', count: `${getItems('wardrobe').length} types`, img: pick('wardrobe', 1), text: 'Sliding to walk-in, with internals, finishes and dimensions.' },
  { title: 'Flooring, tiles & marble', to: '/materials', count: `${getItems('material').length} surfaces`, tex: { kind: 'marble', base: '#F1F0EE', accent: '#A9A9A9' }, text: 'Indicative per sq ft pricing with room previews.' },
  { title: 'Walls & paint', to: '/walls-paint', count: `${getItems('wall').length} finishes`, tex: { kind: 'fluted', base: '#EDE6DA', accent: '#D9CFBF' }, text: 'Colour palettes, panels, cladding and matching tools.' },
  { title: 'Ceiling & lighting', to: '/ceiling-lighting', count: `${getItems('ceiling').length + getItems('light').length} options`, img: pick('lighting', 0), text: 'False ceilings and a full lighting library.' },
  { title: 'Doors & partitions', to: '/doors-partitions', count: `${getItems('door').length} options`, img: pick('home', 0), text: 'Doors, windows and decorative dividers.' },
  { title: 'Furniture & decor', to: '/furniture', count: `${getItems('furniture').length} products`, img: pick('sofa', 0), text: 'Sofas, beds, dining, office and decor in INR.' },
  { title: 'Ready solutions', to: '/ready-solutions', count: `${getItems('package').length} packages`, img: pick('home', 1), text: 'Curated packages from rental makeovers to luxury homes.' },
  { title: 'Find professionals', to: '/vendors', count: `${getItems('vendor').length} vendors`, img: pick('living', 5), text: 'Designers, contractors and dealers across 11 cities.' },
  { title: 'Before & after', to: '/transformations', count: '8 makeovers', img: pick('kitchen', 1), text: 'Interactive transformation sliders.' },
];

const TOOLS = [
  ['Design Studio', '/design-studio', 'Configure a room in nine steps and generate a design summary.'],
  ['Budget Planner', '/budget-planner', 'Split your total budget across 16 categories with live charts.'],
  ['Material comparison', '/compare', 'Compare up to three materials on durability, cost and upkeep.'],
  ['My Projects', '/projects', 'Collect designs, materials and vendors per project and track estimates.'],
];

export default function Explore() {
  return (
    <>
      <PageHeader eyebrow="Explore" title="Everything for your home, in one place" lead="Jump into any part of Veyra — inspiration, catalogues, planning tools and professionals." crumbs={[{ label: 'Explore' }]} />
      <section className="section section--tight">
        <div className="container">
          <div className="explore-grid">
            {sections().map((s) => (
              <Link key={s.title} to={s.to} className="explore-card">
                {s.tex ? <Texture texture={s.tex} ratio="3x2" /> : <Img src={s.img} alt={s.title} ratio="3x2" />}
                <div className="explore-card__body">
                  <span className="xsmall soft">{s.count}</span>
                  <h3>{s.title}</h3>
                  <p className="small muted">{s.text}</p>
                  <span className="link-arrow" style={{ marginTop: 'auto' }}>Explore <ArrowRight /></span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
      <section className="section section--paper">
        <div className="container">
          <span className="eyebrow">Planning tools</span>
          <h2 style={{ margin: '12px 0 32px' }}>Plan with confidence</h2>
          <div className="grid grid-4">
            {TOOLS.map(([t, to, d], i) => (
              <Link key={t} to={to} className="tool-card">
                <span className="step__num">0{i + 1}</span>
                <h3>{t}</h3>
                <p className="small muted">{d}</p>
                <ArrowRight />
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
