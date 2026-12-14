import PlayingCard from './PlayingCard';

/** Face-down stack, optionally with a count. */
export default function CardDeck({ count = 0 }) {
  if (!count) return null;
  const layers = Math.min(count, 4);
  return (
    <div className="deck-stack" title={`${count} cards`}>
      {Array.from({ length: layers }).map((_, i) => (
        <div key={i} style={{ position: 'absolute', left: i * 2, top: i * 2 }}>
          <PlayingCard faceDown small />
        </div>
      ))}
    </div>
  );
}
