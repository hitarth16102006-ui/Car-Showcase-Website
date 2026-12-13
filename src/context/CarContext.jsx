import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import useLocalStorage from '../hooks/useLocalStorage';
import { carService } from '../services/carService';
import { createId } from '../utils/carHelpers';

const CarContext = createContext(null);

export function CarProvider({ children }) {
  const [cars, setCars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [garage, setGarage] = useLocalStorage('autoverse:garage', []);
  const [comparison, setComparison] = useLocalStorage('autoverse:comparison', []);
  const [bookings, setBookings] = useLocalStorage('autoverse:bookings', []);
  const [inquiries, setInquiries] = useLocalStorage('autoverse:inquiries', []);
  const [user, setUser] = useLocalStorage('autoverse:user', null);
  const [toasts, setToasts] = useState([]);
  const toastTimers = useRef(new Map());
  const abortRef = useRef(null);
  const garageRef = useRef(garage);
  const comparisonRef = useRef(comparison);

  useEffect(() => {
    garageRef.current = garage;
  }, [garage]);

  useEffect(() => {
    comparisonRef.current = comparison;
  }, [comparison]);

  const loadCars = useCallback(async () => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setLoading(true);
    setError('');
    let lastError;

    for (let attempt = 0; attempt < 3; attempt += 1) {
      try {
        const inventory = await carService.getCars({ signal: controller.signal });
        if (controller.signal.aborted) return;
        setCars(inventory);
        setLoading(false);
        return;
      } catch (requestError) {
        if (requestError.name === 'AbortError' || controller.signal.aborted) return;
        lastError = requestError;
        if (attempt < 2) {
          try {
            await new Promise((resolve, reject) => {
              const timer = window.setTimeout(resolve, 350 * (attempt + 1));
              controller.signal.addEventListener('abort', () => {
                window.clearTimeout(timer);
                reject(requestError);
              }, { once: true });
            });
          } catch {
            return;
          }
        }
      }
    }

    if (!controller.signal.aborted) {
      setError(lastError?.message || 'Unable to load the vehicle collection.');
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCars();
    return () => {
      abortRef.current?.abort();
      toastTimers.current.forEach((timer) => window.clearTimeout(timer));
      toastTimers.current.clear();
    };
  }, [loadCars]);

  const notify = useCallback((message, type = 'success') => {
    const id = createId();
    setToasts((items) => [...items, { id, message, type }]);
    const timer = window.setTimeout(() => {
      setToasts((items) => items.filter((toast) => toast.id !== id));
      toastTimers.current.delete(id);
    }, 4200);
    toastTimers.current.set(id, timer);
  }, []);

  const dismissToast = useCallback((id) => {
    const timer = toastTimers.current.get(id);
    if (timer) window.clearTimeout(timer);
    toastTimers.current.delete(id);
    setToasts((items) => items.filter((toast) => toast.id !== id));
  }, []);

  const toggleGarage = useCallback((id) => {
    const saved = garageRef.current.includes(id);
    setGarage((items) => (
      items.includes(id) ? items.filter((item) => item !== id) : [...items, id]
    ));
    notify(saved ? 'Removed from your garage.' : 'Added to your garage.');
  }, [notify, setGarage]);

  const toggleComparison = useCallback((id) => {
    const current = comparisonRef.current;
    const selected = current.includes(id);
    if (!selected && current.length >= 3) {
      notify('Compare up to three cars at a time.', 'error');
      return;
    }
    setComparison((items) => {
      if (items.includes(id)) return items.filter((item) => item !== id);
      if (items.length >= 3) return items;
      return [...items, id];
    });
    notify(selected ? 'Removed from comparison.' : 'Added to comparison.');
  }, [notify, setComparison]);

  const removeFromGarage = useCallback((id) => {
    setGarage((items) => items.filter((item) => item !== id));
    notify('Vehicle removed from your garage.');
  }, [notify, setGarage]);

  const removeFromComparison = useCallback((id) => {
    setComparison((items) => items.filter((item) => item !== id));
    notify('Vehicle removed from comparison.');
  }, [notify, setComparison]);

  const addBooking = useCallback((booking) => {
    setBookings((items) => [
      { ...booking, id: createId(), status: 'Requested', createdAt: new Date().toISOString() },
      ...items
    ]);
    notify('Your test drive request has been saved.');
  }, [notify, setBookings]);

  const addInquiry = useCallback((inquiry) => {
    setInquiries((items) => [
      { ...inquiry, id: createId(), status: 'New', createdAt: new Date().toISOString() },
      ...items
    ]);
    notify('Your enquiry has been sent.');
  }, [notify, setInquiries]);

  const updateRecordStatus = useCallback((kind, id, status) => {
    const update = (records) => records.map((record) => (record.id === id ? { ...record, status } : record));
    if (kind === 'booking') setBookings(update);
    if (kind === 'inquiry') setInquiries(update);
    notify('Status updated.');
  }, [notify, setBookings, setInquiries]);

  const removeRecord = useCallback((kind, id) => {
    if (kind === 'booking') setBookings((records) => records.filter((record) => record.id !== id));
    if (kind === 'inquiry') setInquiries((records) => records.filter((record) => record.id !== id));
    notify('Request removed.');
  }, [notify, setBookings, setInquiries]);

  const login = useCallback((details) => {
    setUser({ name: details.name || details.email.split('@')[0], email: details.email });
    notify('You are now signed in.');
  }, [notify, setUser]);

  const logout = useCallback(() => {
    setUser(null);
    notify('You have been signed out.');
  }, [notify, setUser]);

  const addCar = useCallback(async (car) => {
    if (cars.some((item) => item.id === car.id)) {
      throw new Error('A vehicle with this name already exists in the collection.');
    }
    const created = await carService.createCar(car);
    setCars((items) => [...items, created]);
    notify(`${created.name} has been added to the collection.`);
  }, [cars, notify]);

  const deleteCar = useCallback(async (id) => {
    const car = cars.find((item) => item.id === id);
    if (!car) return;
    await carService.deleteCar(id, car.isCustom);
    setCars((items) => items.filter((item) => item.id !== id));
    setGarage((items) => items.filter((item) => item !== id));
    setComparison((items) => items.filter((item) => item !== id));
    notify(`${car.name} has been removed from the collection.`);
  }, [cars, notify, setComparison, setGarage]);

  const value = useMemo(() => ({
    cars, loading, error, reloadCars: loadCars,
    garage, comparison, bookings, inquiries, user, toasts,
    notify, dismissToast, toggleGarage, toggleComparison,
    removeFromGarage, removeFromComparison, addBooking, addInquiry,
    updateRecordStatus, removeRecord, login, logout, addCar, deleteCar
  }), [
    cars, loading, error, loadCars, garage, comparison, bookings, inquiries,
    user, toasts, notify, dismissToast, toggleGarage, toggleComparison,
    removeFromGarage, removeFromComparison, addBooking, addInquiry,
    updateRecordStatus, removeRecord, login, logout, addCar, deleteCar
  ]);

  return <CarContext.Provider value={value}>{children}</CarContext.Provider>;
}

export function useCars() {
  const context = useContext(CarContext);
  if (!context) throw new Error('useCars must be used within a CarProvider.');
  return context;
}
