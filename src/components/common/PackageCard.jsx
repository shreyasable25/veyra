import { Link } from 'react-router-dom';
import { Check } from 'lucide-react';
import Img from './Img';
import SaveButton from './SaveButton';
import { formatCompactINR } from '../../utils/formatCurrency';

export default function PackageCard({ pkg }) {
  return (
    <article className="card package-card fade-in">
      <div className="card__media">
        <Link to={`/ready-solutions/${pkg.id}`} tabIndex={-1} aria-label={pkg.title}>
          <Img src={pkg.image} alt={pkg.title} ratio="3x2" />
        </Link>
        <div className="card__badges">
          <span className="badge badge--dark">{pkg.style}</span>
        </div>
        <div className="card__actions">
          <SaveButton item={pkg} />
        </div>
      </div>
      <div className="card__body">
        <div className="card__kicker">{pkg.rooms.join(' · ')}</div>
        <h3 className="card__title">
          <Link to={`/ready-solutions/${pkg.id}`}>{pkg.title}</Link>
        </h3>
        <ul className="check-list">
          {pkg.includes.slice(0, 4).map((x) => (
            <li key={x}>
              <Check /> {x}
            </li>
          ))}
        </ul>
        <div className="card__footer">
          <span className="price">
            {formatCompactINR(pkg.priceMin)} – {formatCompactINR(pkg.priceMax)}
          </span>
          <Link to={`/ready-solutions/${pkg.id}`} className="btn btn--outline btn--sm">View package</Link>
        </div>
      </div>
    </article>
  );
}
