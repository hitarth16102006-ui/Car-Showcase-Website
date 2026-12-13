import { memo } from 'react';
import { Link } from 'react-router-dom';
import CarImage from './CarImage';
import { formatPriceCr, getCarThumbnail } from '../utils/carHelpers';

function CarCard({ car, saved, compared, onToggleGarage, onToggleCompare, onQuickView, headingLevel = 'h2' }) {
  const variant = car.variants?.[0];
  const image = getCarThumbnail(car);
  const price = formatPriceCr(variant?.priceCr);
  const Heading = headingLevel;

  return (
    <article className="car-card av-car-card">
      <div className="car-img">
        <CarImage src={image} alt={car.name} brand={car.brand} />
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
        <Heading>{car.name}</Heading>
        <p className="brand">{car.description || `${car.brand} performance and design.`}</p>
        <p className="price">{price}</p>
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
          {onQuickView && (
            <button type="button" className="av-quick-button" onClick={() => onQuickView(car)}>
              Quick view
            </button>
          )}
        </div>
      </div>
    </article>
  );
}

export default memo(CarCard);
