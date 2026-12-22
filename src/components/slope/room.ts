/* Whether the slope is on, and what its board shows. Kept small: it loads with the page, the rest later. */
import { useSyncExternalStore } from 'react';

/** The slope's server. Without one set, production builds leave the whole slope out. */
export const SLOPE_URL: string = import.meta.env.VITE_SLOPE_URL || (import.meta.env.DEV ? `ws://${window.location.hostname}:8787/slope` : '');
export const SLOPE_ON = SLOPE_URL !== '';

export interface Row {
  id: string;
  name: string;
  color: string;
  place: string;
  kind: 'me' | 'here' | 'earlier';
}
export interface Report {
  rows: Row[];
  more: number;
  today: number | null; // null: not connected, so we don't know
}

let report: Report = { rows: [], more: 0, today: null };
let last = '';
const listeners = new Set<() => void>();
export const publish = (next: Report) => {
  const key = JSON.stringify(next);
  if (key === last) return;
  last = key;
  report = next;
  listeners.forEach((l) => l());
};
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
};
export const useReport = () => useSyncExternalStore(subscribe, () => report);
