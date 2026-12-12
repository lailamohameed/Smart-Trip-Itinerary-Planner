let nextFailure = '';
export function setNextFailure(value) {
  nextFailure = value;
}
export async function syncTrip(base, change) {
  const failure = nextFailure;
  nextFailure = '';
  const response = await fetch(
    '/api/trip',
    { method: 'PUT', headers: { 'Content-Type': 'application/json', 'X-Simulate': failure }, body: JSON.stringify({ base, change }) }
  );
  const data = await response.json();
  return { status: response.status, data };
}
