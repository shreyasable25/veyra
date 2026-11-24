import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export default function SectionHead({ eyebrow, title, lead, to, linkLabel = 'View all', align }) {
  return (
    <div className="section-head" style={align === 'center' ? { justifyContent: 'center', textAlign: 'center' } : undefined}>
      <div>
        {eyebrow && <span className="eyebrow">{eyebrow}</span>}
        <h2>{title}</h2>
        {lead && <p className="lead" style={align === 'center' ? { margin: '12px auto 0' } : undefined}>{lead}</p>}
      </div>
      {to && (
        <Link to={to} className="link-arrow">
          {linkLabel} <ArrowRight />
        </Link>
      )}
    </div>
  );
}
