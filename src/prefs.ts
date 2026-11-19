import { createSignal, type Accessor } from "solid-js";

// Per-viewer conveniences only (dock side, auto-cycle interval, ...).
// Storage can be missing or throw (private windows, blocked site data), so
// every access is guarded and the app works without it.

const PREFIX = "fun-animations:";

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    return raw === null ? fallback : (JSON.parse(raw) as T);
  } catch {
    return fallback;
  }
}

function write<T>(key: string, value: T) {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch {
    /* ignore */
  }
}

/** A signal whose value is remembered across reloads. Write from handlers only. */
export function createStoredSignal<T extends string | number | boolean>(key: string, fallback: T): [Accessor<T>, (value: T) => void] {
  const [value, setValue] = createSignal<T>(read(key, fallback) as Exclude<T, Function>);
  return [
    value,
    (next: T) => {
      setValue(next as Exclude<T, Function>);
      write(key, next);
    },
  ];
}
