'use client';

import { useMemo, useSyncExternalStore } from 'react';

/**
 * A string list kept in localStorage, read through useSyncExternalStore so the
 * server render and hydration both see an empty list, and every component
 * using the same key stays in sync (including across tabs).
 */
const EVENT = 'fl-storage';

function subscribe(cb: () => void) {
  window.addEventListener(EVENT, cb);
  window.addEventListener('storage', cb);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener('storage', cb);
  };
}

export function readStoredList(key: string): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(key) ?? '[]');
    return Array.isArray(v) ? v.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function writeStoredList(key: string, list: string[]) {
  if (list.length) localStorage.setItem(key, JSON.stringify(list));
  else localStorage.removeItem(key);
  window.dispatchEvent(new Event(EVENT));
}

export function useStoredList(key: string): string[] {
  const raw = useSyncExternalStore(
    subscribe,
    () => localStorage.getItem(key) ?? '',
    () => '',
  );
  return useMemo(() => (raw ? readStoredList(key) : []), [raw, key]);
}

const noop = () => () => {};
/** True after hydration; false on the server and during the hydration render. */
export function useHydrated() {
  return useSyncExternalStore(noop, () => true, () => false);
}
