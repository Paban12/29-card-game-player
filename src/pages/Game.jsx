import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faComments, faXmark, faRightFromBracket, faClockRotateLeft, faEye, faEllipsisVertical, faRotateRight } from '@fortawesome/free-solid-svg-icons';
import { toast } from 'react-toastify';
import {
  clearTrickResult,
  clearRoundResult,
  clearTrumpReveal,
  fetchGameHistory,
  fetchGameState,
  leaveGame,
  selectGameState,
  setActiveGame,
  tableLeft,
} from '../features/game/gameSlice';
import { clearSelection, playCard, selectCard } from '../features/cards/cardSlice';
import { passBid, placeBid } from '../features/bidding/biddingSlice';
import { declineDouble, doubleGame, redoubleGame } from '../features/doubling/doublingSlice';
import { declarePair, revealTrump, selectTrump } from '../features/trump/trumpSlice';
import PairBadge from '../components/game/PairBadge';
import { selectConnectionStatus, selectSocket } from '../features/socket/socketSlice';
import { setChatOpen } from '../features/chat/chatSlice';
import { ConfirmModal, Spinner, StateBox } from '../components/common/Common';
import GameTable from '../components/game/GameTable';
import PlayerHand from '../components/game/PlayerHand';
import BiddingPanel from '../components/game/BiddingPanel';
import TrumpSelectPopup from '../components/game/TrumpSelectPopup';
import JokerPickPopup from '../components/game/JokerPickPopup';
import SeventhCardIndicator, { SeventhCardPickPopup } from '../components/game/SeventhCardPopup';
import { VariantBadge, JokerStatusChip } from '../components/game/VariantBadge';
import { endFlip, pickJoker, pickSeventhSlot, selectSeventhCard } from '../features/rules/rulesSlice';
import TrumpIndicator, { ContractCenter } from '../components/game/TrumpIndicator';
import { RoundMeter } from '../components/game/RoundMeter';
import EventBanner, { useActiveHold } from '../components/game/EventHold';
import TrumpRevealModal from '../components/game/TrumpRevealModal';
import DoublePanel from '../components/game/DoublePanel';
import RoundResult from '../components/game/RoundResult';
import TeamScoreboard from '../components/game/TeamScoreboard';
import RoundPoints from '../components/game/RoundPoints';
import GameStatus, { phaseLabel } from '../components/game/GameStatus';
import ReconnectOverlay from '../components/game/ReconnectOverlay';
import GameChat from '../components/game/GameChat';
import GameHistory from '../components/game/GameHistory';
import PlayerAvatar from '../components/game/PlayerAvatar';

/** Presentational game screen driven entirely by the redux store. */
export default function Game() {
  const { gameId } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { data: game, loading, error, trickResult, trumpReveal, presence, history, roundResult, hold } = useSelector(selectGameState);
  const activeHold = useActiveHold(hold);
  const cards = useSelector((s) => s.cards);
  const bidding = useSelector((s) => s.bidding);
  const trump = useSelector((s) => s.trump);
  const doubling = useSelector((s) => s.doubling);
  const rules = useSelector((s) => s.rules);
  const score = useSelector((s) => s.score);
  const connection = useSelector(selectConnectionStatus);
  const { reconnectAttempts } = useSelector(selectSocket);
  const chatOpen = useSelector((s) => s.chat.open);
  const unread = useSelector((s) => s.chat.unread);
  const [showHistory, setShowHistory] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [confirmLeave, setConfirmLeave] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [leaveError, setLeaveError] = useState(null);

  const doLeave = async () => {
    setLeaving(true);
    setLeaveError(null);
    try {
      await dispatch(leaveGame(gameId)).unwrap();
      toast.info('You left the table', { toastId: 'left-table' });
      navigate('/', { replace: true });
    } catch (e) {
      setLeaveError(typeof e === 'string' ? e : 'Could not leave the table. Try again.');
    } finally {
      setLeaving(false);
    }
  };

  useEffect(() => {
    if (game?.status === 'CANCELLED') {
      toast.warn('The game was closed', { toastId: 'game-closed' });
      dispatch(tableLeft(gameId));
      navigate('/', { replace: true });
    }
  }, [game?.status, gameId, dispatch, navigate]);

  useEffect(() => {
    dispatch(setActiveGame(gameId));
    dispatch(fetchGameState(gameId));
  }, [dispatch, gameId]);

  // Match over: the last round result stays up for the server hold, then the final result screen opens (also after a refresh).
  const matchHoldUntil = activeHold?.kind === 'MATCH_RESULT' ? activeHold.until : 0;
  useEffect(() => {
    if (game?.phase !== 'GAME_COMPLETED') return undefined;
    const wait = Math.max(matchHoldUntil - Date.now(), trickResult?.pauseMs ? Math.max(0, trickResult.pauseMs - (Date.now() - (trickResult.at || Date.now()))) : 0, 0);
    const t = setTimeout(() => navigate(`/result/${gameId}`, { replace: true }), wait + 300);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [game?.phase, gameId, navigate, matchHoldUntil]);

  // The trump-reveal message stays for the whole server pause, then closes by itself.
  useEffect(() => {
    if (!trumpReveal || activeHold?.kind !== 'TRUMP_REVEAL') return undefined;
    const t = setTimeout(() => dispatch(clearTrumpReveal()), Math.max(0, activeHold.until - Date.now()));
    return () => clearTimeout(t);
  }, [trumpReveal, activeHold, dispatch]);

  useEffect(() => {
    if (cards.error) toast.error(cards.error, { toastId: 'card-error' });
  }, [cards.error]);
  useEffect(() => {
    if (bidding.error) toast.error(bidding.error, { toastId: 'bid-error' });
  }, [bidding.error]);
  useEffect(() => {
    if (trump.error) toast.error(trump.error, { toastId: 'trump-error' });
  }, [trump.error]);

  if (!game) {
    return (
      <div className="game">
        <div className="page page--center">
          {loading ? <Spinner /> : <StateBox error={error || 'Game not found'} onRetry={() => dispatch(fetchGameState(gameId))} />}
          <ReconnectOverlay status={connection} attempts={reconnectAttempts} />
        </div>
      </div>
    );
  }

  const { phase, mySeat, currentTurnSeat, players = [] } = game;
  const isMyTurn = currentTurnSeat === mySeat;
  const turnPlayer = players.find((p) => p.seat === currentTurnSeat);
  const me = players.find((p) => p.seat === mySeat);
  const isDeclarer = (bidding.highestBidderSeat ?? game.contract?.seat) === mySeat;
  const round = game?.round ?? score.round;
  const multiplier = game?.multiplier ?? score.multiplier ?? 1;
  const canReveal = phase === 'GAME_PLAYING' && isMyTurn && trump.selected && !trump.revealed && !trump.suit;

  return (
    <div className="game" data-testid="game-screen">
      <div className="game__top">
        <div className="game__title" data-testid="game-header">
          {round !== undefined && round !== null && (
            <span className="gtop__round">
              <b data-testid="header-round">Round {round}</b>
              <RoundMeter matchScore={score.matchScore} redBlack={game.redBlack ?? score.redBlack} target={game.winTarget ?? score.winTarget} myTeam={game.myTeam} />
            </span>
          )}
          <span className="gtop__chips">
            <span className="game__phase gtop__phase" data-testid="header-phase">{phaseLabel(phase)}</span>
            <VariantBadge rules={rules.gameRules} />
          </span>
        </div>
        <div className="game__tools">
          <button type="button" className="back-btn" aria-label="History" onClick={() => { dispatch(fetchGameHistory(gameId)); setShowHistory(true); }}>
            <FontAwesomeIcon icon={faClockRotateLeft} />
          </button>
          <button type="button" className="back-btn" aria-label="Chat" onClick={() => dispatch(setChatOpen(!chatOpen))}>
            <FontAwesomeIcon icon={faComments} />{unread > 0 && <span className="badge">{unread}</span>}
          </button>
          <button type="button" className="back-btn" aria-label="Game menu" aria-haspopup="menu" aria-expanded={menuOpen} onClick={() => setMenuOpen((o) => !o)}>
            <FontAwesomeIcon icon={faEllipsisVertical} />
          </button>
          {menuOpen && (
            <div className="game-menu" role="menu">
              <button type="button" role="menuitem" onClick={() => { setMenuOpen(false); dispatch(fetchGameState(gameId)); }}>
                <FontAwesomeIcon icon={faRotateRight} /> Refresh table
              </button>
              <button type="button" role="menuitem" className="game-menu__danger" onClick={() => { setMenuOpen(false); setLeaveError(null); setConfirmLeave(true); }}>
                <FontAwesomeIcon icon={faRightFromBracket} /> Leave table
              </button>
            </div>
          )}
        </div>
      </div>
      <div className="game__scorebar">
        <TeamScoreboard
          scores={score.scores}
          matchScore={score.matchScore}
          myTeam={game.myTeam}
          round={round}
          multiplier={multiplier}
          showRound={false}
          centre={<ContractCenter contract={score.contract ?? game.contract} multiplier={multiplier} />}
        />
        <TrumpIndicator trump={trump} contract={score.contract ?? game.contract} multiplier={multiplier} showMeta={false} />
        <SeventhCardIndicator seventh={game.seventhCard} flipping={rules.seventhCardSelection.flipping} onFlipEnd={() => dispatch(endFlip())} />
        <JokerStatusChip jokerStatus={rules.jokerStatus} rules={rules.gameRules} />
      </div>
      <PairBadge pair={game.pair} myTeam={game.myTeam} />
      {['GAME_PLAYING', 'DOUBLING', 'ROUND_COMPLETED'].includes(phase) && (
        <RoundPoints scores={score.scores} contract={score.contract ?? game.contract} myTeam={game.myTeam} round={round} />
      )}

      <div className="game__body">
        <GameTable game={game} deadline={game.turnDeadline || doubling.deadline || null} presence={presence} trickResult={trickResult} onTrickDone={() => dispatch(clearTrickResult())} score={score} />

        {phase === 'BIDDING' && (
          <BiddingPanel
            bidding={bidding}
            players={players}
            isMyTurn={isMyTurn}
            submitting={bidding.submitting}
            onBid={(amount) => dispatch(placeBid({ gameId, amount }))}
            onPass={() => dispatch(passBid({ gameId }))}
          />
        )}
        {phase === 'TRUMP_SELECTION' &&
          (isDeclarer ? (
            <TrumpSelectPopup
              hand={cards.hand}
              submitting={trump.submitting || rules.submitting}
              seventhEnabled={!!rules.gameRules?.seventhCardMode}
              hiddenTrump={rules.gameRules?.hiddenTrump !== false}
              onSelect={(suit) => dispatch(selectTrump({ gameId, suit }))}
              onSeventh={() => dispatch(selectSeventhCard({ gameId }))}
            />
          ) : (
            <div className="panel-sheet" role="status"><Spinner /> Waiting for the bid winner to choose trump...</div>
          ))}
        <SeventhCardPickPopup seventh={rules.seventhCardSelection} phase={phase} submitting={rules.submitting} onPick={(slot) => dispatch(pickSeventhSlot({ gameId, slot }))} />
        {phase === 'JOKER_PICK' && (
          <JokerPickPopup jokerPick={rules.jokerSelection} submitting={rules.submitting} onPick={(slot) => dispatch(pickJoker({ gameId, slot }))} />
        )}
        {phase === 'DOUBLING' && (
          <DoublePanel
            doubling={doubling}
            myTeam={game.myTeam}
            declarerTeam={score.contract?.teamId ?? game.contract?.teamId}
            deadline={game.turnDeadline}
            submitting={doubling.submitting}
            onDouble={() => dispatch(doubleGame({ gameId }))}
            onRedouble={() => dispatch(redoubleGame({ gameId }))}
            onDecline={() => dispatch(declineDouble({ gameId }))}
          />
        )}
        {chatOpen && (
          <div className="panel-sheet" style={{ top: 8, bottom: 'auto' }}>
            <div className="row row--between"><b>Chat</b><button type="button" className="back-btn" aria-label="Close chat" onClick={() => dispatch(setChatOpen(false))}><FontAwesomeIcon icon={faXmark} /></button></div>
            <GameChat gameId={gameId} roomId={game.roomId} />
          </div>
        )}
        {showHistory && (
          <div className="panel-sheet" style={{ top: 8, bottom: 'auto' }}>
            <div className="row row--between"><b>Game history</b><button type="button" className="back-btn" aria-label="Close history" onClick={() => setShowHistory(false)}><FontAwesomeIcon icon={faXmark} /></button></div>
            <GameHistory events={history} />
          </div>
        )}
      </div>

      <div className="game__bottom">
        <div className="row" style={{ justifyContent: 'center', gap: 8 }}>
          {me && <PlayerAvatar player={me} size={28} />}
          <GameStatus phase={phase} turnPlayer={turnPlayer} isMyTurn={isMyTurn} trickNumber={game.trickNumber} deadline={game.turnDeadline || doubling.deadline || null} />
        </div>
        <div className="game__actions">
          {phase === 'GAME_PLAYING' && game.canDeclarePair && (
            <button
              type="button"
              className="btn btn--sm pair-btn"
              data-testid="declare-pair"
              onClick={() => dispatch(declarePair({ gameId })).unwrap().catch((e) => toast.error(e || 'Could not declare the pair'))}
            >
              Declare Pair
            </button>
          )}
          {canReveal && (
            <button type="button" className="btn btn--sm" onClick={() => dispatch(revealTrump({ gameId }))}>
              <FontAwesomeIcon icon={faEye} /> Reveal trump
            </button>
          )}
          {cards.selected && isMyTurn && phase === 'GAME_PLAYING' && !trickResult && (
            <>
              <button type="button" className="btn btn--primary btn--sm" disabled={cards.playing} onClick={() => dispatch(playCard({ gameId, card: cards.selected }))}>Play card</button>
              <button type="button" className="btn btn--ghost btn--sm" onClick={() => dispatch(clearSelection())}>Cancel</button>
            </>
          )}
        </div>
        <PlayerHand
          cards={cards.hand}
          legalCards={cards.legalCards}
          myTurn={isMyTurn}
          canPlay={phase === 'GAME_PLAYING' && !cards.playing}
          paused={!!trickResult || !!activeHold}
          selected={cards.selected}
          onSelect={(c) => dispatch(selectCard(c))}
          onPlay={(card) => dispatch(playCard({ gameId, card }))}
        />
      </div>

      {(phase !== 'GAME_COMPLETED' || activeHold?.kind === 'MATCH_RESULT') && !trickResult && (
        <RoundResult
          result={roundResult}
          holdUntil={activeHold && (activeHold.kind === 'ROUND_RESULT' || activeHold.kind === 'MATCH_RESULT') ? activeHold.until : null}
          matchOver={phase === 'GAME_COMPLETED'}
          winnerTeam={game.winnerTeam}
          myTeam={game.myTeam}
          winTarget={game.winTarget ?? score.winTarget}
          onDone={() => (phase === 'GAME_COMPLETED' ? navigate(`/result/${gameId}`, { replace: true }) : dispatch(clearRoundResult()))}
        />
      )}
      <EventBanner hold={activeHold} players={players} myTeam={game.myTeam} pair={game.pair} />
      <TrumpRevealModal reveal={trumpReveal} players={players} onClose={() => dispatch(clearTrumpReveal())} />
      <ConfirmModal
        open={confirmLeave}
        title="Leave this table?"
        confirmLabel="Leave table"
        danger
        busy={leaving}
        error={leaveError}
        onCancel={() => setConfirmLeave(false)}
        onConfirm={doLeave}
      >
        <p>Leaving a live game counts as a <b>loss</b> (penalty). A robot takes your seat and finishes the game for your team. If no other players remain, the game is closed.</p>
      </ConfirmModal>
      <ReconnectOverlay status={connection} attempts={reconnectAttempts} />
    </div>
  );
}
