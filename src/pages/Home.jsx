import { Link, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { ArrowRight, Search, Ruler, Layers, Wallet, Users, Sparkles, ShieldCheck, Clock } from 'lucide-react';
import Img from '../components/common/Img';
import Texture from '../components/common/Texture';
import ItemCard from '../components/common/ItemCard';
import VendorCard from '../components/common/VendorCard';
import PackageCard from '../components/common/PackageCard';
import SectionHead from '../components/common/SectionHead';
import BeforeAfter from '../components/common/BeforeAfter';
import Media from '../components/common/Media';
import { HERO, pick } from '../data/images';
import { ROOMS, TRENDING_STYLES } from '../data/interiors';
import { KITCHEN_OPTIONS } from '../data/kitchens';
import { TRANSFORMATIONS } from '../data/transformations';
import { useApp } from '../context/AppContext';
import useDocumentTitle from '../utils/useDocumentTitle';
import { getByKey, TYPE_META, getItems } from '../services/catalog';
import { formatCompactINR } from '../utils/formatCurrency';
import { formatArea, perAreaPrice, getUnit } from '../utils/units';

const MATERIAL_CATS = [
  { label: 'Tiles', to: '/materials?materialType=Tiles', tex: { kind: 'terrazzo', base: '#E9E2D6', accent: '#9C8A74' } },
  { label: 'Marble', to: '/materials?materialType=Marble', tex: { kind: 'marble', base: '#F7F3EA', accent: '#B8975C', bold: true } },
  { label: 'Natural stone', to: '/materials?materialType=Natural+Stone', tex: { kind: 'travertine', base: '#D8C6A8', accent: '#BFA885' } },
  { label: 'Wood & SPC', to: '/materials?materialType=Other+Flooring', tex: { kind: 'wood', base: '#C49A6C', accent: '#A97F55', planks: true } },
  { label: 'Walls & paint', to: '/walls-paint', tex: { kind: 'fluted', base: '#EDE6DA', accent: '#D9CFBF' } },
  { label: 'Compare', to: '/compare', tex: { kind: 'split', base: '#E8DFD0', accent: '#8A9479' } },
];

const STEPS = [
  { icon: Search, title: 'Discover', text: 'Browse rooms, styles, kitchens, wardrobes and 30+ surfaces in one place.' },
  { icon: Layers, title: 'Mix & match', text: 'Save favourites, compare materials and configure rooms in the Design Studio.' },
  { icon: Wallet, title: 'Plan the budget', text: 'Split your budget by category and track estimates inside each project.' },
  { icon: Users, title: 'Bring in the pros', text: 'Shortlist designers, contractors and dealers, then request quotes.' },
];

export default function Home() {
  useDocumentTitle(null);
  const { recent } = useApp();
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  const recentItems = recent.map(getByKey).filter(Boolean).slice(0, 4);
  const heroKitchen = getItems('kitchen')[0];
  const allFurniture = getItems('furniture');
  const featuredFurniture = [0, 10, 18, 33].map((i) => allFurniture[i]).filter(Boolean);
  const budgetPkgs = getItems('package').filter((p) => p.priceMin <= 300000).slice(0, 3);

  return (
    <>
      {/* HERO */}
      <section className="hero">
        <Img src={HERO} alt="Warm contemporary living room with oak and linen" className="hero__img" eager />
        <div className="hero__shade" />
        <div className="container hero__inner">
          <span className="eyebrow" style={{ color: 'rgba(252,250,246,.85)' }}>Interiors · Materials · Professionals</span>
          <h1>
            Every corner of your home, <em>thoughtfully</em> designed.
          </h1>
          <p className="hero__lead">Discover interiors, materials, furniture, modular solutions and trusted professionals to bring your dream home to life.</p>
          <div className="row hero__ctas">
            <Link to="/interiors" className="btn btn--light">
              Explore Interiors <ArrowRight />
            </Link>
            <Link to="/design-studio" className="btn btn--ghost-light">Design My Space</Link>
            <Link to="/vendors" className="btn btn--ghost-light">Find Professionals</Link>
          </div>
          <form
            className="hero__search"
            onSubmit={(e) => {
              e.preventDefault();
              if (q.trim()) navigate(`/search?q=${encodeURIComponent(q.trim())}`);
            }}
          >
            <Search />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Try “sage kitchen”, “Italian marble” or “designers in Pune”" aria-label="Search Veyra" />
            <button type="submit" className="btn btn--primary btn--sm">Search</button>
          </form>
        </div>
        <div className="hero__strip">
          <div className="container hero__strip-inner">
            {[
              [Sparkles, 'Curated designs', '200+ room ideas'],
              [Layers, 'Material library', 'Tiles, marble, wood'],
              [ShieldCheck, 'Vetted-style profiles', 'Demo vendor data'],
              [Clock, 'Plan in minutes', 'Budgets & projects'],
            ].map(([Icon, t, s]) => (
              <div key={t} className="hero__feature">
                <Icon />
                <div>
                  <strong>{t}</strong>
                  <span>{s}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* INTRO */}
      <section className="section">
        <div className="container intro">
          <Img src={pick('living', 4)} alt="Arched alcove with console" ratio="4x3" className="intro__img" />
          <div>
            <span className="eyebrow">About Veyra</span>
            <h2 style={{ marginTop: 14 }}>More than inspiration. A plan for the whole home.</h2>
            <p className="lead" style={{ marginTop: 16 }}>
              Veyra brings together everything a renovation needs — design ideas, modular kitchens, wardrobes, surfaces, furniture, budgets and the professionals who build them — so decisions stay connected from the first mood board to the final handover.
            </p>
            <Link to="/explore" className="link-arrow" style={{ marginTop: 26 }}>
              Explore the platform <ArrowRight />
            </Link>
          </div>
          <div className="intro__stats">
            {[
              ['200+', 'Design ideas'],
              ['30+', 'Surfaces & finishes'],
              ['24', 'Vendor categories'],
              ['11', 'Indian cities'],
            ].map(([n, l]) => (
              <div className="stat" key={l}>
                <div className="stat__num">{n}</div>
                <div className="stat__label">{l}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 1. ROOMS */}
      <section className="section section--paper">
        <div className="container">
          <SectionHead eyebrow="Explore by room" title="Start with the room you live in most." to="/rooms" linkLabel="All 15 rooms" />
          <div className="room-mosaic">
            {ROOMS.slice(0, 7).map((r, i) => (
              <Link key={r.slug} to={`/rooms/${r.slug}`} className={`tile room-mosaic__item room-mosaic__item--${i}`}>
                <Img src={r.image} alt={r.name} />
                <div className="tile__content">
                  <div className="tile__title">{r.name}</div>
                  <div className="tile__sub">{r.styles.join(' · ')}</div>
                </div>
              </Link>
            ))}
            <Link to="/rooms" className="room-mosaic__more">
              <span className="serif" style={{ fontSize: '1.6rem' }}>+8 more rooms</span>
              <span className="link-arrow">View all <ArrowRight /></span>
            </Link>
          </div>
        </div>
      </section>

      {/* 2. getItems('kitchen') */}
      <section className="section">
        <div className="container">
          <SectionHead eyebrow="Modular kitchen studio" title="Kitchens planned around how India cooks." lead="Nine layouts, eight finishes and a full library of storage — each with an estimated price and size." to="/modular-kitchen" linkLabel="Open kitchen studio" />
          <div className="chip-scroll" style={{ marginBottom: 24 }}>
            {KITCHEN_OPTIONS.layout.map((l) => (
              <Link key={l} to={`/modular-kitchen?layout=${encodeURIComponent(l)}`} className="chip">{l}</Link>
            ))}
          </div>
          <div className="kitchen-feature">
            {heroKitchen && (
            <Link to={`/modular-kitchen/${heroKitchen.id}`} className="tile kitchen-feature__main">
              <Img src={heroKitchen.image} alt={heroKitchen.title} />
              <div className="tile__content">
                <span className="badge badge--dark">{heroKitchen.layout} · {heroKitchen.finish}</span>
                <div className="tile__title" style={{ fontSize: '2rem', marginTop: 10 }}>{heroKitchen.title}</div>
                <div className="tile__sub">{formatCompactINR(heroKitchen.priceMin)} – {formatCompactINR(heroKitchen.priceMax)} · {formatArea(heroKitchen.size)}</div>
              </div>
            </Link>
            )}
            <div className="kitchen-feature__side">
              {getItems('kitchen').slice(1, 3).map((k) => (
                <ItemCard key={k.id} item={k} metaCount={2} />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 3. getItems('wardrobe') */}
      <section className="section section--paper">
        <div className="container">
          <SectionHead eyebrow="Wardrobes & storage" title="Storage that disappears into the architecture." to="/wardrobes" linkLabel="All wardrobe types" />
          <div className="grid grid-4">
            {getItems('wardrobe').slice(0, 4).map((w) => (
              <ItemCard key={w.id} item={w} metaCount={2} ratio="3x4" />
            ))}
          </div>
        </div>
      </section>

      {/* 4. FLOORING */}
      <section className="section">
        <div className="container">
          <SectionHead eyebrow="Flooring & surfaces" title="Feel the material before you choose it." lead="Tiles, marble, natural stone and wood — with indicative per sq ft pricing and room previews." to="/materials" linkLabel="Browse the library" />
          <div className="swatch-wall">
            {getItems('material').filter((_, i) => i % 3 === 0).slice(0, 10).map((m) => (
              <Link to={`/materials/${m.id}`} key={m.id} className="swatch-tile">
                <Texture texture={{ ...m.texture, finish: m.finish }} ratio="1x1" />
                <div className="swatch-tile__label">
                  <strong>{m.title}</strong>
                  <span>₹{perAreaPrice(m.priceMin)}–{perAreaPrice(m.priceMax)} / {getUnit()}</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 5. TRENDING STYLES */}
      <section className="section section--sand">
        <div className="container">
          <SectionHead eyebrow="Trending now" title="Interior styles homeowners are saving." to="/interiors" linkLabel="All styles" />
          <div className="style-strip">
            {TRENDING_STYLES.map((s) => (
              <Link key={s.name} to={`/interiors?q=${encodeURIComponent(s.name.replace('Quiet ', '').replace('Warm ', '').replace('Contemporary Classic', 'Contemporary'))}`} className="tile style-strip__item">
                <Img src={s.image} alt={s.name} />
                <div className="tile__content">
                  <div className="tile__title">{s.name}</div>
                  <div className="tile__sub">{s.note}</div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 6. READY SOLUTIONS */}
      <section className="section">
        <div className="container">
          <SectionHead eyebrow="Ready-to-install" title="Curated packages, when you'd rather not plan every detail." to="/ready-solutions" linkLabel="All 12 packages" />
          <div className="grid grid-3">
            {getItems('package').slice(0, 3).map((p) => (
              <PackageCard key={p.id} pkg={p} />
            ))}
          </div>
        </div>
      </section>

      {/* 7. getItems('material') */}
      <section className="section section--paper">
        <div className="container">
          <SectionHead eyebrow="Explore materials" title="A surface for every room." />
          <div className="material-cats">
            {MATERIAL_CATS.map((c) => (
              <Link key={c.label} to={c.to} className="material-cat">
                <Texture texture={c.tex} />
                <span>{c.label}</span>
                <ArrowRight />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 8. getItems('furniture') */}
      <section className="section">
        <div className="container">
          <SectionHead eyebrow="Featured furniture" title="Pieces made for Indian apartments." to="/furniture" linkLabel="Shop the catalogue" />
          <div className="grid grid-4">
            {featuredFurniture.map((f) => (
              <ItemCard key={f.id} item={f} metaCount={2} ratio="1x1" />
            ))}
          </div>
        </div>
      </section>

      {/* 9. getItems('vendor') */}
      <section className="section section--paper">
        <div className="container">
          <SectionHead eyebrow="Recommended professionals" title="Designers, makers and dealers near you." lead="Sample vendor profiles across 11 cities. Ratings and badges are demo indicators only." to="/vendors" linkLabel="Find professionals" />
          <div className="grid grid-3">
            {getItems('vendor').filter((v) => v.verified).slice(0, 3).map((v) => (
              <VendorCard key={v.id} vendor={v} />
            ))}
          </div>
        </div>
      </section>

      {/* 10. BUDGET MAKEOVERS */}
      <section className="section section--dark">
        <div className="container budget-band">
          <div>
            <span className="eyebrow" style={{ color: 'var(--taupe)' }}>Budget-friendly makeovers</span>
            <h2 style={{ marginTop: 14 }}>Big change, small spend.</h2>
            <p style={{ marginTop: 16, maxWidth: '46ch', color: 'rgba(232,223,208,.8)' }}>
              Repaint, re-light and re-style — makeovers that start under ₹1 lakh. Plan yours with the budget planner and see exactly where every rupee goes.
            </p>
            <div className="row" style={{ marginTop: 28 }}>
              <Link to="/budget-planner" className="btn btn--light">Plan my budget <ArrowRight /></Link>
              <Link to="/ready-solutions" className="btn btn--ghost-light">See packages</Link>
            </div>
          </div>
          <div className="budget-band__list">
            {budgetPkgs.map((p) => (
              <Link key={p.id} to={`/ready-solutions/${p.id}`} className="budget-band__item">
                <Img src={p.image} alt={p.title} ratio="1x1" />
                <div>
                  <strong>{p.title}</strong>
                  <span>{p.scope}</span>
                </div>
                <span className="budget-band__price">from {formatCompactINR(p.priceMin)}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 11. BEFORE & AFTER */}
      <section className="section">
        <div className="container ba-feature">
          <BeforeAfter before={TRANSFORMATIONS[0].before} after={TRANSFORMATIONS[0].after} alt={TRANSFORMATIONS[0].title} />
          <div>
            <span className="eyebrow">Before & after</span>
            <h2 style={{ marginTop: 14 }}>{TRANSFORMATIONS[0].title}</h2>
            <p className="lead" style={{ marginTop: 14 }}>Drag the handle to compare. Illustrative transformation in {TRANSFORMATIONS[0].city} — {TRANSFORMATIONS[0].budget} over {TRANSFORMATIONS[0].duration}.</p>
            <ul className="check-list" style={{ marginTop: 18 }}>
              {TRANSFORMATIONS[0].changes.map((c) => (
                <li key={c}><Sparkles /> {c}</li>
              ))}
            </ul>
            <Link to="/transformations" className="link-arrow" style={{ marginTop: 24 }}>
              More transformations <ArrowRight />
            </Link>
          </div>
        </div>
      </section>

      {/* 12. RECENTLY VIEWED */}
      <section className="section section--tight section--paper">
        <div className="container">
          <SectionHead eyebrow="Recently viewed" title="Pick up where you left off." to={recentItems.length ? '/profile?tab=recent' : undefined} linkLabel="View history" />
          {recentItems.length ? (
            <div className="recent-row">
              {recentItems.map((it) => (
                <Link key={`${it.type}-${it.id}`} to={TYPE_META[it.type].path(it.id)} className="recent-item">
                  <Media item={it} ratio="1x1" />
                  <div>
                    <span className="xsmall soft">{TYPE_META[it.type].label}</span>
                    <strong>{it.title}</strong>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <p className="muted">Nothing yet — designs, materials and vendors you open will appear here.</p>
          )}
        </div>
      </section>

      {/* 13. HOW IT WORKS */}
      <section className="section">
        <div className="container">
          <SectionHead eyebrow="How Veyra works" title="From first idea to final handover." align="center" />
          <div className="steps">
            {STEPS.map((s, i) => (
              <div key={s.title} className="step">
                <span className="step__num">0{i + 1}</span>
                <s.icon />
                <h3>{s.title}</h3>
                <p className="muted">{s.text}</p>
              </div>
            ))}
          </div>
          <div style={{ textAlign: 'center', marginTop: 44 }}>
            <Link to="/design-studio" className="btn btn--primary">
              <Ruler /> Start designing a room
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
