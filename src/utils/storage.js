const KEY = 'p29_tokens';

export function getTokens() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || {};
  } catch {
    return {};
  }
}
export function setTokens(tokens) {
  localStorage.setItem(KEY, JSON.stringify(tokens || {}));
}
export function clearTokens() {
  localStorage.removeItem(KEY);
}
export function getJSON(key, fallback) {
  try {
    const v = localStorage.getItem(key);
    return v ? JSON.parse(v) : fallback;
  } catch {
    return fallback;
  }
}
export function setJSON(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}
