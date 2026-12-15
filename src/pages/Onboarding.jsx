import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { updateSettings } from '../features/settings/settingsSlice';
import { useAnimationsEnabled } from '../utils/useAnimations';
import { RobotScene, TrumpScene, PartnerScene, PointsScene, MatchScene } from '../components/art/OnboardScenes';

export const AUTO_MS = 4000;
export const RESUME_MS = 4000;

export const SLIDES = [
  { id: 'partner', lead: 'Play with a', hi: 'Partner', d: 'Four players, two teams. Your partner sits opposite you.', Scene: PartnerScene },
  { id: 'points', lead: 'Know your', hi: 'Card Points', d: 'Jack 3, Nine 2, Ace 1, Ten 1. All 28 points plus the last trick make 29.', Scene: PointsScene },
  { id: 'trump', lead: 'Bid and pick a', hi: 'Hidden Trump', d: 'Win the bid, secretly choose trump, then lead your team to victory.', Scene: TrumpScene },
  { id: 'rounds', lead: 'Win a', hi: 'First to +6', d: 'Play rounds until a team reaches +6 on its red score. Double or redouble to win faster.', Scene: MatchScene },
  { id: 'table', lead: 'Never wait for a', hi: 'Table', d: 'Robots fill empty seats so a game always starts.', Scene: RobotScene },
];

function Laurel({ flip }) {
  return (
    <svg className={`ob__laurel ${flip ? 'ob__laurel--flip' : ''}`} viewBox="0 0 40 56" aria-hidden="true">
      <g fill="#e8b93a">
        <path d="M30 52 C14 46 6 32 8 6" stroke="#e8b93a" strokeWidth="2" fill="none" />
        {[[11, 12, -30], [9, 21, -20], [10, 30, -10], [13, 38, 0], [19, 45, 10]].map(([x, y, r], i) => (
          <ellipse key={i} cx={x} cy={y} rx="3.2" ry="7" transform={`rotate(${r} ${x} ${y})`} />
        ))}
        {[[17, 10, 40], [17, 20, 50], [19, 29, 55], [23, 37, 60]].map(([x, y, r], i) => (
          <ellipse key={`b${i}`} cx={x} cy={y} rx="2.6" ry="5.5" transform={`rotate(${r} ${x} ${y})`} opacity=".85" />
        ))}
      </g>
    </svg>
  );
}

function Divider() {
  return (
    <div className="ob__divider" aria-hidden="true">
      <i /><svg viewBox="0 0 24 24" width="20" height="20"><path d="M12 2c3 4 8 6 8 11a4.5 4.5 0 0 1-7 3.7c.2 2.3 1 3.7 2.5 5.3h-7c1.5-1.6 2.3-3 2.5-5.3A4.5 4.5 0 0 1 4 13c0-5 5-7 8-11z" fill="#f2c13b" /></svg><i />
    </div>
  );
}

const BG = [
  { g: String.fromCharCode(9824), left: '8%', top: '14%', fontSize: 34, animationDelay: '0s' },
  { g: String.fromCharCode(9829), left: '86%', top: '30%', fontSize: 28, animationDelay: '-2s' },
  { g: String.fromCharCode(9827), left: '14%', top: '62%', fontSize: 30, animationDelay: '-4s' },
  { g: String.fromCharCode(9830), left: '80%', top: '70%', fontSize: 36, animationDelay: '-1s' },
  { g: String.fromCharCode(9824), left: '50%', top: '8%', fontSize: 22, animationDelay: '-3s' },
  { g: String.fromCharCode(9829), left: '34%', top: '80%', fontSize: 24, animationDelay: '-5s' },
];

export default function Onboarding() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const animate = useAnimationsEnabled();
  const trackRef = useRef(null);
  const pausedUntil = useRef(0);
  const [i, setI] = useState(0);
  const iRef = useRef(0);
  const last = i === SLIDES.length - 1;

  const finish = useCallback(() => {
    dispatch(updateSettings({ onboarded: true }));
    navigate('/login', { replace: true });
  }, [dispatch, navigate]);

  const goTo = useCallback((k, smooth = true) => {
    const el = trackRef.current;
    iRef.current = k;
    setI(k);
    if (el && typeof el.scrollTo === 'function') el.scrollTo({ left: k * el.clientWidth, behavior: smooth && animate ? 'smooth' : 'auto' });
  }, [animate]);

  // Manual swipe: keep the dot in step with the scroll position.
  const onScroll = () => {
    const el = trackRef.current;
    if (!el || !el.clientWidth) return;
    const k = Math.max(0, Math.min(SLIDES.length - 1, Math.round(el.scrollLeft / el.clientWidth)));
    if (k !== iRef.current) { iRef.current = k; setI(k); }
  };

  const hold = () => { pausedUntil.current = Date.now() + RESUME_MS; };

  // Auto scroll: advance every few seconds, loop back to the first slide.
  useEffect(() => {
    const t = setInterval(() => {
      if (Date.now() < pausedUntil.current) return;
      goTo((iRef.current + 1) % SLIDES.length);
    }, AUTO_MS);
    return () => clearInterval(t);
  }, [goTo]);

  const onKey = (e) => {
    if (e.key === 'ArrowRight') { hold(); goTo(Math.min(SLIDES.length - 1, iRef.current + 1)); }
    if (e.key === 'ArrowLeft') { hold(); goTo(Math.max(0, iRef.current - 1)); }
  };

  return (
    <div className={`ob ${animate ? '' : 'ob--still'}`} data-testid="onboarding" onKeyDown={onKey}>
      <div className="ob__card">
        <div className="ob__bg" aria-hidden="true">{BG.map((b, k) => <i key={k} style={b}>{b.g}</i>)}</div>
        <div className="ob__glow" aria-hidden="true" />
        <div className="ob__ember" aria-hidden="true" />
        <svg className="ob__ribbon" viewBox="0 0 160 110" aria-hidden="true">
          <path d="M0 0 H120 C90 20 70 50 0 100 Z" fill="url(#obRib)" />
          <path d="M0 0 H150 C110 30 80 70 0 108" fill="none" stroke="#f2c13b" strokeWidth="2" opacity=".8" />
          <defs><linearGradient id="obRib" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ffe083" /><stop offset=".6" stopColor="#e9b52f" /><stop offset="1" stopColor="#a4700f" /></linearGradient></defs>
        </svg>
        {!last && (
          <button type="button" className="ob__skip" onClick={finish} data-testid="ob-skip">Skip <span aria-hidden="true">&rsaquo;</span></button>
        )}
        <div
          className="ob__track"
          ref={trackRef}
          onScroll={onScroll}
          onPointerDown={hold}
          onTouchStart={hold}
          onWheel={hold}
          role="group"
          aria-roledescription="carousel"
          aria-label="Welcome slides"
          tabIndex={0}
        >
          {SLIDES.map((s, k) => (
            <section key={s.id} className={`ob__slide ${k === i ? 'is-active' : ''}`} aria-roledescription="slide" aria-label={`${k + 1} of ${SLIDES.length}`} data-testid={`ob-slide-${k}`}>
              <div className="ob__art"><s.Scene /></div>
              <h2 className="ob__title">
                <Laurel /><span><span className="ob__lead">{s.lead}</span><b>{s.hi}</b></span><Laurel flip />
              </h2>
              <Divider />
              <p className="ob__desc">{s.d}</p>
            </section>
          ))}
        </div>
        <div className="ob__dots" role="tablist" aria-label={`Slide ${i + 1} of ${SLIDES.length}`}>
          {SLIDES.map((s, k) => (
            <button key={s.id} type="button" role="tab" aria-selected={k === i} aria-label={`Go to slide ${k + 1}`} className={k === i ? 'on' : ''} onClick={() => { hold(); goTo(k); }} />
          ))}
        </div>
        <div className="ob__cta">
          {last && (
            <button type="button" className="ob__start" onClick={finish} data-testid="ob-start">Get Started <span aria-hidden="true">&rsaquo;</span></button>
          )}
        </div>
        <svg className="ob__wave" viewBox="0 0 400 60" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 50 C90 10 200 70 400 14" fill="none" stroke="#f2c13b" strokeWidth="2.5" opacity=".9" />
          <path d="M0 58 C120 24 230 66 400 28" fill="none" stroke="#f2c13b" strokeWidth="1.2" opacity=".5" />
        </svg>
      </div>
    </div>
  );
}





