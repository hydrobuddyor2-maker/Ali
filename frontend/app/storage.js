export function storageGet(key, fallback, storage) {
  try {
    const source = storage === undefined ? globalThis.localStorage : storage;
    const raw = source?.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function storageSet(key, value, storage) {
  try {
    const source = storage === undefined ? globalThis.localStorage : storage;
    if (!source) return false;
    source.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}
