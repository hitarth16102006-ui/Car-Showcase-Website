import { useEffect, useMemo, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { formatPriceCr } from '../utils/carHelpers';

function useCarContext() {
  return useOutletContext();
}

export function ReviewsSection({ reviews }) {
  const safeReviews = reviews || [];
  const average = safeReviews.length
    ? (safeReviews.reduce((sum, review) => sum + (review.rating || 0), 0) / safeReviews.length).toFixed(1)
    : '5.0';

  return (
    <section className="av-detail-reviews">
      <div className="av-subheading">
        <div>
          <p className="eyebrow">OWNER STORIES</p>
          <h2>What drivers say</h2>
        </div>
        <span>★ {average} / 5</span>
      </div>
      {safeReviews.length ? (
        <div className="av-review-grid">
          {safeReviews.slice(0, 3).map((review, index) => {
            const stars = Math.max(0, Math.min(5, Math.round(review.rating || 0)));
            return (
              <article className="av-review-card" key={`${review.initials || review.name}-${index}`}>
                <div aria-label={`${stars} out of 5 stars`}>
                  {'★'.repeat(stars)}{'☆'.repeat(5 - stars)}
                </div>
                <p>“{review.text}”</p>
                <strong>{review.name}</strong>
              </article>
            );
          })}
        </div>
      ) : (
        <p className="av-empty-note">Owner reviews are coming soon.</p>
      )}
    </section>
  );
}

export function DetailOverview() {
  const { car } = useCarContext();
  return (
    <>
      <section className="av-detail-copy">
        <p className="eyebrow">THE EXPERIENCE</p>
        <h2>Made to move you.</h2>
        <p>{car.description} Discover the details that make the {car.name} a singular expression of {car.brand} design and engineering.</p>
      </section>
      <ReviewsSection reviews={car.reviews} />
    </>
  );
}

export function DetailSpecs() {
  const { car, variant } = useCarContext();
  const activeVariant = variant || car.variants?.[0] || {};
  const specs = [
    ['Variant', activeVariant.label || 'Standard'],
    ['Model year', car.year ? String(car.year) : '—'],
    ['Starting price', formatPriceCr(activeVariant.priceCr)],
    ['Engine', car.specs?.engine || '—'],
    ['Transmission', car.specs?.transmission || '—'],
    ['Fuel type', activeVariant.fuelType || car.specs?.fuelType || '—'],
    ['Power', activeVariant.power ? `${activeVariant.power} bhp` : '—'],
    ['Torque', activeVariant.torque ? `${activeVariant.torque} Nm` : '—'],
    ['0–100 km/h', activeVariant.accel || '—'],
    ['Top speed', activeVariant.topSpeed ? `${activeVariant.topSpeed} km/h` : '—'],
    ['Seating', car.specs?.seating || '—']
  ];

  return (
    <section className="av-detail-copy">
      <p className="eyebrow">ENGINEERED WITH INTENT</p>
      <h2>{car.name} specifications</h2>
      <dl className="av-spec-grid">
        {specs.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export function DetailFeatures() {
  const { car, variant } = useCarContext();
  const allFeatures = [...new Set([...(car.features || []), ...(variant?.extraFeatures || [])])];

  return (
    <>
      <section className="av-detail-copy">
        <p className="eyebrow">THOUGHTFUL BY DESIGN</p>
        <h2>Features &amp; equipment</h2>
        {allFeatures.length > 0 ? (
          <ul className="av-feature-list">
            {allFeatures.map((feature) => (
              <li key={feature}><span aria-hidden="true">✓</span>{feature}</li>
            ))}
          </ul>
        ) : (
          <p>Standard luxury and safety equipment included.</p>
        )}
      </section>
      <ReviewsSection reviews={car.reviews} />
    </>
  );
}

export function DetailEmi() {
  const { car, variant } = useCarContext();
  const basePriceCr = variant?.priceCr || car.variants?.[0]?.priceCr || 1;
  const defaultLoan = String(Math.round(basePriceCr * 10000000 * 0.8));

  const [amount, setAmount] = useState(defaultLoan);
  const [rate, setRate] = useState('9');
  const [years, setYears] = useState('5');

  useEffect(() => {
    setAmount(defaultLoan);
  }, [car.id, defaultLoan]);

  const monthlyPayment = useMemo(() => {
    const principal = Number(amount);
    const annualRate = Number(rate);
    const months = Number(years) * 12;

    if (!Number.isFinite(principal) || principal <= 0 || !Number.isFinite(months) || months <= 0) {
      return 0;
    }
    if (!Number.isFinite(annualRate) || annualRate < 0) {
      return 0;
    }
    if (annualRate === 0) {
      return principal / months;
    }

    const monthlyRate = annualRate / 1200;
    const factor = (1 + monthlyRate) ** months;
    const emi = (principal * monthlyRate * factor) / (factor - 1);
    return Number.isFinite(emi) ? emi : 0;
  }, [amount, rate, years]);

  return (
    <section className="av-emi-layout">
      <div>
        <p className="eyebrow">PLAN YOUR DRIVE</p>
        <h2>EMI calculator</h2>
        <p>Estimate a monthly payment for the {car.name}. This is an illustration, not a financing offer.</p>
        <label className="av-field">
          <span>Loan amount (₹)</span>
          <input type="number" min="1" value={amount} onChange={(event) => setAmount(event.target.value)} />
        </label>
        <label className="av-field">
          <span>Annual interest rate (%)</span>
          <input type="number" min="0" max="40" step="0.1" value={rate} onChange={(event) => setRate(event.target.value)} />
        </label>
        <label className="av-field">
          <span>Loan term</span>
          <select value={years} onChange={(event) => setYears(event.target.value)}>
            <option value="3">3 years</option>
            <option value="5">5 years</option>
            <option value="7">7 years</option>
          </select>
        </label>
      </div>
      <aside className="av-emi-result">
        <span>Estimated monthly payment</span>
        <strong>₹{Math.round(monthlyPayment).toLocaleString('en-IN')}</strong>
        <small>Based on {years} years at {Number(rate) >= 0 ? rate : 0}% p.a.</small>
      </aside>
    </section>
  );
}
