import { useSyncExternalStore } from 'react';
import { wake } from './ticker';

/** One switch for everything that moves by itself, remembered between visits.
 *  Answers to the visitor (the jump, stardust, tilt, reveals) are not affected. */
const KEY = 'nb:paused';
const listeners = new Set<() => void>();

const read = () => {
  try {
    return localStorage.getItem(KEY) === '1';
  } catch {
    return false;
  }
};

let paused = read();
document.documentElement.classList.toggle('is-paused', paused);

export const isPaused = () => paused;

export function setPaused(on: boolean) {
  paused = on;
  document.documentElement.classList.toggle('is-paused', on);
  try {
    if (on) localStorage.setItem(KEY, '1');
    else localStorage.removeItem(KEY);
  } catch {
    /* storage unavailable: the choice lasts for this visit */
  }
  listeners.forEach((listener) => listener());
  wake();
}

export function onPause(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export const usePaused = () => useSyncExternalStore(onPause, isPaused);
