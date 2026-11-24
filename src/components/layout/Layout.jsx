import { Suspense, useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Navbar from './Navbar';
import Footer from './Footer';
import ToastStack from '../common/ToastStack';
import Pickers from '../common/Pickers';
import PageLoader from '../common/PageLoader';

export default function Layout() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);
  return (
    <>
      <a href="#main" className="visually-hidden">Skip to content</a>
      <Navbar />
      <main id="main">
        <Suspense fallback={<PageLoader />}>
          <Outlet />
        </Suspense>
      </main>
      <Footer />
      <ToastStack />
      <Pickers />
    </>
  );
}
