import { useState } from 'react';
import { useCars } from '../context/CarContext';
import Modal from './Modal';
import { getTomorrowDate } from '../utils/carHelpers';

const initialForm = { name: '', email: '', phone: '', carId: '', date: '' };
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const phonePattern = /^\+?[\d\s()-]{10,16}$/;

export default function TestDriveModal({ car, cars, onClose }) {
  const { addBooking } = useCars();
  const [form, setForm] = useState({ ...initialForm, carId: car?.id || '' });
  const [errors, setErrors] = useState({});
  const minDate = getTomorrowDate();

  const submit = (event) => {
    event.preventDefault();
    const nextErrors = {};
    if (form.name.trim().length < 2) nextErrors.name = 'Enter your name (at least 2 characters).';
    if (!emailPattern.test(form.email.trim())) nextErrors.email = 'Enter a valid email address.';
    const phoneDigits = form.phone.replace(/\D/g, '');
    if (!phonePattern.test(form.phone.trim()) || phoneDigits.length < 10 || phoneDigits.length > 13) {
      nextErrors.phone = 'Enter a valid phone number.';
    }
    if (!cars.some((item) => item.id === form.carId)) nextErrors.carId = 'Choose a vehicle.';
    if (!form.date || form.date < minDate) nextErrors.date = 'Choose a future date.';

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    const selectedCar = cars.find((item) => item.id === form.carId);
    addBooking({
      name: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      carId: form.carId,
      carName: selectedCar?.name || 'Vehicle',
      type: 'Book a Test Drive',
      preferredDate: form.date
    });
    onClose();
  };

  const update = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: '' }));
  };

  return (
    <Modal title="Arrange a private test drive" onClose={onClose}>
      <form className="av-form" onSubmit={submit} noValidate>
        <p className="av-form-intro">Tell us when works for you. Our concierge team will confirm your preferred slot.</p>
        <Field label="Full name" name="name" value={form.name} onChange={update} error={errors.name} autoComplete="name" />
        <Field label="Email address" name="email" type="email" value={form.email} onChange={update} error={errors.email} autoComplete="email" />
        <Field label="Phone number" name="phone" type="tel" value={form.phone} onChange={update} error={errors.phone} autoComplete="tel" />
        <label className="av-field">
          <span>Preferred vehicle</span>
          <select name="carId" value={form.carId} onChange={update} aria-invalid={Boolean(errors.carId)}>
            <option value="">Choose a car</option>
            {cars.map((item) => <option value={item.id} key={item.id}>{item.name}</option>)}
          </select>
          {errors.carId && <small className="av-field-error">{errors.carId}</small>}
        </label>
        <Field label="Preferred date" name="date" type="date" min={minDate} value={form.date} onChange={update} error={errors.date} />
        <button className="btn" type="submit">Request a test drive <span className="arrow" aria-hidden="true">→</span></button>
      </form>
    </Modal>
  );
}

function Field({ label, name, value, onChange, error, ...props }) {
  return (
    <label className="av-field">
      <span>{label}</span>
      <input name={name} value={value} onChange={onChange} aria-invalid={Boolean(error)} {...props} />
      {error && <small className="av-field-error">{error}</small>}
    </label>
  );
}
