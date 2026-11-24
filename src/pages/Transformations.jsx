import { useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Wallet, Clock, Sparkles, Columns2, SlidersHorizontal } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import BeforeAfter from '../components/common/BeforeAfter';
import Img from '../components/common/Img';
import { TRANSFORMATIONS } from '../data/transformations';
import { unique, cx } from '../utils/helpers';

export default function Transformations() {
  const [cat, setCat] = useState('All');
  const [view, setView] = useState('slider');
  const cats = ['All', ...unique(TRANSFORMATIONS.map((t) => t.category))];
  const list = cat === 'All' ? TRANSFORMATIONS : TRANSFORMATIONS.filter((t) => t.category === cat);
  return (
    <>
      <PageHeader eyebrow="Before & after" title="Transformations" lead="Living rooms, kitchens, bedrooms, bathrooms, small apartments and balconies — drag the slider to see the change. Illustrative examples with mock budgets." crumbs={[{ label: 'Explore', to: '/explore' }, { label: 'Before & After' }]} />
      <section className="section section--tight">
        <div className="container">
          <div className="toolbar">
            <div className="chip-scroll">
              {cats.map((c) => (
                <button key={c} type="button" className={cx('chip', cat === c && 'is-active')} onClick={() => setCat(c)}>{c}</button>
              ))}
            </div>
            <div className="row" role="group" aria-label="View mode">
              <button type="button" className={cx('chip', view === 'slider' && 'is-active')} onClick={() => setView('slider')}><SlidersHorizontal /> Slider</button>
              <button type="button" className={cx('chip', view === 'side' && 'is-active')} onClick={() => setView('side')}><Columns2 /> Side by side</button>
            </div>
          </div>
          <div className="transform-list">
            {list.map((t) => (
              <article key={t.id} className="transform fade-in">
                {view === 'slider' ? (
                  <BeforeAfter before={t.before} after={t.after} alt={t.title} />
                ) : (
                  <div className="side-by-side">
                    <figure className="ba__before-static">
                      <Img src={t.before} alt={`Before: ${t.title}`} ratio="4x3" />
                      <figcaption className="badge badge--dark">Before</figcaption>
                    </figure>
                    <figure>
                      <Img src={t.after} alt={`After: ${t.title}`} ratio="4x3" />
                      <figcaption className="badge badge--dark">After</figcaption>
                    </figure>
                  </div>
                )}
                <div className="transform__info">
                  <span className="eyebrow">{t.category}</span>
                  <h3 style={{ fontSize: '1.8rem', marginTop: 10 }}>{t.title}</h3>
                  <div className="row small muted" style={{ gap: 16, marginTop: 10 }}>
                    <span className="row" style={{ gap: 4 }}><MapPin size={14} /> {t.city}</span>
                    <span className="row" style={{ gap: 4 }}><Wallet size={14} /> {t.budget}</span>
                    <span className="row" style={{ gap: 4 }}><Clock size={14} /> {t.duration}</span>
                  </div>
                  <ul className="check-list" style={{ marginTop: 16 }}>
                    {t.changes.map((c) => (
                      <li key={c}><Sparkles /> {c}</li>
                    ))}
                  </ul>
                  <div className="row" style={{ marginTop: 20 }}>
                    <Link to="/quote" className="btn btn--primary btn--sm">Plan a similar makeover</Link>
                    <Link to="/budget-planner" className="btn btn--ghost btn--sm">Estimate budget</Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
