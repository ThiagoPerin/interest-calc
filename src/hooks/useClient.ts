'use client';

import { useSyncExternalStore } from 'react';

const noop = () => () => {};

let now: Date | null = null;
/**
 * Data atual só no cliente (null no HTML estático), para que datas estimadas como
 * "mar. de 2049" não causem diferença de hidratação.
 */
export function useNow(): Date | null {
  return useSyncExternalStore(
    noop,
    () => (now ??= new Date()),
    () => null,
  );
}

const REDUCED = '(prefers-reduced-motion: reduce)';
function subscribeReduced(cb: () => void) {
  const mq = window.matchMedia(REDUCED);
  mq.addEventListener('change', cb);
  return () => mq.removeEventListener('change', cb);
}
/** prefers-reduced-motion (false no servidor). */
export function useReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribeReduced,
    () => window.matchMedia(REDUCED).matches,
    () => false,
  );
}
