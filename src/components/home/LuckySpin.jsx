import { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { doSpin, fetchSpin, clearSpinResult } from '../../features/missions/missionsSlice';
import { useAnimationsEnabled } from '../../utils/useAnimations';
import { formatCountdown } from '../../utils/rank';
import { useNow } from './HomeWidgets';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faGift } from '@fortawesome/free-solid-svg-icons';
import Suit from '../art/Suits';

const COLORS = ['#0f6b55', '#8a6a10', '#1d4f9a', '#7a1f9a', '#2a8f1e', '#b8260f'];
export const SPIN_MS = 3600;

const polar = (cx, cy, r, deg) => [cx + r * Math.sin((deg * Math.PI) / 180), cy - r * Math.cos((deg * Math.PI) / 180)];

/** Rotation (deg) that stops segment `index` under the top pointer after `turns` full turns. */
export function targetRotation(index, count, turns = 5) {
  const seg = 360 / count;
  return turns * 360 + (360 - (index + 0.5) * seg);
}

/** Keep labels upright: tangential, except on the left/right sides where they read horizontally. */
export function labelRotation(a) {
  const d = ((a % 360) + 360) % 360;
  if (Math.abs(d - 90) < 15 || Math.abs(d - 270) < 15) return 0;
  if (d > 90 && d < 270) return d - 180;
  return d > 270 ? d - 360 : d;
}

const label = (s) => (s.kind === 'XP' ? `${s.amount} XP` : String(s.amount));

/** One free spin per day. The server decides the reward; the wheel only animates to it. */
export default function LuckySpin() {
  const dispatch = useDispatch();
  const { spin, spinning } = useSelector((s) => s.missions);
  const animate = useAnimationsEnabled();
  const [rot, setRot] = useState(0);
  const [busy, setBusy] = useState(false);
  const timer = useRef(null);
  const now = useNow(1000);
  useEffect(() => { dispatch(fetchSpin()); return () => clearTimeout(timer.current); }, [dispatch]);

  const table = spin?.table || [];
  const n = table.length;
  if (!n) return null;
  const seg = 360 / n;
  const left = spin.nextSpinAt ? new Date(spin.nextSpinAt).getTime() - now : 0;

  const go = async () => {
    if (busy || spinning || !spin.canSpin) return;
    setBusy(true);
    const res = await dispatch(doSpin());
    const out = res.payload;
    if (!out || !out.reward) { setBusy(false); return; }
    const idx = Math.max(0, table.findIndex((t) => t.key === out.reward.key));
    const finish = () => {
      setBusy(false);
      toast.success(out.spun ? `You won ${out.reward.kind === 'XP' ? `${out.reward.amount} XP` : `${out.reward.amount} coins`}!` : 'Already spun today');
      dispatch(clearSpinResult());
    };
    if (!animate) { setRot(targetRotation(idx, n, 0)); finish(); return; }
    setRot((r) => Math.ceil(r / 360) * 360 + targetRotation(idx, n));
    timer.current = setTimeout(finish, SPIN_MS + 100);
  };

  const C = 120; const R = 94;
  const bulbs = Array.from({ length: 16 }, (_, i) => polar(C, C, 107, (i * 360) / 16));
  return (
    <section className="nx-panel nx-spin" aria-label="Lucky spin" data-testid="lucky-spin">
      <div className="nx-panel__head"><h3><FontAwesomeIcon icon={faGift} /> Lucky spin</h3><small>{spin.canSpin ? '1 free spin today' : `Next in ${formatCountdown(left)}`}</small></div>
      <div className="nx-spin__stage">
        <svg className="nx-spin__pointer" width="30" height="34" viewBox="0 0 30 34" aria-hidden="true"><path d="M15 32 3 6a14 14 0 0 1 24 0Z" fill="#f7c93a" stroke="#7a5a14" strokeWidth="2" /></svg>
        <svg className="nx-spin__rim" viewBox="0 0 240 240" aria-hidden="true">
          <defs><linearGradient id="rimG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ffe9a0" /><stop offset=".5" stopColor="#c8901e" /><stop offset="1" stopColor="#7a5008" /></linearGradient></defs>
          <circle cx={C} cy={C} r="117" fill="url(#rimG)" />
          <circle cx={C} cy={C} r="99" fill="#2a1a04" />
          {bulbs.map(([x, y], i) => <circle key={i} cx={x} cy={y} r="3" fill="#fff6c8" />)}
        </svg>
        <svg className="nx-spin__wheel" viewBox="0 0 240 240" role="img" aria-label="Prize wheel" data-rotation={rot} style={{ transform: `rotate(${rot}deg)`, transition: animate && busy ? `transform ${SPIN_MS}ms cubic-bezier(.12,.7,.1,1)` : 'none' }}>
          {table.map((t, i) => {
            const a0 = i * seg; const a1 = (i + 1) * seg;
            const [x0, y0] = polar(C, C, R, a0); const [x1, y1] = polar(C, C, R, a1);
            const [tx, ty] = polar(C, C, 64, a0 + seg / 2);
            return (
              <g key={t.key} data-testid={`spin-seg-${t.key}`}>
                <path d={`M${C} ${C} L${x0} ${y0} A${R} ${R} 0 0 1 ${x1} ${y1}Z`} fill={COLORS[i % COLORS.length]} stroke="#f0c25a" strokeOpacity=".55" strokeWidth="1.5" />
                <text x={tx} y={ty} textAnchor="middle" dominantBaseline="middle" fontSize="19" fontWeight="800" fill="#fff" stroke="rgba(0,0,0,.35)" strokeWidth=".6" transform={`rotate(${labelRotation(a0 + seg / 2)} ${tx} ${ty})`}>{label(t)}</text>
              </g>
            );
          })}
        </svg>
        <span className="nx-spin__hub" aria-hidden="true"><Suit kind="spade" size={26} /></span>
      </div>
      <button type="button" className="nx-gold nx-gold--block" disabled={!spin.canSpin || busy || spinning} onClick={go} data-testid="spin-btn">
        {spin.canSpin ? (busy ? 'Spinning...' : 'Spin') : 'Come back tomorrow'}
      </button>
    </section>
  );
}


