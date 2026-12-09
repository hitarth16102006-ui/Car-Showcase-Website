import { useState } from 'react';
import { Link } from 'react-router-dom';
import Modal from './Modal';
import TestDriveModal from './TestDriveModal';

export default function QuickViewModal({ car, cars, onClose }) {
  const [bookingOpen, setBookingOpen] = useState(false);

  return (
    <>
      <Modal title={car.name} onClose={onClose}>
        <div className="av-quick-view">
          {car.images?.front && <img src={car.images.front} alt={car.name} />}
          <p>{car.description}</p>
          <p className="price">Starting at ₹{car.variants?.[0]?.priceCr?.toFixed(2)} Cr</p>
          <div className="av-quick-view-actions">
            <Link className="btn" to={`/cars/${car.id}`} onClick={onClose}>Full details</Link>
            <button type="button" className="btn learn-btn" onClick={() => setBookingOpen(true)}>Book a test drive</button>
          </div>
        </div>
      </Modal>
      {bookingOpen && <TestDriveModal car={car} cars={cars} onClose={() => setBookingOpen(false)} />}
    </>
  );
}
