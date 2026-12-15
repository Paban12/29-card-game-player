import { useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchGameResult, selectGameState, resetGame } from '../features/game/gameSlice';
import { clearRoom } from '../features/room/roomSlice';
import { clearChat } from '../features/chat/chatSlice';
import { StateBox } from '../components/common/Common';
import GameResult from '../components/game/GameResult';
import { Confetti } from '../components/fx/Fx';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faHouse, faRotateRight } from '@fortawesome/free-solid-svg-icons';

export default function Result() {
  const { gameId } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { result, loading, error, data } = useSelector(selectGameState);
  const myTeam = useSelector((s) => s.score.myTeam) || data?.myTeam;
  useEffect(() => {
    dispatch(fetchGameResult(gameId));
  }, [dispatch, gameId]);
  const done = () => {
    dispatch(resetGame());
    dispatch(clearRoom());
    dispatch(clearChat());
  };
  const won = !!result && !result.draw && (result.myTeam || myTeam) && result.winnerTeam === (result.myTeam || myTeam);
  return (
    <div className={`gr-page ${won ? 'gr-page--win' : ''}`} data-testid="result-page">
      {won && <Confetti />}
      <StateBox loading={loading && !result} error={!result ? error : null} empty={!loading && !result && !error} emptyText="Result not available yet" onRetry={() => dispatch(fetchGameResult(gameId))}>
        <GameResult result={result} myTeam={result?.myTeam || myTeam} />
      </StateBox>
      <div className="gr-actions">
        <button type="button" className="gr-btn gr-btn--gold" onClick={() => { done(); navigate('/rooms'); }}>
          <FontAwesomeIcon icon={faRotateRight} /> Play Again
        </button>
        <Link to="/" className="gr-btn gr-btn--dark" onClick={done}>
          <FontAwesomeIcon icon={faHouse} /> Home
        </Link>
      </div>
    </div>
  );
}