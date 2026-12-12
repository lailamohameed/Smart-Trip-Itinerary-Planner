import { http, HttpResponse, delay } from 'msw';
import { apply } from '../context/tripReducer';
import { applyLatest } from './syncLogic';
export const handlers = [http.put(
  '/api/trip',
  async ({ request }) => {
    const { base, change } = await request.json();
    await delay(700);
    const failure = request.headers.get('X-Simulate');
    if (failure === '500') return HttpResponse.json({ error: 'Simulated server error' }, { status: 500 });
    // A separate localStorage key simulates the server's saved copy.
    const saved = localStorage.getItem('smart-trip-mock-server');
    let server = saved ? JSON.parse(saved) : base;
    if (failure === '409') {
      const card = server.days.flatMap(day => day.cards).find(item => item.id === change.payload?.cardId);
      if (card) server = apply(
        server,
        { type: 'EDIT_CARD', at: new Date().toISOString(), payload: { cardId: card.id, data: { title: `${card.title} (server edit)`, cost: card.cost + 50 } } }
      );
      else server = { ...server, budget: server.budget + 100, version: server.version + 1 };
      localStorage.setItem('smart-trip-mock-server', JSON.stringify(server));
      return HttpResponse.json({ server }, { status: 409 });
    }
    if (server.version !== base.version && !change.force) return HttpResponse.json({ server }, { status: 409 });
    const trip = change.force ? apply(base, change) : applyLatest(server, change);
    const updated = { ...trip, version: Math.max(trip.version, server.version + 1) };
    localStorage.setItem('smart-trip-mock-server', JSON.stringify(updated));
    return HttpResponse.json({ trip: updated });
  }
)];
