export function validateActivity(card) {
  if (!card.title.trim()) return 'Enter an activity title.';
  if (card.duration === '' || !Number.isInteger(Number(card.duration)) || Number(card.duration) <= 0) return 'Duration must be a positive whole number.';
  if (card.cost === '' || !Number.isFinite(Number(card.cost)) || Number(card.cost) < 0) return 'Cost must be zero or greater.';
  return '';
}
