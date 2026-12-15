import PlayingCard from './PlayingCard';
import { POSITIONS, relativeSeat } from '../../utils/cards';

/** Cards played to the current trick. Each card flies in from its seat along an arc; when a winner is known the trick sweeps to that seat. */
export default function TrickArea({ plays = [], mySeat = 0, winnerSeat = null, sweep = false }) {
  const hasWinner = winnerSeat !== null && winnerSeat !== undefined;
  const winPos = hasWinner && sweep ? POSITIONS[relativeSeat(winnerSeat, mySeat)] : null;
  return (
    <div className={`trick ${winPos ? `trick--sweep trick--sweep-${winPos}` : ''}`} data-testid="trick-area">
      {plays.map((p) => {
        const pos = POSITIONS[relativeSeat(p.seat, mySeat)];
        return (
          <div key={`${p.seat}-${p.card}`} className={`trick__slot trick__slot--${pos} ${winnerSeat === p.seat ? 'trick__slot--win' : ''}`}>
            <PlayingCard card={p.card} small />
          </div>
        );
      })}
    </div>
  );
}
