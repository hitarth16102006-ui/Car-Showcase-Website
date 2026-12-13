import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useCars } from '../context/CarContext';
import { getTomorrowDate } from '../utils/carHelpers';

const emptyForm = {
  name: '', email: '', phone: '', carId: '', type: 'General Enquiry',
  message: '', preferredDate: '', agreeTerms: false
};
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const phonePattern = /^\+?[\d\s()-]{10,16}$/;
const enquiryTypes = ['General Enquiry', 'Book a Test Drive', 'Request a Price', 'Vehicle Enquiry', 'Purchase Assistance'];

export default function ContactPage() {
  const { cars, addBooking, addInquiry } = useCars();
  const [searchParams] = useSearchParams();
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const carOptions = useMemo(() => cars.map((car) => ({ id: car.id, name: car.name })), [cars]);
  const isBooking = form.type === 'Book a Test Drive';
  const minDate = getTomorrowDate();

  useEffect(() => {
    const requestedCar = searchParams.get('car') || '';
    const requestedType = searchParams.get('type') === 'test-drive' ? 'Book a Test Drive' : 'General Enquiry';
    setForm((current) => ({ ...current, carId: requestedCar, type: requestedType }));
  }, [searchParams]);

  const change = (event) => {
    const { name, value, type, checked } = event.target;
    setForm((current) => ({ ...current, [name]: type === 'checkbox' ? checked : value }));
    setErrors((current) => ({ ...current, [name]: '' }));
  };

  const submit = (event) => {
    event.preventDefault();
    const nextErrors = {};
    if (form.name.trim().length < 2) nextErrors.name = 'Enter your name (at least 2 characters).';
    if (!emailPattern.test(form.email.trim())) nextErrors.email = 'Enter a valid email address.';
    const phoneDigits = form.phone.replace(/\D/g, '');
    if (!phonePattern.test(form.phone.trim()) || phoneDigits.length < 10 || phoneDigits.length > 13) {
      nextErrors.phone = 'Enter a valid phone number.';
    }
    if (!form.message.trim()) nextErrors.message = 'Please let us know how we can help.';
    if (!form.agreeTerms) nextErrors.agreeTerms = 'Please accept the terms to submit your request.';
    if (isBooking && !cars.some((car) => car.id === form.carId)) nextErrors.carId = 'Choose a car for your test drive.';
    if (isBooking && (!form.preferredDate || form.preferredDate < minDate)) {
      nextErrors.preferredDate = 'Choose a future test-drive date.';
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    const selectedCar = cars.find((car) => car.id === form.carId);
    const request = {
      ...form,
      name: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      message: form.message.trim(),
      carName: selectedCar?.name || 'Not specified'
    };
    if (isBooking) addBooking(request);
    else addInquiry(request);
    setForm(emptyForm);
  };

  return (
    <main id="mainContent" className="av-page av-contact-page">
      <section className="av-page-hero av-contact-hero">
        <p className="eyebrow">PERSONAL CONCIERGE</p>
        <h1>Let&apos;s make it <span>personal.</span></h1>
        <p>From a first question to your first drive, our team is here to make it effortless.</p>
        <a href="#enquiryForm" className="btn">Talk to our team <span className="arrow" aria-hidden="true">↓</span></a>
      </section>
      <section className="av-contact-layout" id="enquiryForm">
        <form className="av-form av-contact-form" onSubmit={submit} noValidate>
          <div>
            <p className="eyebrow">SEND A NOTE</p>
            <h2>How can we help?</h2>
            <p className="av-form-intro">A few details are all we need to get the right person in touch.</p>
          </div>
          <label className="av-field">
            <span>What can we help you with?</span>
            <select name="type" value={form.type} onChange={change}>
              {enquiryTypes.map((type) => <option key={type}>{type}</option>)}
            </select>
          </label>
          <label className="av-field">
            <span>Your name</span>
            <input name="name" autoComplete="name" value={form.name} onChange={change} aria-invalid={Boolean(errors.name)} />
            {errors.name && <small className="av-field-error">{errors.name}</small>}
          </label>
          <div className="av-form-grid">
            <label className="av-field">
              <span>Email address</span>
              <input type="email" name="email" autoComplete="email" value={form.email} onChange={change} aria-invalid={Boolean(errors.email)} />
              {errors.email && <small className="av-field-error">{errors.email}</small>}
            </label>
            <label className="av-field">
              <span>Phone number</span>
              <input type="tel" name="phone" autoComplete="tel" value={form.phone} onChange={change} aria-invalid={Boolean(errors.phone)} />
              {errors.phone && <small className="av-field-error">{errors.phone}</small>}
            </label>
          </div>
          <label className="av-field">
            <span>Vehicle of interest {isBooking && <b aria-label="required">*</b>}</span>
            <select name="carId" value={form.carId} onChange={change} aria-invalid={Boolean(errors.carId)}>
              <option value="">{isBooking ? 'Choose a vehicle' : 'Choose a vehicle (optional)'}</option>
              {carOptions.map((car) => <option key={car.id} value={car.id}>{car.name}</option>)}
            </select>
            {errors.carId && <small className="av-field-error">{errors.carId}</small>}
          </label>
          {isBooking && (
            <label className="av-field">
              <span>Preferred test-drive date</span>
              <input type="date" name="preferredDate" min={minDate} value={form.preferredDate} onChange={change} aria-invalid={Boolean(errors.preferredDate)} />
              {errors.preferredDate && <small className="av-field-error">{errors.preferredDate}</small>}
            </label>
          )}
          <label className="av-field">
            <span>Your message</span>
            <textarea name="message" rows="5" value={form.message} onChange={change} aria-invalid={Boolean(errors.message)} placeholder="Tell us what you have in mind..." />
            {errors.message && <small className="av-field-error">{errors.message}</small>}
          </label>
          <label className="av-consent">
            <input type="checkbox" name="agreeTerms" checked={form.agreeTerms} onChange={change} aria-invalid={Boolean(errors.agreeTerms)} />
            <span>
              I agree to the <Link to="/terms">Terms &amp; Conditions</Link> and <Link to="/privacy">Privacy Policy</Link>.
              {errors.agreeTerms && <small className="av-field-error">{errors.agreeTerms}</small>}
            </span>
          </label>
          <button type="submit" className="btn">
            {isBooking ? 'Request a test drive' : 'Send your enquiry'} <span className="arrow" aria-hidden="true">→</span>
          </button>
        </form>
        <aside className="av-contact-aside">
          <p className="eyebrow">AUTOVERSE CONCIERGE</p>
          <h2>Good conversations start with a hello.</h2>
          <p>Our specialists are ready to help you discover a car, arrange a private viewing or answer any questions.</p>
          <a href="mailto:hello@autoverse.com">hello@autoverse.com</a>
          <p>New Delhi, India<br />Monday–Saturday, 9 AM–7 PM</p>
          <div className="av-concierge-card">
            <strong>Prefer to talk?</strong>
            <p>Send a note and our concierge team will get back to you within one business day.</p>
            <Link className="btn learn-btn" to="/cars">Explore the collection</Link>
          </div>
        </aside>
      </section>
      <section className="av-faq av-section">
        <div className="section-heading"><p className="eyebrow">A FEW ANSWERS</p><h2 className="section-title">Frequently asked.</h2></div>
        {[
          ['Can I arrange a test drive online?', 'Absolutely. Choose Book a Test Drive in the form above, select your vehicle and a preferred date, and our team will confirm your visit.'],
          ['How soon will someone get back to me?', 'Our concierge team typically responds within one business day.'],
          ['Can I compare cars before booking?', 'Yes. Add up to three cars to Compare from any vehicle card and review their specifications side by side.'],
          ['Is my information stored securely?', 'This demonstration stores submissions in your browser only. Read our Privacy Policy for more details.']
        ].map(([question, answer]) => <details className="av-faq-item" key={question}><summary>{question}</summary><p>{answer}</p></details>)}
      </section>
    </main>
  );
}
