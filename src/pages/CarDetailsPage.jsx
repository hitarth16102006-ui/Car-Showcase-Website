import { useEffect, useMemo, useState } from 'react';
import { Link, NavLink, Navigate, Outlet, useOutletContext, useParams } from 'react-router-dom';
import { useCars } from '../context/CarContext';
import TestDriveModal from '../components/TestDriveModal';

export default function CarDetailsPage() {
  const { id } = useParams();
  const { cars, loading, error, reloadCars, garage, comparison, toggleGarage, toggleComparison } = useCars();
  const car = cars.find((item) => item.id === id);
  const [selectedColor, setSelectedColor] = useState('');
  const [imageIndex, setImageIndex] = useState(0);
  const [bookingOpen, setBookingOpen] = useState(false);

  useEffect(() => {
    setSelectedColor(car?.colors?.[0]?.name || '');
    setImageIndex(0);
  }, [car?.id]);

  const images = useMemo(() => {
    const colorSet = car?.colorImages?.[selectedColor];
    return ['front', 'side', 'interior', 'back']
      .map((angle) => colorSet?.[angle] || car?.images?.[angle])
      .filter(Boolean);
  }, [car, selectedColor]);

  if (loading) return <main className="av-page"><div className="av-state-card" role="status">Loading vehicle details…</div></main>;
  if (error) return <main className="av-page"><div className="av-state-card" role="alert"><p>{error}</p><button className="btn" type="button" onClick={reloadCars}>Retry</button></div></main>;
  if (!car) return <Navigate to="/cars" replace />;

  const variant = car.variants?.[0];
  const price = variant?.priceCr ? `₹${variant.priceCr.toFixed(2)} Cr` : 'Price on request';
  const moveImage = (direction) => setImageIndex((current) => (current + direction + images.length) % images.length);

  return (
    <main id="mainContent" className="av-page av-details-page">
      <div className="av-breadcrumb"><Link to="/">Home</Link><span>/</span><Link to="/cars">Cars</Link><span>/</span><span>{car.name}</span></div>
      <section className="av-detail-hero">
        <div className="av-detail-gallery">
          <div className="av-detail-main-image">
            {images.length > 0
              ? <img src={images[imageIndex % images.length]} alt={`${car.name}${selectedColor ? ` in ${selectedColor}` : ''}`} />
              : <div className="av-car-placeholder">{car.brand}</div>}
            {images.length > 1 && <div className="av-gallery-controls">
              <button type="button" onClick={() => moveImage(-1)} aria-label="Previous photo">←</button>
              <span>{imageIndex + 1} / {images.length}</span>
              <button type="button" onClick={() => moveImage(1)} aria-label="Next photo">→</button>
            </div>}
          </div>
          {images.length > 1 && <div className="av-gallery-thumbnails">{images.map((image, index) => <button type="button" className={index === imageIndex ? 'is-selected' : ''} key={image} onClick={() => setImageIndex(index)} aria-label={`View photo ${index + 1}`}><img src={image} alt="" /></button>)}</div>}
        </div>
        <div className="av-detail-summary">
          <p className="eyebrow">{car.brand} · {car.specs?.fuelType || 'Premium'}</p>
          <h1>{car.name}</h1>
          <p className="av-detail-description">{car.description}</p>
          <p className="av-detail-price">{price}<small>starting price</small></p>
          {car.colors?.length > 0 && <fieldset className="av-color-picker"><legend>Available colours {selectedColor && <span>· {selectedColor}</span>}</legend><div>{car.colors.map((color) => <button type="button" key={color.name} style={{ '--swatch': color.hex }} className={selectedColor === color.name ? 'is-selected' : ''} onClick={() => { setSelectedColor(color.name); setImageIndex(0); }} aria-label={color.name} aria-pressed={selectedColor === color.name} />)}</div></fieldset>}
          <div className="av-detail-actions">
            <button type="button" className="btn" onClick={() => setBookingOpen(true)}>Book a test drive <span className="arrow">→</span></button>
            <button type="button" className="btn learn-btn" onClick={() => toggleGarage(car.id)}>{garage.includes(car.id) ? '♥ Saved to garage' : '♡ Save to garage'}</button>
            <button type="button" className="av-outline-button" onClick={() => toggleComparison(car.id)}>{comparison.includes(car.id) ? 'Remove from compare' : 'Add to compare'}</button>
          </div>
          <dl className="av-performance-strip">
            <div><dt>Power</dt><dd>{variant?.power ? `${variant.power} bhp` : '—'}</dd></div>
            <div><dt>0–100 km/h</dt><dd>{variant?.accel || '—'}</dd></div>
            <div><dt>Top speed</dt><dd>{variant?.topSpeed ? `${variant.topSpeed} km/h` : '—'}</dd></div>
          </dl>
        </div>
      </section>

      <nav className="av-detail-tabs" aria-label={`${car.name} information`}>
        <NavLink to={`/cars/${car.id}`} end>Overview</NavLink>
        <NavLink to={`/cars/${car.id}/specs`}>Specifications</NavLink>
        <NavLink to={`/cars/${car.id}/features`}>Features &amp; reviews</NavLink>
        <NavLink to={`/cars/${car.id}/emi`}>EMI calculator</NavLink>
      </nav>
      <section className="av-detail-content"><Outlet context={{ car }} /></section>

      <section className="av-similar-cars">
        <div><p className="eyebrow">KEEP EXPLORING</p><h2>More to discover</h2></div>
        <Link className="btn learn-btn" to={`/cars?brand=${encodeURIComponent(car.brand)}`}>More from {car.brand} <span className="arrow">→</span></Link>
      </section>
      {bookingOpen && <TestDriveModal car={car} cars={cars} onClose={() => setBookingOpen(false)} />}
    </main>
  );
}

function useCar() {
  return useOutletContext().car;
}

export function DetailOverview() {
  const car = useCar();
  const reviews = car.reviews || [];
  return (
    <>
      <section className="av-detail-copy">
        <p className="eyebrow">THE EXPERIENCE</p><h2>Made to move you.</h2>
        <p>{car.description} Discover the details that make the {car.name} a singular expression of {car.brand} design and engineering.</p>
      </section>
      <section className="av-detail-reviews"><div className="av-subheading"><div><p className="eyebrow">OWNER STORIES</p><h2>What drivers say</h2></div><span>★ {reviews.length ? (reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length).toFixed(1) : '5.0'} / 5</span></div>
        {reviews.length ? <div className="av-review-grid">{reviews.slice(0, 3).map((review, index) => <article className="av-review-card" key={`${review.initials}-${index}`}><div aria-label={`${review.rating} out of 5 stars`}>{'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}</div><p>“{review.text}”</p><strong>{review.name}</strong></article>)}</div> : <p>Owner reviews are coming soon.</p>}
      </section>
    </>
  );
}

export function DetailSpecs() {
  const car = useCar();
  const variant = car.variants?.[0] || {};
  const specs = [
    ['Starting price', variant.priceCr ? `₹${variant.priceCr.toFixed(2)} Cr` : 'Price on request'],
    ['Engine', car.specs?.engine || '—'],
    ['Transmission', car.specs?.transmission || '—'],
    ['Fuel type', car.specs?.fuelType || variant.fuelType || '—'],
    ['Power', variant.power ? `${variant.power} bhp` : '—'],
    ['Torque', variant.torque ? `${variant.torque} Nm` : '—'],
    ['0–100 km/h', variant.accel || '—'],
    ['Top speed', variant.topSpeed ? `${variant.topSpeed} km/h` : '—'],
    ['Seating', car.specs?.seating || '—']
  ];
  return <section className="av-detail-copy"><p className="eyebrow">ENGINEERED WITH INTENT</p><h2>{car.name} specifications</h2><dl className="av-spec-grid">{specs.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl></section>;
}

export function DetailFeatures() {
  const car = useCar();
  return <section className="av-detail-copy"><p className="eyebrow">THOUGHTFUL BY DESIGN</p><h2>Features &amp; reviews</h2><ul className="av-feature-list">{(car.features || []).map((feature) => <li key={feature}><span aria-hidden="true">✓</span>{feature}</li>)}</ul><DetailOverview /></section>;
}

export function DetailEmi() {
  const car = useCar();
  const [amount, setAmount] = useState(String(Math.round((car.variants?.[0]?.priceCr || 1) * 10000000 * 0.8)));
  const [rate, setRate] = useState('9');
  const [years, setYears] = useState('5');
  const monthlyPayment = useMemo(() => {
    const principal = Number(amount);
    const monthlyRate = Number(rate) / 1200;
    const months = Number(years) * 12;
    if (!principal || !months) return 0;
    if (!monthlyRate) return principal / months;
    return principal * monthlyRate * ((1 + monthlyRate) ** months) / (((1 + monthlyRate) ** months) - 1);
  }, [amount, rate, years]);

  return (
    <section className="av-emi-layout"><div><p className="eyebrow">PLAN YOUR DRIVE</p><h2>EMI calculator</h2><p>Estimate a monthly payment for the {car.name}. This is an illustration, not a financing offer.</p>
      <label className="av-field"><span>Loan amount (₹)</span><input type="number" min="1" value={amount} onChange={(event) => setAmount(event.target.value)} /></label>
      <label className="av-field"><span>Annual interest rate (%)</span><input type="number" min="0" max="40" step="0.1" value={rate} onChange={(event) => setRate(event.target.value)} /></label>
      <label className="av-field"><span>Loan term</span><select value={years} onChange={(event) => setYears(event.target.value)}><option value="3">3 years</option><option value="5">5 years</option><option value="7">7 years</option></select></label>
    </div><aside className="av-emi-result"><span>Estimated monthly payment</span><strong>₹{Math.round(monthlyPayment).toLocaleString('en-IN')}</strong><small>Based on {years} years at {rate}% p.a.</small></aside></section>
  );
}
