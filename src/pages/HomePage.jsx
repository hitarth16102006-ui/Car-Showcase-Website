import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useCars } from '../context/CarContext';
import CarCard from '../components/CarCard';
import QuickViewModal from '../components/QuickViewModal';

export default function HomePage() {
  const { cars, garage, comparison, toggleGarage, toggleComparison, loading, error, reloadCars } = useCars();
  const [quickView, setQuickView] = useState(null);
  const featured = useMemo(() => cars.slice(0, 6), [cars]);
  const brands = useMemo(() => [...new Set(cars.map((car) => car.brand))], [cars]);

  return (
    <main id="mainContent" className="av-home">
      <section className="hero av-hero">
        <div className="hero-overlay" />
        <div className="hero-content">
          <p className="hero-small">Premium automotive experience</p>
          <h1 className="hero-heading">
            <span className="word">Drive</span>{' '}
            <span className="word">Your</span>{' '}
            <span className="word highlight">Dream</span>{' '}
            <span className="word highlight">Car</span>
          </h1>
          <p className="hero-text">Explore the world&apos;s most coveted automobiles. From Porsche to Ferrari — your perfect drive awaits.</p>
          <div className="hero-buttons">
            <Link to="/cars" className="btn btn-explorecars">Explore cars <span className="arrow" aria-hidden="true">→</span></Link>
            <a href="#why-choose-us" className="btn learn-btn">Discover AUTOVERSE</a>
          </div>
          <div className="av-hero-note"><span>{cars.length}</span> remarkable machines · One destination</div>
        </div>
      </section>

      <div className="brand-strip" aria-label="Featured brands">
        <div className="brand-track">
          {brands.map((brand) => (
            <div className="brand-group" key={brand}><span>{brand.toUpperCase()}</span><b aria-hidden="true">✦</b></div>
          ))}
          <div className="brand-track-dup" aria-hidden="true">
            {brands.map((brand) => (
              <div className="brand-group" key={`${brand}-dup`}><span>{brand.toUpperCase()}</span><b>✦</b></div>
            ))}
          </div>
        </div>
      </div>

      <section className="featured-cars av-section" id="featured-cars">
        <div className="section-heading">
          <p className="eyebrow">THE COLLECTION</p>
          <h2 className="section-title">Featured Cars</h2>
          <p className="section-subtitle">A handpicked collection of the world&apos;s finest performance and luxury cars.</p>
        </div>
        {loading ? (
          <CarSkeleton />
        ) : error ? (
          <div className="av-state-card" role="alert">
            <h3>We couldn&apos;t load the collection.</h3>
            <p>{error}</p>
            <button className="btn" type="button" onClick={reloadCars}>Retry</button>
          </div>
        ) : (
          <div className="cars-grid">
            {featured.map((car) => (
              <CarCard
                key={car.id}
                car={car}
                saved={garage.includes(car.id)}
                compared={comparison.includes(car.id)}
                onToggleGarage={toggleGarage}
                onToggleCompare={toggleComparison}
                onQuickView={setQuickView}
                headingLevel="h3"
              />
            ))}
          </div>
        )}
        <div className="section-cta"><Link to="/cars" className="btn">Explore all {cars.length} cars <span className="arrow" aria-hidden="true">→</span></Link></div>
      </section>

      <section className="why-choose-us av-section" id="why-choose-us">
        <div className="section-heading">
          <p className="eyebrow">THE AUTOVERSE DIFFERENCE</p>
          <h2 className="section-title">The extraordinary, made effortless.</h2>
        </div>
        <div className="features-grid">
          {[
            ['01', 'A considered collection', 'A curated selection of exceptional automobiles from the world’s most respected marques.'],
            ['02', 'Confidence in every detail', 'Explore clear specifications, real reviews and transparent pricing before you decide.'],
            ['03', 'Your shortlist, your way', 'Save the cars you love and compare performance side by side, whenever you like.'],
            ['04', 'Personal concierge', 'Our team helps arrange private viewings and test drives around your schedule.']
          ].map(([number, title, copy]) => (
            <article className="feature-card" key={number}><div className="feature-icon">{number}</div><h3>{title}</h3><p>{copy}</p></article>
          ))}
        </div>
      </section>

      <section className="popular-brands av-section">
        <div className="section-heading"><p className="eyebrow">THE WORLD&apos;S GREAT MARQUES</p><h2 className="section-title">Find your marque.</h2><p className="section-subtitle">Explore the brands behind the machines.</p></div>
        <div className="brands-grid">
          {brands.slice(0, 12).map((brand) => (
            <Link key={brand} className="av-brand-tile" to={`/cars?brand=${encodeURIComponent(brand)}`}>
              <span>{brand}</span><span aria-hidden="true">↗</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="statistics av-section">
        <div className="section-heading"><p className="eyebrow">A PASSION FOR THE DRIVE</p><h2 className="section-title">Curated for the curious.</h2></div>
        <div className="stats-grid">
          <div className="stat-box"><h3 className="stat-number">{cars.length}</h3><p className="stat-label">Exceptional cars</p></div>
          <div className="stat-box"><h3 className="stat-number">{brands.length}</h3><p className="stat-label">Iconic marques</p></div>
          <div className="stat-box"><h3 className="stat-number">1:1</h3><p className="stat-label">Personal attention</p></div>
          <div className="stat-box"><h3 className="stat-number">∞</h3><p className="stat-label">Ways to find your drive</p></div>
        </div>
      </section>

      <section className="newsletter av-home-cta">
        <div className="newsletter-box">
          <p className="eyebrow">YOUR NEXT CHAPTER</p>
          <h2 className="newsletter-title">A better drive starts here.</h2>
          <p className="newsletter-text">Explore our collection, save your favourites and arrange a private test drive.</p>
          <div className="av-cta-actions"><Link to="/cars" className="btn">Explore the collection <span className="arrow" aria-hidden="true">→</span></Link><Link to="/contact?type=test-drive" className="btn learn-btn">Book a test drive</Link></div>
        </div>
      </section>
      {quickView && <QuickViewModal car={quickView} cars={cars} onClose={() => setQuickView(null)} />}
    </main>
  );
}

function CarSkeleton() {
  return <div className="cars-grid" aria-label="Loading cars">{Array.from({ length: 3 }, (_, index) => <div className="av-skeleton-card" key={index}><div /><span /></div>)}</div>;
}
