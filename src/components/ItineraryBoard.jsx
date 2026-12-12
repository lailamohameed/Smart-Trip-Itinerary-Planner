import DayColumn from './DayColumn';
export default function ItineraryBoard({ days, ...props }) {
  return (
    <div className="board">
      {days.length
        ? days.map(day => (
          <DayColumn
            key={day.id}
            day={day}
            days={props.dayOptions}
            {...props}
          />
        ))
        : (
          <p className="empty">No active days. Add a day to begin planning.</p>
        )}
    </div>
  );
}
