import { Suspense, lazy, useEffect, useRef } from 'react';
import { BrowserRouter, Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import { useCars } from './context/CarContext';
import { APP_NAME } from './config/env';
import ErrorBoundary from './components/ErrorBoundary';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Toast from './components/Toast';
import { DetailEmi, DetailFeatures, DetailOverview, DetailSpecs } from './pages/CarDetailTabs';

const HomePage = lazy(() => import('./pages/HomePage'));
const CarsPage = lazy(() => import('./pages/CarsPage'));
const CarDetailsPage = lazy(() => import('./pages/CarDetailsPage'));
const ContactPage = lazy(() => import('./pages/ContactPage'));
const AboutPage = lazy(() => import('./pages/UtilityPages').then((module) => ({ default: module.AboutPage })));
const ComparePage = lazy(() => import('./pages/UtilityPages').then((module) => ({ default: module.ComparePage })));
const GaragePage = lazy(() => import('./pages/UtilityPages').then((module) => ({ default: module.GaragePage })));
const LoginPage = lazy(() => import('./pages/UtilityPages').then((module) => ({ default: module.LoginPage })));
const AdminPage = lazy(() => import('./pages/UtilityPages').then((module) => ({ default: module.AdminPage })));
const NotFoundPage = lazy(() => import('./pages/UtilityPages').then((module) => ({ default: module.NotFoundPage })));
const LegalPage = lazy(() => import('./pages/UtilityPages').then((module) => ({ default: module.LegalPage })));

function getCarDetailBase(pathname) {
  const match = pathname.match(/^\/cars\/([^/]+)/);
  return match ? `/cars/${match[1]}` : null;
}

function Layout() {
  const { toasts, dismissToast, user } = useCars();
  const location = useLocation();
  const prevPathRef = useRef(location.pathname);

  useEffect(() => {
    const prevBase = getCarDetailBase(prevPathRef.current);
    const nextBase = getCarDetailBase(location.pathname);
    const switchingDetailTabs = prevBase && nextBase && prevBase === nextBase;

    if (!switchingDetailTabs) {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
    prevPathRef.current = location.pathname;

    const pageTitle = location.pathname.startsWith('/cars/') ? 'Car Details'
      : location.pathname === '/cars' ? 'Cars'
        : location.pathname === '/contact' ? 'Contact'
          : location.pathname === '/about' ? 'About'
            : location.pathname === '/garage' ? 'My Garage'
              : location.pathname === '/compare' ? 'Compare'
                : location.pathname === '/admin' ? 'Add a Car'
                  : location.pathname === '/login' || location.pathname === '/signup' ? 'Your Account'
                    : location.pathname === '/terms' ? 'Terms'
                      : location.pathname === '/privacy' ? 'Privacy'
                        : location.pathname === '/' ? 'Premium Car Showcase' : 'Page Not Found';
    document.title = `${pageTitle} | ${APP_NAME}`;
  }, [location.pathname]);

  return (
    <>
      <a href="#mainContent" className="skip-link">Skip to main content</a>
      <Navbar />
      <ErrorBoundary>
        <Suspense fallback={<main id="mainContent" className="av-route-loading" role="status">Preparing your AUTOVERSE experience…</main>}>
          <Outlet context={{ user }} />
        </Suspense>
      </ErrorBoundary>
      <Footer />
      <Toast items={toasts} onDismiss={dismissToast} />
    </>
  );
}

function ProtectedRoute() {
  const { user } = useCars();
  const location = useLocation();
  return user ? <Outlet /> : <Navigate to="/login" replace state={{ from: location }} />;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<HomePage />} />
          <Route path="cars" element={<CarsPage />} />
          <Route path="cars/:id" element={<CarDetailsPage />}>
            <Route index element={<DetailOverview />} />
            <Route path="specs" element={<DetailSpecs />} />
            <Route path="features" element={<DetailFeatures />} />
            <Route path="emi" element={<DetailEmi />} />
          </Route>
          <Route path="compare" element={<ComparePage />} />
          <Route path="garage" element={<GaragePage />} />
          <Route path="about" element={<AboutPage />} />
          <Route path="contact" element={<ContactPage />} />
          <Route path="login" element={<LoginPage />} />
          <Route path="signup" element={<LoginPage />} />
          <Route path="terms" element={<LegalPage type="terms" />} />
          <Route path="privacy" element={<LegalPage type="privacy" />} />
          <Route element={<ProtectedRoute />}>
            <Route path="admin" element={<AdminPage />} />
          </Route>
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
