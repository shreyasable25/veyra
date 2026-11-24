import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { X, ChevronDown, Search, Heart, User, Bookmark, LogOut, ShieldCheck, LogIn, UserPlus } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import Logo from './Logo';
import { NAV } from './navConfig';

export default function MobileDrawer({ onClose, onSearch }) {
  const [open, setOpen] = useState('Interiors');
  const { user, isAdmin, logout } = useAuth();
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener('keydown', onKey);
    };
  }, [onClose]);

  return (
    <div className="drawer" role="dialog" aria-modal="true" aria-label="Menu">
      <div className="scrim" onClick={onClose} />
      <div className="drawer__panel">
        <div className="drawer__head">
          <Logo />
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close menu">
            <X />
          </button>
        </div>
        <button type="button" className="btn btn--outline btn--block" onClick={onSearch} style={{ justifyContent: 'flex-start', marginBottom: 10 }}>
          <Search /> Search interiors, materials, vendors…
        </button>
        {NAV.map((item) =>
          item.children ? (
            <div key={item.label} className={`drawer__group ${open === item.label ? 'is-open' : ''}`}>
              <button type="button" className="drawer__toggle" onClick={() => setOpen((o) => (o === item.label ? null : item.label))} aria-expanded={open === item.label}>
                {item.label} <ChevronDown />
              </button>
              {open === item.label && (
                <div className="drawer__sub">
                  {item.children.map((c) => (
                    <Link key={c.label} to={c.to} onClick={onClose}>{c.label}</Link>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div key={item.label} className="drawer__group">
              <Link to={item.to} className="drawer__link" onClick={onClose}>{item.label}</Link>
            </div>
          ),
        )}
        {user ? (
          <div className="drawer__account">
            <div className="row" style={{ flexWrap: 'nowrap' }}>
              {user.avatar ? <img className="avatar avatar--img" src={user.avatar} alt="" /> : <span className="avatar">{user.initials}</span>}
              <div style={{ minWidth: 0 }}>
                <strong>{user.name}</strong>
                <div className="xsmall soft">{user.email}</div>
              </div>
            </div>
            <div className="row" style={{ marginTop: 14 }}>
              {isAdmin && <Link to="/admin" className="btn btn--walnut btn--sm" onClick={onClose}><ShieldCheck /> Admin</Link>}
              <Link to="/favorites" className="btn btn--outline btn--sm" onClick={onClose}><Heart /> Favourites</Link>
              <Link to="/collections" className="btn btn--outline btn--sm" onClick={onClose}><Bookmark /> Collections</Link>
              <Link to="/profile" className="btn btn--outline btn--sm" onClick={onClose}><User /> Profile</Link>
              <button type="button" className="btn btn--ghost btn--sm" onClick={() => { logout(); onClose(); }}><LogOut /> Sign out</button>
            </div>
          </div>
        ) : (
          <div className="drawer__account">
            <p className="small muted">Sign in to save favourites, projects and budget plans.</p>
            <div className="row" style={{ marginTop: 12 }}>
              <Link to="/login" className="btn btn--outline btn--sm" onClick={onClose}><LogIn /> Sign in</Link>
              <Link to="/register" className="btn btn--primary btn--sm" onClick={onClose}><UserPlus /> Create account</Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
