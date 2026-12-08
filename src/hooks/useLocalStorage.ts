import { useEffect, useRef, useState } from 'react';
import { safeReadStorage, safeWriteStorage } from '../utils/storage';

export function useLocalStorage<T>(key: string, initialValue: T) {
  const [storedValue, setStoredValue] = useState<T>(() => safeReadStorage<T>(key, initialValue));
  const serializedRef = useRef<string>('');

  useEffect(() => {
    const nextSerialized = JSON.stringify(storedValue);
    if (nextSerialized !== serializedRef.current) {
      serializedRef.current = nextSerialized;
      safeWriteStorage<T>(key, storedValue);
    }
  }, [key, storedValue]);

  return [storedValue, setStoredValue] as const;
}
