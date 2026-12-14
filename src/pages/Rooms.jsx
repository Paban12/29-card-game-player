import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { faDoorOpen } from '@fortawesome/free-solid-svg-icons';
import { fetchRooms, joinRoom, selectRoomState, createRoom } from '../features/room/roomSlice';
import { PageHeader, RefreshButton, StateBox } from '../components/common/Common';

export default function Rooms() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { list, listLoading, error, loading } = useSelector(selectRoomState);
  const load = () => dispatch(fetchRooms({ status: 'WAITING', isPrivate: false, limit: 30 }));
  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const enter = async (action) => {
    try {
      const room = await dispatch(action).unwrap();
      if (room?.id) navigate(`/room/${room.id}`);
    } catch {
      /* state */
    }
  };
  return (
    <div>
      <PageHeader title="Rooms" icon={faDoorOpen} />
      <div className="row row--between" style={{ marginBottom: 12 }}>
        <span className="muted">Open tables</span>
        <RefreshButton onClick={load} busy={listLoading} label="Refresh rooms" />
      </div>
      <button type="button" className="btn btn--primary btn--block" disabled={loading} style={{ marginBottom: 12 }} onClick={() => enter(createRoom({ name: 'Open Table', isPrivate: false, robotsAllowed: true, mode: 'NORMAL' }))}>
        Create public room
      </button>
      <StateBox loading={listLoading && !list.length} error={error && !list.length ? error : null} empty={!list.length} emptyText="No open rooms. Create one!" onRetry={load}>
        <ul className="list card-panel" data-testid="room-list">
          {list.map((r) => {
            const filled = (r.seats || []).filter((s) => s.userId || s.isRobot).length;
            return (
              <li key={r.id} className="list__item">
                <div className="list__main">
                  <b>{r.name}</b>
                  <div className="muted">{r.mode} · {filled}/4 players</div>
                </div>
                <button type="button" className="btn btn--sm btn--primary" disabled={filled >= 4 || loading} onClick={() => enter(joinRoom(r.id))}>
                  {filled >= 4 ? 'Full' : 'Join'}
                </button>
              </li>
            );
          })}
        </ul>
      </StateBox>
    </div>
  );
}
