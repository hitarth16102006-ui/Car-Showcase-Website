/**
 * Shared vehicle and form helper functions for AUTOVERSE.
 */

export function getCarThumbnail(car) {
  return car?.images?.front || car?.images?.side || car?.images?.back || null;
}

export function formatPriceCr(priceCr) {
  if (typeof priceCr === 'number' && Number.isFinite(priceCr) && priceCr > 0) {
    return `₹${priceCr.toFixed(2)} Cr`;
  }
  return 'Price on request';
}

export function isManualTransmission(transmission) {
  return /manual/i.test(transmission || '');
}

export function createId() {
  if (globalThis.crypto && typeof globalThis.crypto.randomUUID === 'function') {
    return globalThis.crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function getTomorrowDate() {
  const date = new Date();
  date.setDate(date.getDate() + 1);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function isValidImageUrl(value) {
  const trimmed = (value || '').trim();
  if (!trimmed) return true;
  if (trimmed.startsWith('/Images/')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}
