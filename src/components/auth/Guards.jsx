import { Link, Navigate, Outlet, useLocation } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import EmptyState from '../common/EmptyState';

/** Only signed-in users may see nested routes */
export function RequireAuth() {
  const { user } = useAuth();
  const { pathname, search } = useLocation();
  if (!user) return <Navigate to={`/login?next=${encodeURIComponent(pathname + search)}`} replace />;
  return <Outlet />;
}

/** Only admins may see nested routes */
export function RequireAdmin() {
  const { user, isAdmin } = useAuth();
  const { pathname } = useLocation();
  if (!user) return <Navigate to={`/login?next=${encodeURIComponent(pathname)}`} replace />;
  if (!isAdmin) {
    return (
      <div className="container" style={{ paddingTop: 'calc(var(--nav-h) + 60px)', paddingBottom: 80 }}>
        <EmptyState icon={ShieldAlert} title="Admins only" text="Your account doesn't have access to the admin dashboard." action={<Link to="/" className="btn btn--primary">Back to home</Link>} />
      </div>
    );
  }
  return <Outlet />;
}

/** Signed-in users are sent away from login/register */
export function GuestOnly() {
  const { user } = useAuth();
  const { search } = useLocation();
  const next = new URLSearchParams(search).get('next');
  if (user) return <Navigate to={next && next.startsWith('/') ? next : user.role === 'admin' ? '/admin' : '/profile'} replace />;
  return <Outlet />;
}
