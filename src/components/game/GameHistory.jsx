export default function GameHistory({ events = [] }) {
  if (!events.length) return <div className="state-box">No history yet</div>;
  return (
    <ol className="game-history list" data-testid="game-history">
      {events.map((e, i) => (
        <li key={e.id || i}>
          {e.type || e.action || 'event'}
          {e.seat !== undefined ? ` · seat ${e.seat + 1}` : ''}
          {e.card ? ` · ${e.card}` : ''}
          {e.amount ? ` · ${e.amount}` : ''}
          {e.suit ? ` · ${e.suit}` : ''}
        </li>
      ))}
    </ol>
  );
}
