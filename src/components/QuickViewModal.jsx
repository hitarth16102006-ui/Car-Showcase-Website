import { useState } from 'react';
import { Link } from 'react-router-dom';
import CarImage from './CarImage';
import Modal from './Modal';
import TestDriveModal from './TestDriveModal';
import { formatPriceCr, getCarThumbnail } from '../utils/carHelpers';

export default function QuickViewModal({ car, cars, onClose }) {
  const [bookingOpen, setBookingOpen] = useState(false);

  if (bookingOpen) {
    return (
      <TestDriveModal
        car={car}
        cars={cars}
        onClose={() => setBookingOpen(false)}
      />
    );
  }

  const price = formatPriceCr(car.variants?.[0]?.priceCr);

  return (
    <Modal title={car.name} onClose={onClose}>
      <div className="av-quick-view">
        <CarImage
          src={getCarThumbnail(car)}
          alt={car.name}
          brand={car.brand}
        />
        <p>{car.description}</p>
        <p className="price">{price === 'Price on request' ? price : `Starting at ${price}`}</p>
        <div className="av-quick-view-actions">
          <Link className="btn" to={`/cars/${car.id}`} onClick={onClose}>
            Full details
          </Link>
          <button type="button" className="btn learn-btn" onClick={() => setBookingOpen(true)}>
            Book a test drive
          </button>
        </div>
      </div>
    </Modal>
  );
}
