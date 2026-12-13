import { useEffect, useState } from 'react';

function isValidStoredValue(parsed, initialValue) {
  if (Array.isArray(initialValue)) return Array.isArray(parsed);
  if (typeof initialValue === 'string') return typeof parsed === 'string';
  if (typeof initialValue === 'number') return typeof parsed === 'number' && Number.isFinite(parsed);
  if (typeof initialValue === 'boolean') return typeof parsed === 'boolean';
  return true;
}

export default function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => {
    try {
      const storedValue = window.localStorage.getItem(key);
      if (storedValue === null) return initialValue;
      const parsed = JSON.parse(storedValue);
      return isValidStoredValue(parsed, initialValue) ? parsed : initialValue;
    } catch (error) {
      console.error(`Unable to read ${key} from localStorage.`, error);
      return initialValue;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.error(`Unable to save ${key} to localStorage.`, error);
    }
  }, [key, value]);

  return [value, setValue];
}
