import carsUrl from '../data/cars.json?url';
import { API_BASE_URL } from '../config/env';

const pause = (duration = 450, signal) => new Promise((resolve, reject) => {
  if (signal?.aborted) {
    const abortError = new Error('Request aborted');
    abortError.name = 'AbortError';
    reject(abortError);
    return;
  }

  const timer = window.setTimeout(() => {
    if (signal) signal.removeEventListener('abort', onAbort);
    resolve();
  }, duration);

  function onAbort() {
    window.clearTimeout(timer);
    const abortError = new Error('Request aborted');
    abortError.name = 'AbortError';
    reject(abortError);
  }

  if (signal) {
    signal.addEventListener('abort', onAbort, { once: true });
  }
});

const readStored = (key, fallback) => {
  try {
    const value = window.localStorage.getItem(key);
    if (value === null) return fallback;
    const parsed = JSON.parse(value);
    if (Array.isArray(fallback) && !Array.isArray(parsed)) return fallback;
    return parsed;
  } catch (error) {
    console.error(`Unable to read ${key} from localStorage.`, error);
    return fallback;
  }
};

const writeStored = (key, value) => {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error(`Unable to save ${key} to localStorage.`, error);
    throw new Error('Your browser could not save this change. Check available storage and try again.');
  }
};

async function requestCars(signal) {
  await pause(450, signal);
  const endpoint = API_BASE_URL === 'mock' ? carsUrl : `${API_BASE_URL.replace(/\/$/, '')}/cars`;
  const response = await fetch(endpoint, { signal });
  if (!response.ok) {
    throw new Error(`The vehicle service returned ${response.status}.`);
  }
  return response.json();
}

async function getCars({ signal } = {}) {
  const catalogue = await requestCars(signal);
  const removedIds = readStored('autoverse:removed-cars', []);
  const customCars = readStored('autoverse:custom-cars', []);
  return [...catalogue.filter((car) => !removedIds.includes(car.id)), ...customCars];
}

async function createCar(car) {
  await pause(250);
  const customCars = readStored('autoverse:custom-cars', []);
  if (customCars.some((item) => item.id === car.id)) {
    throw new Error('A vehicle with this ID already exists.');
  }
  writeStored('autoverse:custom-cars', [...customCars, car]);
  return car;
}

async function deleteCar(id, isCustom) {
  await pause(200);
  if (isCustom) {
    const customCars = readStored('autoverse:custom-cars', []);
    writeStored('autoverse:custom-cars', customCars.filter((car) => car.id !== id));
  } else {
    const removedIds = readStored('autoverse:removed-cars', []);
    writeStored('autoverse:removed-cars', [...new Set([...removedIds, id])]);
  }
}

export const carService = { getCars, createCar, deleteCar };
