import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCopy, faRobot, faCheck } from '@fortawesome/free-solid-svg-icons';
import { toast } from 'react-toastify';
import { selectCurrentUser } from '../features/auth/authSlice';
import { clearRoom, fetchRoom, leaveRoom, selectRoomState, setReady, startRoom } from '../features/room/roomSlice';
import { setActiveGame } from '../features/game/gameSlice';
import { ConfirmModal, PageHeader, StateBox } from '../components/common/Common';
import PlayerAvatar from '../components/game/PlayerAvatar';
import { emitAction, isConnected } from '../socket/socketClient';

export function useCountdown(deadline) {
  const calc = () => (deadline ? Math.max(0, Math.ceil((new Date(deadline).getTime() - Date.now()) / 1000)) : null);
  const [left, setLeft] = useState(calc);
  useEffect(() => {
    setLeft(calc());
    if (!deadline) return undefined;
    const id = setInterval(() => setLeft(calc()), 500);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deadline]);
  return left;
}

export function SeatSlot({ seat, isMe, isHost }) {
  const empty = !seat.userId && !seat.isRobot;
  return (
    <div className={`seat-slot seat-slot--${seat.team} ${empty ? 'seat-slot--empty' : ''} ${isMe ? 'seat-slot--me' : ''} ${seat.ready || seat.isRobot ? 'seat-slot--ready' : ''}`} data-testid={`lobby-seat-${seat.seat}`}>
      <span className="pill pill--gold">Team {seat.team}</span>
      {empty ? (
        <span className="muted" style={{ marginTop: 12 }}>Waiting for player...</span>
      ) : (
        <>
          <PlayerAvatar player={seat} size={46} />
          <b>{seat.username}{isMe ? ' (you)' : ''}</b>
          <span className="muted">
            {seat.isRobot && <><FontAwesomeIcon icon={faRobot} /> Robot {seat.robotDifficulty || ''} </>}
            {isHost && 'Host '}
          </span>
          {seat.ready || seat.isRobot ? (
            <span style={{ color: '#3ec28f' }}><FontAwesomeIcon icon={faCheck} /> Ready</span>
          ) : (
            <span className="muted">Not ready</span>
          )}
        </>
      )}
    </div>
  );
}

export default function RoomLobby() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user = useSelector(selectCurrentUser);
  const { current: room, loading, error, starting, robotNotice } = useSelector(selectRoomState);
  const [confirmLeave, setConfirmLeave] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const left = useCountdown(room?.status === 'WAITING' && room?.robotsAllowed ? room?.waitingDeadline : null);

  useEffect(() => {
    dispatch(fetchRoom(id));
    if (isConnected()) emitAction('joinRoom', { roomId: id }).catch(() => {});
  }, [dispatch, id]);

  useEffect(() => {
    if (room?.gameId && (room.status === 'PLAYING' || room.status === 'STARTING')) {
      dispatch(setActiveGame(room.gameId));
      navigate(`/game/${room.gameId}`, { replace: true });
    }
  }, [room?.gameId, room?.status, dispatch, navigate]);

  if (!room || room.id !== id) {
    return (
      <div>
        <PageHeader title="Lobby" />
        <StateBox loading={loading} error={error} empty={!loading && !error} emptyText="Room not found" onRetry={() => dispatch(fetchRoom(id))} />
      </div>
    );
  }
  const seats = [...(room.seats || [])].sort((a, b) => a.seat - b.seat);
  const mine = seats.find((s) => s.userId && s.userId === user?.id);
  const isHost = room.hostId === user?.id;
  const humans = seats.filter((s) => s.userId);
  const full = seats.every((s) => s.userId || s.isRobot);
  const allReady = seats.filter((s) => s.userId).every((s) => s.ready);
  const canStart = isHost && (full || room.robotsAllowed) && allReady && humans.length > 0 && !starting;

  const leave = async () => {
    setLeaving(true);
    try {
      await dispatch(leaveRoom(id)).unwrap();
      dispatch(clearRoom());
      toast.info('You left the table', { toastId: 'left-table' });
      navigate('/', { replace: true });
    } catch {
      setConfirmLeave(false);
    } finally {
      setLeaving(false);
    }
  };
  const copy = () => {
    navigator.clipboard?.writeText(room.code);
    toast.info('Room code copied');
  };

  return (
    <div>
      <PageHeader title={room.name} />
      <div className="card-panel row row--between">
        <div>
          <div className="muted">{room.isPrivate ? 'Private' : 'Public'} · {room.mode}</div>
          <button type="button" className="btn btn--ghost btn--sm" onClick={copy} aria-label="Copy room code">
            Code: <b>{room.code}</b> <FontAwesomeIcon icon={faCopy} />
          </button>
        </div>
        {left !== null && !full && (
          <div style={{ textAlign: 'center' }} data-testid="robot-countdown">
            <div className="countdown">{left}s</div>
            <div className="muted"><FontAwesomeIcon icon={faRobot} /> robots fill empty seats</div>
          </div>
        )}
      </div>
      {robotNotice && (
        <div className="card-panel" role="status" data-testid="robot-notice" style={{ borderColor: '#6c8cff' }}>
          <FontAwesomeIcon icon={faRobot} /> {robotNotice.name} (robot) joined to fill an empty seat.
        </div>
      )}
      <div className="seats" data-testid="lobby-seats">
        {seats.map((s) => (
          <SeatSlot key={s.seat} seat={s} isMe={s.userId && s.userId === user?.id} isHost={s.userId === room.hostId} />
        ))}
      </div>
      {starting && <div className="state-box">Game starting...</div>}
      {error && <div className="error-text" role="alert">{error}</div>}
      <div className="grid-2" style={{ marginTop: 14 }}>
        <button type="button" className="btn btn--ghost" onClick={() => setConfirmLeave(true)}>Leave table</button>
        {mine && (
          <button type="button" className={`btn ${mine.ready ? '' : 'btn--primary'}`} disabled={loading} onClick={() => dispatch(setReady({ id, ready: !mine.ready }))}>
            {mine.ready ? 'Unready' : 'Ready'}
          </button>
        )}
      </div>
      {isHost && (
        <button type="button" className="btn btn--primary btn--block" style={{ marginTop: 10 }} disabled={!canStart || loading} onClick={() => dispatch(startRoom(id))}>
          Start game
        </button>
      )}
      <ConfirmModal open={confirmLeave} title="Leave this table?" confirmLabel="Leave table" danger busy={leaving} onCancel={() => setConfirmLeave(false)} onConfirm={leave}>
        <p>Your seat will be freed.{isHost && humans.length > 1 ? ' The host role passes to the next player.' : ''}{isHost && humans.length <= 1 ? ' The room will close because nobody else is here.' : ''}</p>
      </ConfirmModal>
    </div>
  );
}
