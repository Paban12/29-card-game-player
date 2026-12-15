import { useLayoutEffect, useRef, useState } from 'react';
import PlayingCard from './PlayingCard';
import { handLayout, HAND_PAD } from '../../utils/handLayout';

/** How far (px) a card must be pulled up to play it. */
export const SWIPE_PLAY_PX = 60;

/**
 * My hand (the only face-up cards), fanned as an arc. When it is my turn and legalCards is given,
 * legal cards are highlighted and all others dimmed.
 * Play a card by: tap to select (lifts) then tap again, OR drag/swipe it up past SWIPE_PLAY_PX.
 */
export default function PlayerHand({ cards = [], legalCards = [], myTurn = false, canPlay = false, paused = false, selected = null, onSelect, onPlay }) {
  const restrict = myTurn && canPlay && legalCards.length > 0;
  const [drag, setDrag] = useState(null); // { card, dy }
  const start = useRef(null); // { card, x, y, id, moved }
  const justDragged = useRef(false);
  const root = useRef(null);
  const [box, setBox] = useState({ w: typeof window !== 'undefined' ? window.innerWidth : 360, cardW: 52, cardH: 76 });

  // measure the hand width and card size, and re-fit on resize / rotation
  useLayoutEffect(() => {
    const measure = () => {
      const el = root.current;
      const cs = typeof document !== 'undefined' ? getComputedStyle(document.documentElement) : null;
      const cardW = parseFloat(cs?.getPropertyValue('--card-w')) || 52;
      const cardH = parseFloat(cs?.getPropertyValue('--card-h')) || 76;
      const w = (el && el.clientWidth) || (typeof window !== 'undefined' ? window.innerWidth : 360);
      setBox((b) => (b.w === w && b.cardW === cardW && b.cardH === cardH ? b : { w, cardW, cardH }));
    };
    measure();
    window.addEventListener('resize', measure);
    const ro = typeof ResizeObserver !== 'undefined' && root.current ? new ResizeObserver(measure) : null;
    if (ro) ro.observe(root.current);
    return () => { window.removeEventListener('resize', measure); if (ro) ro.disconnect(); };
  }, [cards.length]);

  const playable = (card) => !paused && canPlay && myTurn && !(restrict && !legalCards.includes(card));

  const handle = (card) => {
    if (justDragged.current) { justDragged.current = false; return; }
    if (!playable(card)) return;
    if (selected === card) onPlay && onPlay(card);
    else onSelect && onSelect(card);
  };

  const onDown = (card) => (e) => {
    if (!playable(card)) return;
    start.current = { card, x: e.clientX, y: e.clientY, id: e.pointerId, moved: false };
  };
  const onMove = (e) => {
    const s = start.current;
    if (!s || s.id !== e.pointerId) return;
    const dy = Math.min(0, e.clientY - s.y);
    const dx = Math.abs(e.clientX - s.x);
    if (!s.moved && dy > -8) return; // ignore taps and sideways hand scrolling
    if (!s.moved && dx > Math.abs(dy)) { start.current = null; return; }
    if (!s.moved) {
      s.moved = true;
      e.currentTarget.setPointerCapture?.(e.pointerId);
      if (selected !== s.card) onSelect && onSelect(s.card);
    }
    setDrag({ card: s.card, dy });
  };
  const onUp = (e) => {
    const s = start.current;
    start.current = null;
    if (!s || !s.moved) return;
    justDragged.current = true;
    const dy = Math.min(0, e.clientY - s.y);
    setDrag(null);
    if (dy <= -SWIPE_PLAY_PX && playable(s.card)) onPlay && onPlay(s.card);
  };
  const onCancel = () => { start.current = null; setDrag(null); };

  if (!cards.length) return <div className="hand muted">No cards yet</div>;
  const n = cards.length;
  const { angles, overlap } = handLayout(n, box.w, { cardW: box.cardW, cardH: box.cardH });
  const canSwipe = myTurn && canPlay && !paused;
  return (
    <div
      ref={root}
      style={{ '--card-overlap': `${overlap}px`, paddingLeft: HAND_PAD, paddingRight: HAND_PAD }}
      className={`hand ${canSwipe ? 'hand--turn' : ''} ${paused ? 'hand--paused' : ''}`}
      data-testid="player-hand"
      data-paused={paused ? 'true' : 'false'}
      role="group"
      aria-label={canSwipe ? 'Your hand. Tap a card twice or swipe it up to play' : 'Your hand'}
    >
      {canSwipe && <span className="hand__hint" aria-hidden="true">Swipe up or tap twice to play</span>}
      {cards.map((c, i) => {
        const mid = (n - 1) / 2;
        const off = i - mid;
        const legal = !paused && restrict && legalCards.includes(c);
        const disabled = paused || (restrict && !legalCards.includes(c));
        const dragging = drag && drag.card === c;
        const ready = dragging && drag.dy <= -SWIPE_PLAY_PX;
        return (
          <div
            key={c}
            data-testid={`hand-slot-${c}`}
            className={`hand__slot ${selected === c ? 'hand__slot--sel' : ''} ${legal ? 'hand__slot--legal' : ''} ${dragging ? 'hand__slot--drag' : ''} ${ready ? 'hand__slot--ready' : ''}`}
            style={{ '--rot': `${angles[i]}deg`, '--dy': `${Math.round(off * off * 0.9)}px`, '--i': i, '--drag': dragging ? `${drag.dy}px` : '0px' }}
            onPointerDown={onDown(c)}
            onPointerMove={onMove}
            onPointerUp={onUp}
            onPointerCancel={onCancel}
          >
            <PlayingCard card={c} legal={legal} disabled={disabled} selected={selected === c} onClick={handle} enter />
          </div>
        );
      })}
    </div>
  );
}
