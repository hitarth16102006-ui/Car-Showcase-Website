import cars from '../src/data/cars.json';
import {
  createId,
  formatPriceCr,
  getCarThumbnail,
  getTomorrowDate,
  isManualTransmission,
  isValidImageUrl
} from '../src/utils/carHelpers';

describe('carHelpers', () => {
  test('getCarThumbnail falls back from front to side to back', () => {
    expect(getCarThumbnail({ images: { front: '/a.png', side: '/b.png' } })).toBe('/a.png');
    expect(getCarThumbnail({ images: { front: null, side: '/b.png', back: '/c.png' } })).toBe('/b.png');
    expect(getCarThumbnail({ images: { front: null, side: null, back: '/c.png' } })).toBe('/c.png');
    expect(getCarThumbnail({})).toBeNull();
  });

  test('formatPriceCr formats valid crore prices and handles missing values', () => {
    expect(formatPriceCr(1.2)).toBe('₹1.20 Cr');
    expect(formatPriceCr(4.5)).toBe('₹4.50 Cr');
    expect(formatPriceCr(undefined)).toBe('Price on request');
    expect(formatPriceCr(0)).toBe('Price on request');
  });

  test('isManualTransmission categorizes manual vs automatic/EV transmissions', () => {
    expect(isManualTransmission('6-Speed Manual')).toBe(true);
    expect(isManualTransmission('8-Speed Auto')).toBe(false);
    expect(isManualTransmission('Single-Speed Direct Drive')).toBe(false);
    expect(isManualTransmission('9-Speed AMG Speedshift')).toBe(false);
  });

  test('getTomorrowDate returns a local YYYY-MM-DD date string', () => {
    expect(getTomorrowDate()).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  test('createId returns a non-empty unique string', () => {
    const a = createId();
    const b = createId();
    expect(typeof a).toBe('string');
    expect(a.length).toBeGreaterThan(0);
    expect(a).not.toBe(b);
  });

  test('isValidImageUrl validates optional, local, and http(s) URLs', () => {
    expect(isValidImageUrl('')).toBe(true);
    expect(isValidImageUrl('/Images/bmw-m4.png')).toBe(true);
    expect(isValidImageUrl('https://example.com/car.png')).toBe(true);
    expect(isValidImageUrl('javascript:alert(1)')).toBe(false);
    expect(isValidImageUrl('not-a-url')).toBe(false);
  });
});

describe('cars.json dataset integrity', () => {
  test('contains 33 unique vehicles with years and valid prices', () => {
    expect(cars).toHaveLength(33);
    const ids = new Set(cars.map((car) => car.id));
    expect(ids.size).toBe(33);

    cars.forEach((car) => {
      expect(typeof car.year).toBe('number');
      expect(car.year).toBeGreaterThanOrEqual(2020);
      expect(Array.isArray(car.variants)).toBe(true);
      expect(car.variants.length).toBeGreaterThan(0);
      expect(car.variants[0].priceCr).toBeGreaterThan(0);
    });
  });
});
