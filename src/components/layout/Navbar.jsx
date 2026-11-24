import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Search, Heart, Menu, ChevronDown, User, FolderOpen, Bookmark, Clock, Wallet, Users, Settings, LogOut, ShieldCheck, FileText } from 'lucide-react';
import Logo from './Logo';
import MobileDrawer from './MobileDrawer';
import SearchOverlay from './SearchOverlay';
import { NAV } from './navConfig';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { cx } from '../../utils/helpers';

export default function Navbar() {
  const { pathname, search } = useLocation();
  const { favorites } = useApp();
  const { user, isAdmin, logout } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const signOut = () => {
    logout();
    toast('You have been signed out');
    navigate('/');
  };
  const [scrolled, setScrolled] = useState(false);
  const [openMenu, setOpenMenu] = useState(null);
  const [drawer, setDrawer] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef(null);
  const closeTimer = useRef();

  const overHero = pathname === '/';

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setOpenMenu(null);
    setDrawer(false);
    setProfileOpen(false);
    setSearchOpen(false);
  }, [pathname, search]);

  useEffect(() => {
    const onDoc = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) setProfileOpen(false);
    };
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    document.addEventListener('mousedown', onDoc);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDoc);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  const enter = (label) => {
    clearTimeout(closeTimer.current);
    setOpenMenu(label);
  };
  const leave = () => {
    closeTimer.current = setTimeout(() => setOpenMenu(null), 140);
  };

  const transparent = overHero && !scrolled && !drawer;

  return (
    <>
      <header className={cx('nav', transparent ? 'is-transparent' : 'is-solid')}>
        <div className="container nav__inner">
          <Logo />
          <nav className="nav__links" aria-label="Primary">
            {NAV.map((item) =>
              item.children ? (
                <div key={item.label} className={cx('nav__item', openMenu === item.label && 'is-open')} onMouseEnter={() => enter(item.label)} onMouseLeave={leave}>
                  <button
                    type="button"
                    className={cx('nav__link', pathname.startsWith(item.to) && item.to !== '/' && 'active')}
                    aria-expanded={openMenu === item.label}
                    onClick={() => setOpenMenu((m) => (m === item.label ? null : item.label))}
                  >
                    {item.label} <ChevronDown />
                  </button>
                  {openMenu === item.label && (
                    <div className={cx('dropdown', item.mega && 'mega')}>
                      {item.children.map((c) => {
                        const Icon = c.icon;
                        return (
                          <Link key={c.label} to={c.to}>
                            {Icon && <Icon />}
                            <span className="dd-text">
                              {c.label}
                              <small>{c.note}</small>
                            </span>
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </div>
              ) : (
                <NavLink key={item.label} to={item.to} end={item.to === '/'} className="nav__link">
                  {item.label}
                </NavLink>
              ),
            )}
          </nav>
          <div className="nav__actions">
            <button type="button" className="icon-btn" onClick={() => setSearchOpen(true)} aria-label="Search (Ctrl+K)">
              <Search />
            </button>
            {user ? (
              <>
                <Link to="/favorites" className="icon-btn hide-xs" aria-label={`Favourites (${favorites.length})`}>
                  <Heart />
                  {favorites.length > 0 && <span className="count-dot">{favorites.length}</span>}
                </Link>
                <div className="profile-menu" ref={profileRef}>
                  <button type="button" className="icon-btn" onClick={() => setProfileOpen((o) => !o)} aria-label="Account menu" aria-expanded={profileOpen}>
                    {user.avatar ? <img className="avatar avatar--img" src={user.avatar} alt="" /> : <span className="avatar">{user.initials}</span>}
                  </button>
                  {profileOpen && (
                    <div className="dropdown">
                      <div className="profile-menu__head">
                        {user.avatar ? <img className="avatar avatar--img" src={user.avatar} alt="" /> : <span className="avatar">{user.initials}</span>}
                        <div style={{ minWidth: 0 }}>
                          <strong style={{ fontSize: 14 }}>{user.name}</strong>
                          <div className="xsmall soft" style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{user.email}</div>
                        </div>
                      </div>
                      <hr />
                      {isAdmin && <Link to="/admin"><ShieldCheck /> Admin dashboard</Link>}
                      <Link to="/profile"><User /> My profile</Link>
                      <Link to="/projects"><FolderOpen /> My projects</Link>
                      <Link to="/favorites"><Heart /> Favourites</Link>
                      <Link to="/collections"><Bookmark /> Collections</Link>
                      <Link to="/profile?tab=recent"><Clock /> Recently viewed</Link>
                      <Link to="/profile?tab=budgets"><Wallet /> Budget plans</Link>
                      <Link to="/profile?tab=quotes"><FileText /> Quote requests</Link>
                      <Link to="/favorites?type=vendor"><Users /> Saved vendors</Link>
                      <Link to="/profile?tab=account"><Settings /> Account settings</Link>
                      <hr />
                      <button type="button" onClick={signOut}><LogOut /> Sign out</button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <>
                <Link to={`/login?next=${encodeURIComponent(pathname + search)}`} className="nav__signin hide-xs">Sign in</Link>
                <Link to="/register" className={cx('btn btn--sm', transparent ? 'btn--light' : 'btn--primary', 'nav__join')}>Join</Link>
              </>
            )}
            <button type="button" className="icon-btn nav__burger" onClick={() => setDrawer(true)} aria-label="Open menu">
              <Menu />
            </button>
          </div>
        </div>
      </header>
      {drawer && <MobileDrawer onClose={() => setDrawer(false)} onSearch={() => { setDrawer(false); setSearchOpen(true); }} />}
      {searchOpen && <SearchOverlay onClose={() => setSearchOpen(false)} />}
    </>
  );
}
