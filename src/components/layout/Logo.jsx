import { Link } from 'react-router-dom';

export default function Logo({ to = '/', sub = true }) {
  return (
    <Link to={to} className="logo" aria-label="Veyra home">
      <svg className="logo__mark" viewBox="0 0 32 32" fill="none" aria-hidden="true">
        <path d="M5 27V13L16 5l11 8v14" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M11 27V17h10v10" stroke="#8A9479" strokeWidth="1.6" />
        <path d="M16 17v10" stroke="currentColor" strokeWidth="1" opacity=".5" />
      </svg>
      <span className="logo__word">
        Veyra
        {sub && <small>Home interiors</small>}
      </span>
    </Link>
  );
}
