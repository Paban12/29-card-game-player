import { useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchGameResult, selectGameState, resetGame } from '../features/game/gameSlice';
import { clearRoom } from '../features/room/roomSlice';
import { clearChat } from '../features/chat/chatSlice';
import { StateBox } from '../components/common/Common';
import GameResult from '../components/game/GameResult';
import { Confetti } from '../components/fx/Fx';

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
    <div className="page">
      {won && <Confetti />}
      {result && (
        <div className="celebrate" data-testid="celebrate">
          <span className="celebrate__trophy" aria-hidden="true">{won ? '\uD83C\uDFC6' : '\uD83C\uDCCF'}</span>
          <h2>{result.draw ? 'It is a draw' : won ? 'Victory!' : 'Good game'}</h2>
        </div>
      )}
      <h2 className="page__title">Game result</h2>
      <StateBox loading={loading && !result} error={!result ? error : null} empty={!loading && !result && !error} emptyText="Result not available yet" onRetry={() => dispatch(fetchGameResult(gameId))}>
        <GameResult result={result} myTeam={result?.myTeam || myTeam} />
      </StateBox>
      <div className="grid-2">
        <button type="button" className="btn btn--primary" onClick={() => { done(); navigate('/rooms'); }}>Play again</button>
        <Link to="/" className="btn btn--ghost" onClick={done}>Home</Link>
      </div>
    </div>
  );
}
