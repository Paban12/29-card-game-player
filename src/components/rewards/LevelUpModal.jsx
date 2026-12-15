import { useRef, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { CoinIcon, LevelShield } from '../art/Art';
import CoinBurst, { useEscape } from './CoinBurst';
import { Confetti } from '../fx/Fx';
import { useBodyLock } from '../../utils/useBodyLock';
import { dismissLevelUp, selectCelebration } from '../../features/level/levelSlice';

/** Celebration shown when the server emits `levelUp {level,reward}`. */
export default function LevelUpModal() {
  const dispatch = useDispatch();
  const c = useSelector(selectCelebration);
  const btn = useRef(null);
  const close = () => dispatch(dismissLevelUp());
  useEscape(!!c, close);
  useBodyLock(!!c);
  useEffect(() => { if (c && btn.current) btn.current.focus(); }, [c]);
  if (!c) return null;
  return (
    <div className="overlay" onClick={close}>
      <Confetti />
      <div className="modal levelup" role="dialog" aria-modal="true" aria-labelledby="levelup-title" onClick={(e) => e.stopPropagation()}>
        <div className="levelup__hero"><LevelShield level={c.level} size={110} /><CoinBurst count={12} /></div>
        <h3 id="levelup-title">Level up!</h3>
        <p>You reached <b>level {c.level}</b>.</p>
        {c.reward > 0 && <div className="daily__won" role="status"><CoinIcon size={20} /> +<b>{c.reward}</b> coins</div>}
        <button type="button" ref={btn} className="btn btn--primary btn--block" style={{ marginTop: 12 }} onClick={close}>Awesome</button>
      </div>
    </div>
  );
}
