import { useEffect, useMemo, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useCars } from '../context/CarContext';
import CarImage from '../components/CarImage';
import Modal from '../components/Modal';
import { formatPriceCr, getCarThumbnail, isValidImageUrl } from '../utils/carHelpers';

export function AboutPage() {
  const { cars } = useCars();
  return (
    <main id="mainContent" className="av-page av-about-page">
      <section className="av-page-hero av-about-hero">
        <p className="eyebrow">ABOUT AUTOVERSE</p>
        <h1>Driven by a love<br />of the <span>extraordinary.</span></h1>
        <p>A considered collection of remarkable cars, and a more personal way to discover the one that moves you.</p>
        <Link className="btn" to="/cars">Discover the collection <span className="arrow" aria-hidden="true">→</span></Link>
      </section>
      <section className="av-about-story">
        <div><p className="eyebrow">OUR PHILOSOPHY</p><h2>For the feeling<br />behind the wheel.</h2></div>
        <div>
          <p>We believe a great car is more than a collection of numbers. It is the way it makes a journey feel, the craft in every surface, and the connection between driver and machine.</p>
          <p>AUTOVERSE brings exceptional performance and luxury cars together in one thoughtfully designed experience. Explore each model in detail, compare the specifications that matter to you and save your favourites as you go.</p>
          <Link to="/contact">Speak to our concierge <span aria-hidden="true">→</span></Link>
        </div>
      </section>
      <section className="av-about-values">
        {[
          ['Curated, never crowded', 'Every vehicle is here for a reason: its design, its engineering or the experience it promises.'],
          ['Clarity at every turn', 'Useful specifications and transparent starting prices help you explore with confidence.'],
          ['Personal by nature', 'The right car is a personal choice. Our team is here to make the journey feel that way.']
        ].map(([title, copy], index) => (
          <article key={title}><span>0{index + 1}</span><h2>{title}</h2><p>{copy}</p></article>
        ))}
      </section>
      <section className="av-about-image" style={{ backgroundImage: 'url(/Images/backgroundImage.png)' }}>
        <p className="eyebrow">THE ROAD IS YOURS</p>
        <h2>Find the car that feels like yours.</h2>
        <Link to="/cars" className="btn">Explore {cars.length} cars</Link>
      </section>
    </main>
  );
}

export function ComparePage() {
  const { cars, loading, error, reloadCars, comparison, removeFromComparison, toggleComparison } = useCars();
  const [selectedId, setSelectedId] = useState('');
  const selectedCars = comparison.map((id) => cars.find((car) => car.id === id)).filter(Boolean);
  const availableCars = cars.filter((car) => !comparison.includes(car.id));
  const rows = [
    ['Starting price', (car) => formatPriceCr(car.variants?.[0]?.priceCr)],
    ['Model year', (car) => (car.year ? String(car.year) : '—')],
    ['Engine', (car) => car.specs?.engine || '—'],
    ['Fuel', (car) => car.specs?.fuelType || '—'],
    ['Transmission', (car) => car.specs?.transmission || '—'],
    ['Power', (car) => (car.variants?.[0]?.power ? `${car.variants[0].power} bhp` : '—')],
    ['Torque', (car) => (car.variants?.[0]?.torque ? `${car.variants[0].torque} Nm` : '—')],
    ['0–100 km/h', (car) => car.variants?.[0]?.accel || '—'],
    ['Top speed', (car) => (car.variants?.[0]?.topSpeed ? `${car.variants[0].topSpeed} km/h` : '—')],
    ['Seating', (car) => car.specs?.seating || '—']
  ];

  const addSelected = () => {
    if (selectedId) toggleComparison(selectedId);
    setSelectedId('');
  };

  return (
    <main id="mainContent" className="av-page av-compare-page">
      <section className="av-page-hero">
        <p className="eyebrow">SIDE BY SIDE</p>
        <h1>Choose with <span>confidence.</span></h1>
        <p>Compare up to three cars across the details that matter.</p>
      </section>
      <section className="av-compare-section">
        <div className="av-compare-toolbar">
          <div><p className="eyebrow">{selectedCars.length} OF 3 SELECTED</p><h2>Your comparison</h2></div>
          {!loading && !error && selectedCars.length < 3 && availableCars.length > 0 && (
            <div className="av-add-compare">
              <label className="sr-only" htmlFor="compare-car">Add a car to compare</label>
              <select id="compare-car" value={selectedId} onChange={(event) => setSelectedId(event.target.value)}>
                <option value="">Add a car…</option>
                {availableCars.map((car) => <option key={car.id} value={car.id}>{car.name}</option>)}
              </select>
              <button className="btn" type="button" onClick={addSelected} disabled={!selectedId}>Add car</button>
            </div>
          )}
        </div>
        {loading ? (
          <div className="av-state-card" role="status">Loading vehicles for comparison…</div>
        ) : error ? (
          <div className="av-state-card" role="alert">
            <h2>We couldn&apos;t load the collection.</h2>
            <p>{error}</p>
            <button className="btn" type="button" onClick={reloadCars}>Retry</button>
          </div>
        ) : selectedCars.length ? (
          <div className="av-compare-scroll">
            <table className="av-compare-table">
              <thead>
                <tr>
                  <th scope="col">Specification</th>
                  {selectedCars.map((car) => (
                    <th scope="col" key={car.id}>
                      <div className="av-compare-car-head">
                        <CarImage src={getCarThumbnail(car)} alt={car.name} brand={car.brand} />
                        <span>{car.brand}</span>
                        <strong>{car.name}</strong>
                        <Link to={`/cars/${car.id}`}>View details</Link>
                        <button type="button" onClick={() => removeFromComparison(car.id)} aria-label={`Remove ${car.name} from comparison`}>Remove</button>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map(([label, getValue]) => (
                  <tr key={label}>
                    <th scope="row">{label}</th>
                    {selectedCars.map((car) => <td key={car.id}>{getValue(car)}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="av-state-card">
            <h2>Your comparison starts here.</h2>
            <p>Choose up to three cars to see their specs side by side.</p>
            <Link className="btn" to="/cars">Explore cars</Link>
          </div>
        )}
      </section>
    </main>
  );
}

export function GaragePage() {
  const { cars, loading, error, reloadCars, garage, bookings, inquiries, removeFromGarage, updateRecordStatus, removeRecord, user } = useCars();
  const savedCars = useMemo(() => garage.map((id) => cars.find((car) => car.id === id)).filter(Boolean), [cars, garage]);
  return (
    <main id="mainContent" className="av-page av-garage-page">
      <section className="av-page-hero">
        <p className="eyebrow">YOUR AUTOVERSE</p>
        <h1>{user ? `Welcome back, ${user.name.split(' ')[0]}.` : 'A space for your favourites.'}</h1>
        <p>Your shortlist, test-drive requests and conversations, all in one place.</p>
      </section>
      <section className="av-garage-section">
        <div className="av-subheading">
          <div><p className="eyebrow">YOUR COLLECTION</p><h2>Saved cars <span className="av-count">{savedCars.length}</span></h2></div>
          <Link to="/cars">Discover more <span aria-hidden="true">→</span></Link>
        </div>
        {loading ? (
          <div className="av-state-card" role="status">Loading your saved cars…</div>
        ) : error ? (
          <div className="av-state-card" role="alert">
            <h3>We couldn&apos;t load the vehicle collection.</h3>
            <p>{error}</p>
            <button className="btn" type="button" onClick={reloadCars}>Retry</button>
          </div>
        ) : savedCars.length ? (
          <div className="cars-grid">
            {savedCars.map((car) => (
              <div className="av-garage-card" key={car.id}>
                <CarItem car={car} onRemove={() => removeFromGarage(car.id)} />
              </div>
            ))}
          </div>
        ) : (
          <div className="av-state-card">
            <h3>Your next favourite is out there.</h3>
            <p>Tap the heart on any car to save it to your garage.</p>
            <Link to="/cars" className="btn">Browse cars</Link>
          </div>
        )}
      </section>
      <RecordsSection title="Test-drive requests" kind="booking" records={bookings} onStatus={updateRecordStatus} onRemove={removeRecord} />
      <RecordsSection title="Enquiries" kind="inquiry" records={inquiries} onStatus={updateRecordStatus} onRemove={removeRecord} />
    </main>
  );
}

function CarItem({ car, onRemove }) {
  return (
    <article className="av-saved-car">
      <Link to={`/cars/${car.id}`}>
        <CarImage src={getCarThumbnail(car)} alt={car.name} brand={car.brand} />
      </Link>
      <div>
        <p className="eyebrow">{car.brand}</p>
        <h3><Link to={`/cars/${car.id}`}>{car.name}</Link></h3>
        <button className="av-outline-button" type="button" onClick={onRemove}>Remove from garage</button>
      </div>
    </article>
  );
}

function RecordsSection({ title, kind, records, onStatus, onRemove }) {
  const statuses = kind === 'booking'
    ? ['Requested', 'Confirmed', 'Completed', 'Cancelled']
    : ['New', 'In progress', 'Resolved', 'Closed'];
  const defaultType = kind === 'booking' ? 'Book a Test Drive' : 'General Enquiry';

  return (
    <section className="av-garage-section">
      <div className="av-subheading">
        <div><p className="eyebrow">YOUR ACTIVITY</p><h2>{title} <span className="av-count">{records.length}</span></h2></div>
      </div>
      {records.length ? (
        <div className="av-record-list">
          {records.map((record) => {
            const displayDate = record.preferredDate || record.date;
            return (
              <article className="av-record-card" key={record.id}>
                <div>
                  <strong>{record.carName || record.type || defaultType}</strong>
                  <span>{record.type || defaultType}{displayDate ? ` · ${displayDate}` : ''}</span>
                  <small>{record.email}</small>
                </div>
                <label>
                  <span className="sr-only">Update status for {record.carName || record.type || defaultType}</span>
                  <select value={record.status} onChange={(event) => onStatus(kind, record.id, event.target.value)}>
                    {statuses.map((status) => <option key={status}>{status}</option>)}
                  </select>
                </label>
                <button type="button" className="av-outline-button" onClick={() => onRemove(kind, record.id)}>Remove</button>
              </article>
            );
          })}
        </div>
      ) : (
        <p className="av-empty-note">There are no {kind === 'booking' ? 'test-drive requests' : 'enquiries'} yet.</p>
      )}
    </section>
  );
}

export function LoginPage() {
  const { login, user } = useCars();
  const navigate = useNavigate();
  const location = useLocation();
  const isSignup = location.pathname === '/signup';
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    setForm({ name: '', email: '', password: '' });
    setErrors({});
  }, [isSignup]);

  if (user) return <Navigate to="/garage" replace />;

  const update = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: '' }));
  };

  const submit = (event) => {
    event.preventDefault();
    const nextErrors = {};
    if (isSignup && form.name.trim().length < 2) nextErrors.name = 'Enter your name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) nextErrors.email = 'Enter a valid email address.';
    if (form.password.length < 8) nextErrors.password = 'Use at least 8 characters.';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    login({ name: form.name.trim(), email: form.email.trim() });
    const destination = location.state?.from?.pathname || '/garage';
    navigate(destination, { replace: true });
  };

  return (
    <main id="mainContent" className="av-auth-page">
      <section className="av-auth-card">
        <p className="eyebrow">WELCOME TO AUTOVERSE</p>
        <h1>{isSignup ? 'Create your account.' : 'Good to have you back.'}</h1>
        <p>Sign in to save your collection and manage requests.</p>
        <form className="av-form" onSubmit={submit} noValidate>
          {isSignup && <FormField label="Full name" name="name" autoComplete="name" value={form.name} onChange={update} error={errors.name} />}
          <FormField label="Email address" name="email" type="email" autoComplete="email" value={form.email} onChange={update} error={errors.email} />
          <FormField label="Password" name="password" type="password" autoComplete={isSignup ? 'new-password' : 'current-password'} value={form.password} onChange={update} error={errors.password} />
          <button type="submit" className="btn">{isSignup ? 'Create account' : 'Sign in'} <span className="arrow" aria-hidden="true">→</span></button>
        </form>
        <p className="av-auth-switch">
          {isSignup ? 'Already have an account?' : 'New to AUTOVERSE?'}{' '}
          <Link to={isSignup ? '/login' : '/signup'}>{isSignup ? 'Sign in' : 'Create an account'}</Link>
        </p>
        <small className="av-privacy-note">This demo uses a local browser sign-in. Do not enter a password you use elsewhere.</small>
      </section>
    </main>
  );
}

function FormField({ label, name, value, onChange, error, ...props }) {
  return (
    <label className="av-field">
      <span>{label}</span>
      <input name={name} value={value} onChange={onChange} aria-invalid={Boolean(error)} {...props} />
      {error && <small className="av-field-error">{error}</small>}
    </label>
  );
}

const emptyAdminForm = () => ({
  name: '',
  brand: '',
  year: String(new Date().getFullYear()),
  priceCr: '',
  fuelType: 'Petrol',
  transmission: 'Automatic',
  engine: '',
  power: '',
  image: '',
  description: ''
});

export function AdminPage() {
  const { cars, loading, error, reloadCars, addCar, deleteCar, notify } = useCars();
  const [form, setForm] = useState(emptyAdminForm);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [carToDelete, setCarToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const update = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: '' }));
  };

  const confirmDelete = async () => {
    if (!carToDelete) return;
    setDeleting(true);
    try {
      await deleteCar(carToDelete.id);
      setCarToDelete(null);
    } catch (requestError) {
      notify(requestError.message, 'error');
    } finally {
      setDeleting(false);
    }
  };

  const submit = async (event) => {
    event.preventDefault();
    const nextErrors = {};
    const slugId = form.name.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    const parsedYear = Number(form.year);
    const parsedPrice = Number(form.priceCr);
    const parsedPower = form.power.trim() === '' ? 0 : Number(form.power);

    if (form.name.trim().length < 2) {
      nextErrors.name = 'Enter a vehicle name (at least 2 characters).';
    } else if (!slugId) {
      nextErrors.name = 'Include letters or numbers so a valid vehicle ID can be created.';
    }
    if (form.brand.trim().length < 2) nextErrors.brand = 'Enter a manufacturer.';
    if (!Number.isInteger(parsedYear) || parsedYear < 1900 || parsedYear > 2100) {
      nextErrors.year = 'Enter a valid year between 1900 and 2100.';
    }
    if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      nextErrors.priceCr = 'Enter a price greater than zero.';
    }
    if (!form.engine.trim()) nextErrors.engine = 'Enter engine or motor details.';
    if (!Number.isFinite(parsedPower) || parsedPower < 0) {
      nextErrors.power = 'Enter zero or a positive power value.';
    }
    if (!isValidImageUrl(form.image)) {
      nextErrors.image = 'Enter a valid http(s) URL or /Images/... path.';
    }

    setErrors(nextErrors);
    setSubmitError('');
    if (Object.keys(nextErrors).length) return;

    const car = {
      id: slugId,
      brand: form.brand.trim(),
      name: form.name.trim(),
      year: parsedYear,
      description: form.description.trim() || `Discover the ${form.name.trim()} from ${form.brand.trim()}.`,
      images: { front: form.image.trim() || null, side: null, interior: null, back: null },
      specs: { engine: form.engine.trim(), transmission: form.transmission, seating: '4 Seats', fuelType: form.fuelType },
      features: [],
      colors: [],
      reviews: [],
      isCustom: true,
      variants: [{
        id: 'standard',
        label: 'Standard',
        fuelType: form.fuelType,
        power: parsedPower,
        torque: 0,
        topSpeed: 0,
        accel: '—',
        priceCr: parsedPrice,
        extraFeatures: []
      }]
    };

    setSaving(true);
    try {
      await addCar(car);
      setForm(emptyAdminForm());
    } catch (requestError) {
      setSubmitError(requestError.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <main id="mainContent" className="av-page av-admin-page">
      <section className="av-page-hero">
        <p className="eyebrow">COLLECTION ADMIN</p>
        <h1>Add something <span>extraordinary.</span></h1>
        <p>Create a vehicle listing. Your changes are saved in this browser.</p>
      </section>
      <section className="av-admin-layout">
        <form className="av-form av-admin-form" onSubmit={submit} noValidate>
          <h2>Vehicle details</h2>
          <div className="av-form-grid">
            <FormField label="Model name" name="name" value={form.name} onChange={update} error={errors.name} />
            <FormField label="Brand" name="brand" value={form.brand} onChange={update} error={errors.brand} />
          </div>
          <div className="av-form-grid">
            <FormField label="Model year" name="year" type="number" min="1900" max="2100" value={form.year} onChange={update} error={errors.year} />
            <FormField label="Price (₹ crore)" name="priceCr" type="number" min="0.01" step="0.01" value={form.priceCr} onChange={update} error={errors.priceCr} />
          </div>
          <div className="av-form-grid">
            <label className="av-field">
              <span>Fuel type</span>
              <select name="fuelType" value={form.fuelType} onChange={update}>
                {['Petrol', 'Diesel', 'Electric', 'Hybrid'].map((fuel) => <option key={fuel}>{fuel}</option>)}
              </select>
            </label>
            <label className="av-field">
              <span>Transmission</span>
              <select name="transmission" value={form.transmission} onChange={update}>
                <option>Automatic</option>
                <option>Manual</option>
              </select>
            </label>
          </div>
          <div className="av-form-grid">
            <FormField label="Engine / motor" name="engine" value={form.engine} onChange={update} error={errors.engine} />
            <FormField label="Power (bhp)" name="power" type="number" min="0" value={form.power} onChange={update} error={errors.power} />
          </div>
          <FormField label="Image URL (optional)" name="image" type="url" value={form.image} onChange={update} error={errors.image} />
          <label className="av-field">
            <span>Description</span>
            <textarea name="description" rows="3" value={form.description} onChange={update} />
          </label>
          {submitError && <p className="av-field-error" role="alert">{submitError}</p>}
          <button className="btn" type="submit" disabled={saving}>{saving ? 'Saving…' : 'Add vehicle to collection'}</button>
        </form>
        <section className="av-admin-inventory">
          <p className="eyebrow">CURRENT COLLECTION</p>
          <h2>Listings · {cars.length}</h2>
          {loading ? (
            <div className="av-state-card" role="status">Loading listings…</div>
          ) : error ? (
            <div className="av-state-card" role="alert">
              <p>{error}</p>
              <button className="btn" type="button" onClick={reloadCars}>Retry</button>
            </div>
          ) : (
            <div className="av-admin-list">
              {cars.map((car) => (
                <article key={car.id}>
                  <div>
                    <strong>{car.name}</strong>
                    <span>{car.brand} · {formatPriceCr(car.variants?.[0]?.priceCr)}</span>
                  </div>
                  <button type="button" className="av-outline-button" onClick={() => setCarToDelete(car)}>Remove</button>
                </article>
              ))}
            </div>
          )}
        </section>
      </section>
      {carToDelete && (
        <Modal title="Remove vehicle" onClose={() => !deleting && setCarToDelete(null)}>
          <div className="av-confirm-dialog">
            <p>Remove <strong>{carToDelete.name}</strong> from the collection?</p>
            <div className="av-modal-actions">
              <button type="button" className="av-outline-button" onClick={() => setCarToDelete(null)} disabled={deleting}>
                Cancel
              </button>
              <button type="button" className="btn" onClick={confirmDelete} disabled={deleting}>
                {deleting ? 'Removing…' : 'Remove vehicle'}
              </button>
            </div>
          </div>
        </Modal>
      )}
    </main>
  );
}

export function LegalPage({ type }) {
  const privacy = type === 'privacy';
  return (
    <main id="mainContent" className="av-page av-legal-page">
      <section className="av-page-hero">
        <p className="eyebrow">AUTOVERSE</p>
        <h1>{privacy ? 'Privacy policy.' : 'Terms & conditions.'}</h1>
        <p>Last updated: December 2026</p>
      </section>
      <article className="av-legal-copy">
        <h2>{privacy ? 'Your privacy matters.' : 'A clear road ahead.'}</h2>
        <p>{privacy
          ? 'This educational showcase stores saved cars, comparison selections, account details and enquiry records in your browser’s local storage. This demo does not send those details to a remote server.'
          : 'AUTOVERSE is a vehicle showcase and enquiry demonstration. Vehicle information, availability and pricing are illustrative and are not an offer to sell.'}
        </p>
        <h2>{privacy ? 'What is stored' : 'Using the showcase'}</h2>
        <p>{privacy
          ? 'You can clear locally saved app data by removing this site’s local storage from your browser settings. Do not enter a password that you use for another service.'
          : 'Test-drive requests and enquiries are stored locally for demonstration purposes. No payment, purchase contract or dealership appointment is created by submitting this form.'}
        </p>
        <h2>Questions?</h2>
        <p>Contact <a href="mailto:hello@autoverse.com">hello@autoverse.com</a> or return to <Link to="/">the AUTOVERSE home page</Link>.</p>
      </article>
    </main>
  );
}

export function NotFoundPage() {
  return (
    <main id="mainContent" className="av-not-found">
      <p className="eyebrow">404 · ROAD NOT FOUND</p>
      <h1>Looks like you took<br /><span>a different turn.</span></h1>
      <p>That page isn&apos;t part of this collection.</p>
      <Link className="btn" to="/">Back to AUTOVERSE <span className="arrow" aria-hidden="true">→</span></Link>
    </main>
  );
}
