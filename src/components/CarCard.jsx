import { memo } from 'react';
import { Link } from 'react-router-dom';

function CarCard({ car, saved, compared, onToggleGarage, onToggleCompare, onQuickView }) {
  const variant = car.variants?.[0];
  const image = car.images?.front || car.images?.side || car.images?.back;
  const price = variant?.priceCr;

  return (
    <article className="car-card av-car-card">
      <div className="car-img">
        {image
          ? <img src={image} alt={car.name} loading="lazy" />
          : <div className="av-car-placeholder" role="img" aria-label={`${car.name} image coming soon`}>{car.brand}</div>}
        <span className="brand-tag">{car.brand}</span>
        <button
          className={`wishlist-heart ${saved ? 'active' : ''}`}
          type="button"
          onClick={() => onToggleGarage(car.id)}
          aria-label={saved ? `Remove ${car.name} from garage` : `Save ${car.name} to garage`}
          aria-pressed={saved}
        >
          <span aria-hidden="true">{saved ? '♥' : '♡'}</span>
        </button>
      </div>
      <div className="car-details">
        <p className="av-card-kicker">{car.specs?.fuelType || 'Premium'} · {car.specs?.transmission || 'Automatic'}</p>
        <h2>{car.name}</h2>
        <p className="brand">{car.description || `${car.brand} performance and design.`}</p>
        <p className="price">{price ? `₹${price.toFixed(2)} Cr` : 'Price on request'}</p>
        <div className="av-card-actions">
          <Link className="details-btn" to={`/cars/${car.id}`}>Explore car <span aria-hidden="true">→</span></Link>
          <button
            type="button"
            className={`av-compare-button ${compared ? 'is-selected' : ''}`}
            onClick={() => onToggleCompare(car.id)}
            aria-pressed={compared}
          >
            {compared ? 'Comparing' : 'Compare'}
          </button>
          {onQuickView && <button type="button" className="av-quick-button" onClick={() => onQuickView(car)}>Quick view</button>}
        </div>
      </div>
    </article>
  );
}

export default memo(CarCard);
