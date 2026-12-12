export const tags = ['Transit', 'Food', 'Sightseeing', 'Hotel', 'Other'];
// All stored prices are in EGP. These are illustrative, fixed conversion rates.
export const rates = { 'L.E.': 1, USD: 1 / 50, EUR: 1 / 55 };
export function money(value, currency) {
  return `${(value * rates[currency]).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${currency}`;
}
export function time(minutes) {
  return `${Math.floor(minutes / 60)}h ${minutes % 60}m`;
}
export function totals(cards) {
  let cost = 0;
  let duration = 0;

  for (const card of cards) {
    cost += card.cost;
    duration += card.duration;
  }

  return { cost, duration, count: cards.length };
}
export function matches(card, query, tag) {
  const text = `${card.title} ${card.notes} ${card.tags.join(' ')}`;
  const matchesSearch = text.toLowerCase().includes(query.toLowerCase().trim());
  const matchesTag = !tag || card.tags.includes(tag);
  return matchesSearch && matchesTag;
}
export function newDay(title) {
  return {
    id: crypto.randomUUID(),
    title,
    archived: false,
    cards: [],
    version: 1,
    lastModifiedAt: new Date().toISOString()
  };
}
export function newCard(data) {
  return {
    ...data,
    id: crypto.randomUUID(),
    version: 1,
    lastModifiedAt: new Date().toISOString()
  };
}
export function initialTrip() {
  const day = newDay('Day 1: Arrival');
  day.cards = [newCard({
    title: 'Visit the Egyptian Museum',
    notes: 'Explore the galleries',
    duration: 120,
    cost: 450,
    tags: ['Sightseeing']
  }), newCard({
    title: 'Lunch downtown',
    notes: 'Try local food',
    duration: 60,
    cost: 250,
    tags: ['Food']
  })];
  return {
    title: 'Cairo getaway',
    budget: 5000,
    version: 0,
    days: [newDay('Unscheduled Ideas'), day, newDay('Day 2: Explore')]
  };
}
export function seededTrip(trip) {
  const names = ['Museum visit', 'Local lunch', 'Train journey', 'Hotel check-in', 'Walking tour', 'Cafe break'];
  return {
    ...trip, days: Array.from(
      { length: 10 },
      (_, i) => ({
        ...newDay(`Day ${i + 1}: Explore`), cards: Array.from(
          { length: 52 },
          (_, j) => newCard({
            title: `${names[j % names.length]} ${j + 1}`,
            notes: `Stop ${j + 1} in the city`,
            duration: 15 + (j % 8) * 15,
            cost: 40 + (j % 12) * 35,
            tags: [tags[j % tags.length]]
          })
        )
      })
    )
  };
}
