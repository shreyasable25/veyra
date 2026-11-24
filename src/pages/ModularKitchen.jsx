import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, Package, Box, RotateCw, CornerDownRight, Wine, Utensils, Layers, ArrowUpFromLine, Microwave, Droplets, PanelTop, AlignJustify, Flame, Wind, CookingPot, Refrigerator, GlassWater, Zap } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import CatalogView from '../components/common/CatalogView';
import ItemCard from '../components/common/ItemCard';
import SectionHead from '../components/common/SectionHead';
import RoomPreview from '../components/common/RoomPreview';
import Texture from '../components/common/Texture';
import { KITCHEN_OPTIONS, KITCHEN_COLOR_HEX, LAYOUT_INFO } from '../data/kitchens';
import { pick } from '../data/images';
import { budgetBands } from '../utils/filters';
import { formatCompactINR } from '../utils/formatCurrency';
import { cx } from '../utils/helpers';
import { useApp } from '../context/AppContext';
import { getItems } from '../services/catalog';

const LAYOUT_PATHS = {
  'L-shaped': 'M10 10h12v58h58v12H10z',
  'U-shaped': 'M10 10h12v58h46V10h12v70H10z',
  Straight: 'M10 10h70v12H10z',
  Parallel: 'M10 10h70v12H10zM10 68h70v12H10z',
  Island: 'M10 10h70v12H10zM28 48h34v16H28z',
  Peninsula: 'M10 10h12v70H10zM10 10h70v12H10zM58 22h12v38H58z',
  'G-shaped': 'M10 10h70v12H10zM10 10h12v70H10zM10 68h70v12H10zM68 22h12v24H68z',
  Open: 'M10 10h12v58h40v12H10zM48 36h32v12H48z',
  Closed: 'M4 4h82v82H4zM10 10h12v58h58v12H10z',
};

export const LayoutGlyph = ({ layout }) => (
  <svg viewBox="0 0 90 90" className="layout-glyph" aria-hidden="true">
    <rect x="4" y="4" width="82" height="82" fill="none" stroke="currentColor" strokeOpacity=".25" strokeDasharray="3 3" />
    <path d={LAYOUT_PATHS[layout]} fill="currentColor" fillRule={layout === 'Closed' ? 'evenodd' : 'nonzero'} opacity={layout === 'Closed' ? 0.85 : 1} />
  </svg>
);

const STORAGE_ICONS = {
  'Pantry units': Package, 'Pull-out baskets': Box, 'Corner carousel': RotateCw, 'Magic corner': CornerDownRight, 'Bottle pull-outs': Wine, 'Cutlery organizers': Utensils,
  'Drawer systems': Layers, 'Tall units': ArrowUpFromLine, 'Appliance garages': Microwave, 'Under-sink storage': Droplets, 'Overhead cabinets': PanelTop, 'Tandem drawers': AlignJustify,
};
const STORAGE_NOTES = {
  'Pantry units': 'Full-height larder with pull-out shelves for dry goods.',
  'Pull-out baskets': 'Stainless wire baskets for thalis, plates and pans.',
  'Corner carousel': 'Rotating trays that make blind corners usable.',
  'Magic corner': 'Linked pull-out shelves that glide out of deep corners.',
  'Bottle pull-outs': 'Slim 150 mm units for oils and masalas by the hob.',
  'Cutlery organizers': 'Moulded inserts for spoons, ladles and knives.',
  'Drawer systems': 'Full-extension, soft-close drawers rated to 40 kg.',
  'Tall units': 'Floor-to-ceiling storage for appliances and stock.',
  'Appliance garages': 'Roller-shutter nook to hide mixers and toasters.',
  'Under-sink storage': 'Waste bins and cleaning caddies around plumbing.',
  'Overhead cabinets': 'Lift-up or hinged wall units with gas-strut stays.',
  'Tandem drawers': 'Deep box drawers for heavy kadhais and cookers.',
};
const APPLIANCE_ICONS = { Chimney: Wind, Hob: Flame, 'Built-in oven': CookingPot, Microwave, Dishwasher: Droplets, 'Refrigerator placement': Refrigerator, 'Water purifier': GlassWater };

const COUNTER_TEX = {
  Granite: { kind: 'granite', base: '#1F1D1C', accent: '#B49A62' },
  Quartz: { kind: 'marble', base: '#F2F0EC', accent: '#CFCAC2' },
  Marble: { kind: 'marble', base: '#F4F1EC', accent: '#A9A29A', bold: true },
  'Solid surface': { kind: 'plain', base: '#EDE9E2', accent: '#E2DDD4' },
};
const BACKSPLASH_TEX = {
  'Subway tiles': { kind: 'subway', base: '#F5F2EC', accent: '#DAD3C7' },
  'Ceramic tiles': { kind: 'tile', base: '#A7B196', accent: '#93A081', size: 22 },
  Glass: { kind: 'plain', base: '#CFD8D6', accent: '#BFCAC8', gloss: true },
  Stone: { kind: 'ledge', base: '#A99D8C', accent: '#8C806F' },
  'Patterned tiles': { kind: 'terrazzo', base: '#E9E2D6', accent: '#9C8A74' },
};
const FINISH_RATE = { 'Matte laminate': 1500, 'Gloss laminate': 1600, Acrylic: 2600, 'PU finish': 3300, 'Membrane finish': 1900, Veneer: 3000, 'Wooden finish': 3600, 'Glass shutters': 2800 };
const COUNTER_RATE = { Granite: 280, Quartz: 650, Marble: 900, 'Solid surface': 750 };

export default function ModularKitchen() {
  const [params, setParams] = useSearchParams();
  const { toast, createProject } = useApp();
  const selectedLayout = params.get('layout');
  const [cfg, setCfg] = useState({ layout: selectedLayout || 'L-shaped', finish: 'Matte laminate', color: 'Sage green', countertop: 'Quartz', backsplash: 'Subway tiles', length: 14 });

  const estimate = useMemo(() => {
    const running = cfg.length;
    const cabinets = running * 2 * FINISH_RATE[cfg.finish] * 1.6; // base + wall units per running ft
    const counter = running * 2 * COUNTER_RATE[cfg.countertop];
    const hardware = 35000 + running * 1200;
    const low = Math.round((cabinets + counter + hardware) / 1000) * 1000;
    return { low, high: Math.round((low * 1.3) / 1000) * 1000 };
  }, [cfg]);

  const set = (k, v) => setCfg((c) => ({ ...c, [k]: v }));
  const colorHex = KITCHEN_COLOR_HEX[cfg.color];

  const filters = useMemo(
    () => [
      { key: 'layout', label: 'Layout', options: KITCHEN_OPTIONS.layout, get: (k) => k.layout },
      { key: 'style', label: 'Style', options: KITCHEN_OPTIONS.style, get: (k) => k.style },
      { key: 'finish', label: 'Cabinet finish', options: KITCHEN_OPTIONS.finish, get: (k) => k.finish },
      { key: 'color', label: 'Colour', options: KITCHEN_OPTIONS.color, get: (k) => k.color, display: 'chips', swatch: KITCHEN_COLOR_HEX },
      { key: 'countertop', label: 'Countertop', options: KITCHEN_OPTIONS.countertop, get: (k) => k.countertop },
      budgetBands([[0, 250000, 'Under ₹2.5L'], [250000, 450000, '₹2.5L – ₹4.5L'], [450000, Infinity, '₹4.5L+']]),
    ],
    [],
  );

  return (
    <>
      <PageHeader
        eyebrow="Modular kitchen design studio"
        title="Kitchens, built around you"
        lead="Choose a layout, pick finishes and storage, and see an instant indicative estimate. Every design lists size, finish, storage and a price range."
        crumbs={[{ label: 'Interiors', to: '/interiors' }, { label: 'Modular Kitchens' }]}
        image={pick('kitchen', 1)}
      />

      {/* Layouts */}
      <section className="section section--tight">
        <div className="container">
          <SectionHead eyebrow="Step 1" title="Kitchen layouts" lead="Tap a layout to filter the gallery below and load it into the quick estimator." />
          <div className="layout-grid">
            {KITCHEN_OPTIONS.layout.map((l) => (
              <button
                type="button"
                key={l}
                className={cx('layout-card', (selectedLayout || cfg.layout) === l && 'is-selected')}
                onClick={() => {
                  set('layout', l);
                  setParams({ layout: l }, { replace: true });
                  document.getElementById('kitchen-gallery')?.scrollIntoView({ behavior: 'smooth' });
                }}
              >
                <LayoutGlyph layout={l} />
                <strong>{l}</strong>
                <span>{LAYOUT_INFO[l]}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Configurator */}
      <section className="section section--paper">
        <div className="container kitchen-config">
          <div>
            <span className="eyebrow">Step 2 · Quick estimator</span>
            <h2 style={{ marginTop: 12 }}>Mix finishes, colour and stone</h2>
            <div className="config-group">
              <span className="label">Cabinet finish</span>
              <div className="tag-list">
                {KITCHEN_OPTIONS.finish.map((f) => (
                  <button key={f} type="button" className={cx('chip', cfg.finish === f && 'is-active')} onClick={() => set('finish', f)}>{f}</button>
                ))}
              </div>
            </div>
            <div className="config-group">
              <span className="label">Colour · {cfg.color}</span>
              <div className="row">
                {KITCHEN_OPTIONS.color.map((c) => (
                  <button key={c} type="button" className={cx('swatch', cfg.color === c && 'is-selected')} style={{ background: KITCHEN_COLOR_HEX[c] }} onClick={() => set('color', c)} aria-label={c} title={c} />
                ))}
              </div>
            </div>
            <div className="config-group">
              <span className="label">Countertop · {cfg.countertop}</span>
              <div className="mini-tex-row">
                {KITCHEN_OPTIONS.countertop.map((c) => (
                  <button key={c} type="button" className={cx('mini-tex', cfg.countertop === c && 'is-selected')} onClick={() => set('countertop', c)}>
                    <Texture texture={COUNTER_TEX[c]} />
                    <span>{c}</span>
                  </button>
                ))}
              </div>
            </div>
            <div className="config-group">
              <span className="label">Backsplash · {cfg.backsplash}</span>
              <div className="mini-tex-row">
                {KITCHEN_OPTIONS.backsplash.map((c) => (
                  <button key={c} type="button" className={cx('mini-tex', cfg.backsplash === c && 'is-selected')} onClick={() => set('backsplash', c)}>
                    <Texture texture={BACKSPLASH_TEX[c]} />
                    <span>{c}</span>
                  </button>
                ))}
              </div>
            </div>
            <div className="config-group">
              <label className="label" htmlFor="run">Running length · {cfg.length} ft</label>
              <input id="run" className="range" type="range" min="6" max="30" value={cfg.length} onChange={(e) => set('length', Number(e.target.value))} />
            </div>
          </div>
          <div className="kitchen-config__preview">
            <RoomPreview room="Kitchen" accent={colorHex.startsWith('linear') ? '#6B4A33' : colorHex} wallTexture={BACKSPLASH_TEX[cfg.backsplash]} floor={{ kind: 'plain', base: '#D8CFC0', accent: '#C9BFAE', grout: true }} caption={`${cfg.layout} · ${cfg.finish} · ${cfg.color}`} />
            <div className="estimate-card">
              <div>
                <span className="label">Indicative estimate</span>
                <div className="serif" style={{ fontSize: '2.2rem', lineHeight: 1.1, marginTop: 6 }}>
                  {formatCompactINR(estimate.low)} – {formatCompactINR(estimate.high)}
                </div>
                <p className="xsmall soft" style={{ marginTop: 6 }}>Cabinets, {cfg.countertop.toLowerCase()} counter and standard hardware for {cfg.length} running ft. Appliances excluded. Mock pricing.</p>
              </div>
              <div className="row">
                <button
                  type="button"
                  className="btn btn--primary btn--sm"
                  onClick={() => {
                    const id = createProject({ name: `${cfg.layout} kitchen idea`, propertyType: 'Apartment', bhk: '2 BHK', room: 'Kitchen', style: 'Modern', budget: estimate.high, cover: pick('kitchen', 0), notes: `${cfg.finish} in ${cfg.color}, ${cfg.countertop} counter, ${cfg.backsplash} backsplash, ${cfg.length} ft run.` });
                    if (id) toast('Kitchen saved as a new project');
                  }}
                >
                  Save as project
                </button>
                <Link to={`/quote?service=${encodeURIComponent('Modular kitchen manufacturers')}&area=Kitchen`} className="btn btn--outline btn--sm">Get quotes</Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Gallery */}
      <section className="section" id="kitchen-gallery">
        <div className="container">
          <SectionHead eyebrow="Inspiration gallery" title="Kitchen designs" />
          <CatalogView key={selectedLayout || 'all'} items={getItems('kitchen')} filters={filters} renderItem={(k) => <ItemCard key={k.id} item={k} metaCount={6} />} searchPlaceholder="Search kitchens" searchFields={(k) => `${k.title} ${k.layout} ${k.style} ${k.finish} ${k.color} ${k.countertop}`} />
        </div>
      </section>

      {/* Storage */}
      <section className="section section--paper">
        <div className="container">
          <SectionHead eyebrow="Storage solutions" title="Every utensil has a place." />
          <div className="feature-grid">
            {KITCHEN_OPTIONS.storage.map((s) => {
              const Icon = STORAGE_ICONS[s] || Box;
              return (
                <div key={s} className="feature-tile">
                  <Icon />
                  <strong>{s}</strong>
                  <p className="small muted">{STORAGE_NOTES[s]}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container appliance-band">
          <div>
            <span className="eyebrow">Appliances & integration</span>
            <h2 style={{ marginTop: 12 }}>Planned in from day one.</h2>
            <p className="lead" style={{ marginTop: 14 }}>We plan electrical points, ducting and clearances for every appliance before cabinets are made — so nothing is an afterthought.</p>
            <Link to="/vendors?category=Modular+kitchen+manufacturers" className="link-arrow" style={{ marginTop: 22 }}>
              Kitchen specialists <ArrowRight />
            </Link>
          </div>
          <div className="appliance-list">
            {KITCHEN_OPTIONS.appliances.map((a) => {
              const Icon = APPLIANCE_ICONS[a] || Zap;
              return (
                <div key={a} className="appliance">
                  <Icon />
                  <span>{a}</span>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
