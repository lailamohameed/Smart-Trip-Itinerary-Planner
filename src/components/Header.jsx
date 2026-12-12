import { money } from '../utils/helpers';
export default function Header({ trip, summary, currency, pending, online }) {
  const over = summary.cost > trip.budget;
  return (
    <header className="hero">
      <div className="flex flex-wrap justify-between gap-3 items-start">
        <div>
          <p className="eyebrow">SMART TRIP / ITINERARY PLANNER</p>
          <h1 className="text-3xl md:text-4xl font-bold mt-2">
            {trip.title}
          </h1>
          <p className="muted mt-2">Plan the day. Track the budget. Enjoy the journey.</p>
        </div>
        <span
          role="status"
          className="tag"
        >{online ? 'Online' : 'Offline'} · {pending} pending</span>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-6">
        <div className="stat">
          <span className="muted text-sm">Estimated spend</span>
          <strong>
            {money(summary.cost, currency)}
          </strong>
        </div>
        <div className="stat">
          <span className="muted text-sm">Trip budget</span>
          <strong>
            {money(trip.budget, currency)}
          </strong>
        </div>
        <div className="stat">
          <span className="muted text-sm">Scheduled activities</span>
          <strong>
            {summary.count}
          </strong>
        </div>
      </div>
      <div
        role="status"
        className={`mt-3 ${over ? 'warning' : 'muted'}`}
      >
        {over
          ? `Budget exceeded by ${money(summary.cost - trip.budget, currency)}`
          : `${money(trip.budget - summary.cost, currency)} remaining`}
      </div>
    </header>
  );
}
