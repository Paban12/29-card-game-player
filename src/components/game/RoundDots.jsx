/** Round progress: one dot per round, finished rounds filled, the current round highlighted. */
export function RoundDots({ round = 1, total = 6 }) {
  const n = Math.max(1, Math.min(12, Number(total) || 6));
  const cur = Number(round) || 1;
  return (
    <span className="round-dots" data-testid="round-dots" role="img" aria-label={`Round ${cur} of ${n}`}>
      {Array.from({ length: n }, (_, i) => {
        const k = i + 1;
        const state = k < cur ? 'done' : k === cur ? 'current' : 'todo';
        return <span key={k} className={`round-dots__dot round-dots__dot--${state}`} data-testid={`round-dot-${state}`} />;
      })}
    </span>
  );
}

export default RoundDots;
