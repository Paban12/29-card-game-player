import { useEffect, useState } from 'react';
import PlayerSeat from './PlayerSeat';
import TrickArea from './TrickArea';
import TrickResult from './TrickResult';
import CardDeck from './CardDeck';
import LastTrickPeek from './LastTrickPeek';
import { POSITIONS, relativeSeat } from '../../utils/cards';

/** Felt table with the 4 seats positioned relative to me (anticlockwise), the live trick and a deck stack. */
export default function GameTable({ game, presence = {}, trickResult, onTrickDone, deadline = null, score = null }) {
  const [trickPhase, setTrickPhase] = useState(null);
  useEffect(() => { if (!trickResult) setTrickPhase(null); }, [trickResult]);
  if (!game) return null;
  const { players = [], mySeat = 0, currentTurnSeat, dealerSeat, bidding, currentTrick, phase, lastTrick } = game;
  const showDeck = ['FIRST_CARD_DISTRIBUTION', 'SECOND_CARD_DISTRIBUTION', 'GAME_STARTING'].includes(phase);
  const turnDeadline = deadline ?? game.turnDeadline ?? null;
  return (
    <div className="table" data-testid="game-table" role="region" aria-label="Card table">
      <div className="table__rim" aria-hidden="true" />
      <div className="table__felt" aria-hidden="true" />
      <div className="table__texture" aria-hidden="true" />
      <div className="table__ambient" aria-hidden="true" />
      <div className="table__vignette" aria-hidden="true" />
      {players.map((p) => (
        <PlayerSeat
          key={p.seat}
          player={p}
          position={POSITIONS[relativeSeat(p.seat, mySeat)]}
          isTurn={currentTurnSeat === p.seat}
          isDealer={dealerSeat === p.seat}
          isBidder={bidding?.highestBidderSeat === p.seat}
          offline={p.connected === false || !!presence[p.seat]}
          deadline={currentTurnSeat === p.seat ? turnDeadline : null}
        />
      ))}
      {showDeck && (
        <div className="deck">
          <CardDeck count={4} />
        </div>
      )}
      <TrickArea plays={currentTrick?.plays?.length ? currentTrick.plays : (trickResult?.plays || [])} mySeat={mySeat} winnerSeat={trickResult?.winnerSeat ?? null} sweep={!!trickResult && trickPhase !== null && trickPhase !== 'hold'} />
      <LastTrickPeek lastTrick={lastTrick} players={players} />
      <TrickResult result={trickResult} players={players} mySeat={mySeat} onDone={onTrickDone} onPhase={setTrickPhase} scores={score?.scores} contract={score?.contract ?? game.contract} />
    </div>
  );
}
