import { useEffect, useMemo, useState } from 'react';
import { Link, NavLink, Outlet, useParams } from 'react-router-dom';
import { useCars } from '../context/CarContext';
import CarImage from '../components/CarImage';
import TestDriveModal from '../components/TestDriveModal';
import { formatPriceCr } from '../utils/carHelpers';

export default function CarDetailsPage() {
  const { id } = useParams();
  const { cars, loading, error, reloadCars, garage, comparison, toggleGarage, toggleComparison } = useCars();
  const car = cars.find((item) => item.id === id);
  const [selectedColor, setSelectedColor] = useState('');
  const [selectedVariantIndex, setSelectedVariantIndex] = useState(0);
  const [imageIndex, setImageIndex] = useState(0);
  const [bookingOpen, setBookingOpen] = useState(false);

  useEffect(() => {
    setSelectedColor(car?.colors?.[0]?.name || '');
    setSelectedVariantIndex(0);
    setImageIndex(0);
  }, [car?.id]);

  const images = useMemo(() => {
    const colorSet = car?.colorImages?.[selectedColor];
    return ['front', 'side', 'interior', 'back']
      .map((angle) => colorSet?.[angle] || car?.images?.[angle])
      .filter(Boolean);
  }, [car, selectedColor]);

  if (loading) {
    return (
      <main id="mainContent" className="av-page">
        <div className="av-state-card" role="status">Loading vehicle details…</div>
      </main>
    );
  }

  if (error) {
    return (
      <main id="mainContent" className="av-page">
        <div className="av-state-card" role="alert">
          <p>{error}</p>
          <button className="btn" type="button" onClick={reloadCars}>Retry</button>
        </div>
      </main>
    );
  }

  if (!car) {
    return (
      <main id="mainContent" className="av-page">
        <div className="av-state-card">
          <p className="eyebrow">NOT IN COLLECTION</p>
          <h1>Vehicle not found.</h1>
          <p>This car may have been removed or the link may be out of date.</p>
          <Link className="btn" to="/cars">Back to collection <span aria-hidden="true">→</span></Link>
        </div>
      </main>
    );
  }

  const variants = car.variants || [];
  const selectedVariant = variants[selectedVariantIndex] || variants[0] || {};
  const price = formatPriceCr(selectedVariant.priceCr);
  const safeImageIndex = images.length > 0 ? imageIndex % images.length : 0;
  const moveImage = (direction) => setImageIndex((current) => (current + direction + images.length) % images.length);
  const isSaved = garage.includes(car.id);
  const isCompared = comparison.includes(car.id);

  return (
    <main id="mainContent" className="av-page av-details-page">
      <div className="av-breadcrumb">
        <Link to="/">Home</Link>
        <span aria-hidden="true">/</span>
        <Link to="/cars">Cars</Link>
        <span aria-hidden="true">/</span>
        <span>{car.name}</span>
      </div>

      <section className="av-detail-hero">
        <div className="av-detail-gallery">
          <div className="av-detail-main-image">
            <CarImage
              src={images[safeImageIndex] || null}
              alt={`${car.name}${selectedColor ? ` in ${selectedColor}` : ''}`}
              brand={car.brand}
              loading="eager"
            />
            {images.length > 1 && (
              <div className="av-gallery-controls">
                <button type="button" onClick={() => moveImage(-1)} aria-label="Previous photo">←</button>
                <span>{safeImageIndex + 1} / {images.length}</span>
                <button type="button" onClick={() => moveImage(1)} aria-label="Next photo">→</button>
              </div>
            )}
          </div>
          {images.length > 1 && (
            <div className="av-gallery-thumbnails">
              {images.map((image, index) => (
                <button
                  type="button"
                  className={index === safeImageIndex ? 'is-selected' : ''}
                  key={`${image}-${index}`}
                  onClick={() => setImageIndex(index)}
                  aria-label={`View photo ${index + 1}`}
                >
                  <img src={image} alt="" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="av-detail-summary">
          <p className="eyebrow">{car.brand} · {selectedVariant.fuelType || car.specs?.fuelType || 'Premium'}</p>
          <h1>{car.name}</h1>
          <p className="av-detail-description">{car.description}</p>
          <p className="av-detail-price">{price}<small>{variants.length > 1 ? selectedVariant.label : 'starting price'}</small></p>

          {variants.length > 1 && (
            <fieldset className="av-variant-picker">
              <legend>Select variant</legend>
              <div>
                {variants.map((variant, index) => (
                  <button
                    type="button"
                    key={variant.id || variant.label}
                    className={`av-variant-button ${index === selectedVariantIndex ? 'is-selected' : ''}`}
                    onClick={() => setSelectedVariantIndex(index)}
                    aria-pressed={index === selectedVariantIndex}
                  >
                    <span>{variant.label}</span>
                    <small>{formatPriceCr(variant.priceCr)}</small>
                  </button>
                ))}
              </div>
            </fieldset>
          )}

          {car.colors?.length > 0 && (
            <fieldset className="av-color-picker">
              <legend>Available colours {selectedColor && <span>· {selectedColor}</span>}</legend>
              <div>
                {car.colors.map((color) => (
                  <button
                    type="button"
                    key={color.name}
                    style={{ '--swatch': color.hex }}
                    className={selectedColor === color.name ? 'is-selected' : ''}
                    onClick={() => { setSelectedColor(color.name); setImageIndex(0); }}
                    aria-label={color.name}
                    aria-pressed={selectedColor === color.name}
                  />
                ))}
              </div>
            </fieldset>
          )}

          <div className="av-detail-actions">
            <button type="button" className="btn" onClick={() => setBookingOpen(true)}>
              Book a test drive <span className="arrow" aria-hidden="true">→</span>
            </button>
            <button
              type="button"
              className="btn learn-btn"
              onClick={() => toggleGarage(car.id)}
              aria-pressed={isSaved}
            >
              {isSaved ? '♥ Saved to garage' : '♡ Save to garage'}
            </button>
            <button
              type="button"
              className="av-outline-button"
              onClick={() => toggleComparison(car.id)}
              aria-pressed={isCompared}
            >
              {isCompared ? 'Remove from compare' : 'Add to compare'}
            </button>
          </div>

          <dl className="av-performance-strip">
            <div><dt>Power</dt><dd>{selectedVariant.power ? `${selectedVariant.power} bhp` : '—'}</dd></div>
            <div><dt>0–100 km/h</dt><dd>{selectedVariant.accel || '—'}</dd></div>
            <div><dt>Top speed</dt><dd>{selectedVariant.topSpeed ? `${selectedVariant.topSpeed} km/h` : '—'}</dd></div>
          </dl>
        </div>
      </section>

      <nav className="av-detail-tabs" aria-label={`${car.name} information`}>
        <NavLink to={`/cars/${car.id}`} end>Overview</NavLink>
        <NavLink to={`/cars/${car.id}/specs`}>Specifications</NavLink>
        <NavLink to={`/cars/${car.id}/features`}>Features &amp; reviews</NavLink>
        <NavLink to={`/cars/${car.id}/emi`}>EMI calculator</NavLink>
      </nav>
      <section className="av-detail-content"><Outlet context={{ car, variant: selectedVariant }} /></section>

      <section className="av-similar-cars">
        <div><p className="eyebrow">KEEP EXPLORING</p><h2>More to discover</h2></div>
        <Link className="btn learn-btn" to={`/cars?brand=${encodeURIComponent(car.brand)}`}>
          More from {car.brand} <span className="arrow" aria-hidden="true">→</span>
        </Link>
      </section>
      {bookingOpen && <TestDriveModal car={car} cars={cars} onClose={() => setBookingOpen(false)} />}
    </main>
  );
}
