import { useSelector } from 'react-redux';
import { LevelShield } from '../art/Art';
import { selectLevel } from '../../features/level/levelSlice';

/** Level shield with an XP progress bar. */
export function XpBar({ info }) {
  const pct = Math.round((info.progress ?? 0) * 100);
  return (
    <div className="xp" data-testid="xp-bar">
      <div className="xp__meta"><span>Level {info.level}</span><span>{info.xpIntoLevel ?? 0} / {info.xpForNext ?? 100} XP</span></div>
      <div className="xp__track" role="progressbar" aria-label="Experience progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}>
        <div className="xp__fill" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

export function LevelPanel() {
  const info = useSelector(selectLevel);
  return (
    <div className="level-panel row" data-testid="level-panel">
      <LevelShield level={info.level} size={48} />
      <XpBar info={info} />
    </div>
  );
}

export default LevelPanel;
