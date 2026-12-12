const KEY = 'smart-trip-v1';
export function loadTrip() {
  const saved = localStorage.getItem(KEY);
  return saved ? JSON.parse(saved) : null;
}
export function saveTrip(state) {
  localStorage.setItem(KEY, JSON.stringify(state));
}
