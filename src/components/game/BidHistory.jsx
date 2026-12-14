export default function BidHistory({ history = [], players = [] }) {
  if (!history.length) return <div className="muted" data-testid="bid-history-empty">No bids yet</div>;
  return (
    <div className="bid-history" data-testid="bid-history">
      {history.map((h, i) => {
        const p = players.find((x) => x.seat === h.seat);
        return (
          <span key={i}>
            {p?.username || `Seat ${h.seat + 1}`}: {h.action === 'pass' ? 'pass' : h.amount}
          </span>
        );
      })}
    </div>
  );
}
