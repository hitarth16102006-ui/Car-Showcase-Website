import { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import { useCars } from './context/CarContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Toast from './components/Toast';

const HomePage = lazy(() => import('./pages/HomePage'));
const CarsPage = lazy(() => import('./pages/CarsPage'));
const CarDetailsPage = lazy(() => import('./pages/CarDetailsPage'));
const ContactPage = lazy(() => import('./pages/ContactPage'));
const UtilityPages = () => import('./pages/UtilityPages');
const AboutPage = lazy(() => UtilityPages().then((module) => ({ default: module.AboutPage })));
const ComparePage = lazy(() => UtilityPages().then((module) => ({ default: module.ComparePage })));
const GaragePage = lazy(() => UtilityPages().then((module) => ({ default: module.GaragePage })));
const LoginPage = lazy(() => UtilityPages().then((module) => ({ default: module.LoginPage })));
const AdminPage = lazy(() => UtilityPages().then((module) => ({ default: module.AdminPage })));
const NotFoundPage = lazy(() => UtilityPages().then((module) => ({ default: module.NotFoundPage })));
const LegalPage = lazy(() => UtilityPages().then((module) => ({ default: module.LegalPage })));
const DetailOverview = lazy(() => import('./pages/CarDetailsPage').then((module) => ({ default: module.DetailOverview })));
const DetailSpecs = lazy(() => import('./pages/CarDetailsPage').then((module) => ({ default: module.DetailSpecs })));
const DetailFeatures = lazy(() => import('./pages/CarDetailsPage').then((module) => ({ default: module.DetailFeatures })));
const DetailEmi = lazy(() => import('./pages/CarDetailsPage').then((module) => ({ default: module.DetailEmi })));

const appName = import.meta.env.VITE_APP_NAME || 'AUTOVERSE';

function Layout() {
  const { toasts, dismissToast, user } = useCars();
  const location = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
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
    document.title = `${pageTitle} | ${appName}`;
  }, [location.pathname]);

  return (
    <>
      <a href="#mainContent" className="skip-link">Skip to main content</a>
      <Navbar />
      <Suspense fallback={<main className="av-route-loading" role="status">Preparing your AUTOVERSE experience…</main>}>
        <Outlet context={{ user }} />
      </Suspense>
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
