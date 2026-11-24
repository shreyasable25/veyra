import { Link } from 'react-router-dom';
import { MapPin, BadgeCheck, Phone } from 'lucide-react';
import Img from './Img';
import SaveButton from './SaveButton';
import Rating from './Rating';
import { formatCompactINR } from '../../utils/formatCurrency';
import { useApp } from '../../context/AppContext';

export default function VendorCard({ vendor }) {
  const { toast } = useApp();
  const price = vendor.priceMin ? `${formatCompactINR(vendor.priceMin)} – ${formatCompactINR(vendor.priceMax)}` : vendor.startingNote;
  return (
    <article className="card vendor-card fade-in">
      <div className="card__media">
        <Link to={`/vendors/${vendor.id}`} tabIndex={-1} aria-label={vendor.title}>
          <Img src={vendor.image} alt={vendor.title} ratio="16x9" />
        </Link>
        <div className="card__badges">
          {vendor.verified && (
            <span className="badge badge--dark" title="Demo indicator only — not a real verification">
              <BadgeCheck /> Verified · demo
            </span>
          )}
        </div>
        <div className="card__actions">
          <SaveButton item={vendor} />
        </div>
        <span className="vendor-logo">{vendor.logo}</span>
      </div>
      <div className="card__body">
        <div className="card__kicker">{vendor.category}</div>
        <h3 className="card__title">
          <Link to={`/vendors/${vendor.id}`}>{vendor.title}</Link>
        </h3>
        <div className="row small muted" style={{ gap: 14 }}>
          <span className="row" style={{ gap: 4 }}>
            <MapPin size={14} /> {vendor.locality}, {vendor.city}
          </span>
          <Rating value={vendor.rating} count={vendor.reviews} />
        </div>
        <p className="small muted clamp-2">{vendor.description}</p>
        <div className="tag-list">
          {vendor.services.slice(0, 3).map((s) => (
            <span className="tag" key={s}>{s}</span>
          ))}
        </div>
        <div className="row small" style={{ justifyContent: 'space-between' }}>
          <span className="price" style={{ fontSize: 14 }}>{price}</span>
          <span className={`avail avail--${vendor.availability.startsWith('Available') ? 'ok' : 'busy'}`}>{vendor.availability}</span>
        </div>
        <div className="vendor-card__actions">
          <button type="button" className="btn btn--outline btn--sm" onClick={() => toast(`Demo: ${vendor.phone} — no call is placed in this prototype`)}>
            <Phone /> Contact
          </button>
          <Link to={`/vendors/${vendor.id}`} className="btn btn--ghost btn--sm">Profile</Link>
          <Link to={`/quote?vendor=${vendor.id}&service=${encodeURIComponent(vendor.category)}`} className="btn btn--primary btn--sm">Get quote</Link>
        </div>
      </div>
    </article>
  );
}
