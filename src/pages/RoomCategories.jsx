import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import Img from '../components/common/Img';
import SearchBar from '../components/common/SearchBar';
import EmptyState from '../components/common/EmptyState';
import { ROOMS, STYLES } from '../data/interiors';
import { cx } from '../utils/helpers';
import { getItems } from '../services/catalog';

export default function RoomCategories() {
  const [q, setQ] = useState('');
  const [style, setStyle] = useState('All');
  const rooms = ROOMS.filter((r) => r.name.toLowerCase().includes(q.toLowerCase()) && (style === 'All' || r.styles.includes(style)));
  return (
    <>
      <PageHeader eyebrow="Explore by room" title="Find ideas, room by room" lead="Fifteen spaces, from the foyer to the pooja room. Each one opens into featured designs you can filter by style and budget." crumbs={[{ label: 'Explore', to: '/explore' }, { label: 'Rooms' }]} />
      <section className="section section--tight">
        <div className="container">
          <div className="toolbar">
            <div style={{ flex: '1 1 260px', maxWidth: 360 }}>
              <SearchBar value={q} onChange={setQ} placeholder="Search rooms" />
            </div>
            <div className="chip-scroll">
              {['All', ...STYLES.slice(0, 7)].map((s) => (
                <button key={s} type="button" className={cx('chip', style === s && 'is-active')} onClick={() => setStyle(s)}>{s}</button>
              ))}
            </div>
          </div>
          {rooms.length === 0 ? (
            <EmptyState title="No rooms match" text="Try a different style or search term." action={<button type="button" className="btn btn--outline" onClick={() => { setQ(''); setStyle('All'); }}>Reset</button>} />
          ) : (
            <div className="room-grid">
              {rooms.map((r) => {
                const designs = getItems('interior').filter((d) => d.room === r.name);
                return (
                  <article key={r.slug} className="room-card fade-in">
                    <Link to={`/rooms/${r.slug}`} className="tile" style={{ aspectRatio: '4/3' }}>
                      <Img src={r.image} alt={r.name} />
                      <div className="tile__content">
                        <div className="tile__title">{r.name}</div>
                        <div className="tile__sub">{designs.length || 'New'} featured designs</div>
                      </div>
                    </Link>
                    <div className="room-card__body">
                      <p className="small muted">{r.blurb}</p>
                      <div className="tag-list">
                        {r.styles.map((s) => (
                          <span key={s} className="tag">{s}</span>
                        ))}
                      </div>
                      <Link to={`/rooms/${r.slug}`} className="link-arrow">Explore <ArrowRight /></Link>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
