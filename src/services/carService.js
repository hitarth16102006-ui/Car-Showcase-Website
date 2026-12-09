import carsUrl from '../data/cars.json?url';

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || 'mock';
const pause = (duration = 450) => new Promise((resolve) => window.setTimeout(resolve, duration));

const readStored = (key, fallback) => {
  try {
    const value = window.localStorage.getItem(key);
    return value === null ? fallback : JSON.parse(value);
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
  await pause();
  const endpoint = apiBaseUrl === 'mock' ? carsUrl : `${apiBaseUrl.replace(/\/$/, '')}/cars`;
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
