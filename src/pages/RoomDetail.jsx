import { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import CatalogView from '../components/common/CatalogView';
import ItemCard from '../components/common/ItemCard';
import EmptyState from '../components/common/EmptyState';
import { getRoom, getItems } from '../services/catalog';
import { ROOMS, STYLES } from '../data/interiors';
import { budgetBands } from '../utils/filters';
import { unique } from '../utils/helpers';

/** maps a room to the designs that best represent it */
function designsFor(room) {
  if (room.name === 'Kitchen') return getItems('kitchen');
  if (room.name === 'Walk-in Closet') return getItems('wardrobe');
  if (room.name === 'Utility / Laundry Room') return [...getItems('kitchen').slice(0, 3), ...getItems('wardrobe').filter((w) => ['Loft', 'Built-in', 'Corner'].includes(w.wardrobeType))];
  const direct = getItems('interior').filter((d) => d.room === room.name);
  if (direct.length) return direct;
  if (room.name.includes('Bedroom')) return getItems('interior').filter((d) => d.group === 'Bedroom' && d.subcategory.toLowerCase().includes(room.name.split(' ')[0].toLowerCase())).concat(getItems('interior').filter((d) => d.group === 'Bedroom').slice(0, 6));
  if (room.name === 'Study Room') return getItems('interior').filter((d) => d.group === 'Home Office').concat(getItems('furniture').filter((f) => f.group === 'Home Office'));
  return getItems('interior').slice(0, 8);
}

export default function RoomDetail() {
  const { slug } = useParams();
  const room = getRoom(slug);
  const items = useMemo(() => (room ? unique(designsFor(room)) : []), [room]);
  const filters = useMemo(
    () => [
      { key: 'style', label: 'Style', options: unique(items.map((i) => i.style).filter(Boolean)).sort((a, b) => STYLES.indexOf(a) - STYLES.indexOf(b)), get: (i) => i.style },
      { key: 'type', label: 'Type', options: unique(items.map((i) => i.subcategory || i.layout || i.wardrobeType || i.category)), get: (i) => i.subcategory || i.layout || i.wardrobeType || i.category },
      budgetBands([[0, 150000, 'Under ₹1.5L'], [150000, 400000, '₹1.5L – ₹4L'], [400000, Infinity, '₹4L+']]),
    ],
    [items],
  );

  if (!room) {
    return (
      <div className="container" style={{ paddingTop: 'calc(var(--nav-h) + 60px)', paddingBottom: 80 }}>
        <EmptyState title="Room not found" action={<Link to="/rooms" className="btn btn--primary">All rooms</Link>} />
      </div>
    );
  }
  const others = ROOMS.filter((r) => r.slug !== slug).slice(0, 6);
  return (
    <>
      <PageHeader eyebrow={`Popular: ${room.styles.join(' · ')}`} title={room.name} lead={room.blurb} crumbs={[{ label: 'Rooms', to: '/rooms' }, { label: room.name }]} image={room.image} />
      <section className="section section--tight">
        <div className="container">
          <CatalogView key={slug} items={items} filters={filters} renderItem={(i) => <ItemCard key={`${i.type}-${i.id}`} item={i} />} searchPlaceholder={`Search ${room.name.toLowerCase()} ideas`} />
        </div>
      </section>
      <section className="section section--paper section--tight">
        <div className="container">
          <span className="eyebrow">Other rooms</span>
          <div className="chip-scroll" style={{ marginTop: 16 }}>
            {others.map((r) => (
              <Link key={r.slug} to={`/rooms/${r.slug}`} className="chip">{r.name} <ArrowRight /></Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
