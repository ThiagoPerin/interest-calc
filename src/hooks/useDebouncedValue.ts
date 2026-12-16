'use client';

import { useEffect, useState } from 'react';

/** Valor atrasado em `delay` ms (o resultado recalcula 300ms depois da última edição). */
export function useDebouncedValue<T>(value: T, delay = 300): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id);
  }, [value, delay]);
  return debounced;
}
