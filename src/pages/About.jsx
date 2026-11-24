import { Link } from 'react-router-dom';
import { ArrowRight, Compass, Layers, Wallet, Users, Leaf, Scale, HeartHandshake } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import Img from '../components/common/Img';
import { pick } from '../data/images';
import { getItems } from '../services/catalog';

const OFFERS = [
  [Compass, 'Inspiration with substance', 'Room-by-room ideas with real sizes, materials and price ranges — not just pretty pictures.'],
  [Layers, 'Materials you can compare', 'Tiles, marble, wood and finishes side by side, with honest pros and cons.'],
  [Wallet, 'Budgets that add up', 'Plan spends across 16 categories and track estimates inside each project.'],
  [Users, 'Professionals in one place', 'Designers, contractors, dealers and makers — with clear services and pricing.'],
];
const VALUES = [
  [Scale, 'Transparent', 'Indicative prices on everything, so there are fewer surprises later.'],
  [Leaf, 'Practical', 'Designed around Indian homes, climates and the way families actually live.'],
  [HeartHandshake, 'Homeowner-first', 'Your saved ideas, projects and data belong to you.'],
];

export default function About() {
  return (
    <>
      <PageHeader eyebrow="About Veyra" title="One place for the whole home" lead="Veyra brings interior inspiration, modular kitchens, wardrobes, surfaces, furniture, budgets and professionals together — so every decision stays connected." crumbs={[{ label: 'About' }]} image={pick('living', 4)} />
      <section className="section">
        <div className="container about-story">
          <Img src={pick('dining', 1)} alt="" ratio="4x3" className="about-story__img" />
          <div>
            <span className="eyebrow">Our story</span>
            <h2 style={{ marginTop: 14 }}>Renovating shouldn't mean twenty tabs and a spreadsheet.</h2>
            <p className="lead" style={{ marginTop: 16 }}>
              Planning a home usually means hopping between inspiration apps, tile showrooms, furniture sites, contractor numbers and a budget that never quite balances. Veyra started as a simple idea: put all of it on one well-designed platform, with the context you need to decide with confidence.
            </p>
            <div className="about-stats">
              {[[getItems('interior').length, 'Design ideas'], [getItems('material').length, 'Surfaces'], [getItems('vendor').length, 'Professionals'], [getItems('package').length, 'Ready packages']].map(([n, l]) => (
                <div className="stat" key={l}><div className="stat__num">{n}</div><div className="stat__label">{l}</div></div>
              ))}
            </div>
          </div>
        </div>
      </section>
      <section className="section section--paper">
        <div className="container">
          <span className="eyebrow">What we offer</span>
          <h2 style={{ margin: '12px 0 32px' }}>Everything from first idea to handover</h2>
          <div className="grid grid-4">
            {OFFERS.map(([Icon, t, d]) => (
              <div key={t} className="feature-tile panel">
                <Icon />
                <strong>{t}</strong>
                <p className="small muted">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="section">
        <div className="container">
          <span className="eyebrow">What we believe</span>
          <div className="steps" style={{ marginTop: 24, gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' }}>
            {VALUES.map(([Icon, t, d], i) => (
              <div key={t} className="step">
                <span className="step__num">0{i + 1}</span>
                <Icon />
                <h3>{t}</h3>
                <p className="muted">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="section section--dark">
        <div className="container row row--between" style={{ gap: 28 }}>
          <div>
            <h2>Start planning your home</h2>
            <p style={{ marginTop: 10, color: 'rgba(232,223,208,.8)' }}>Free to join. Save ideas, build projects and get quotes.</p>
          </div>
          <div className="row">
            <Link to="/register" className="btn btn--light">Create an account <ArrowRight /></Link>
            <Link to="/contact" className="btn btn--ghost-light">Contact us</Link>
          </div>
        </div>
      </section>
    </>
  );
}
