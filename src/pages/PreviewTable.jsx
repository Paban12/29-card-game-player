import { useMemo, useState } from 'react';
import GameTable from '../components/game/GameTable';
import PlayerHand from '../components/game/PlayerHand';
import TeamScoreboard from '../components/game/TeamScoreboard';
import TrumpIndicator from '../components/game/TrumpIndicator';
import PairBadge from '../components/game/PairBadge';
import GameStatus, { phaseLabel } from '../components/game/GameStatus';
import PlayerAvatar from '../components/game/PlayerAvatar';
import TrumpSelectPopup from '../components/game/TrumpSelectPopup';
import JokerPickPopup from '../components/game/JokerPickPopup';
import SeventhCardIndicator, { SeventhCardPickPopup } from '../components/game/SeventhCardPopup';
import { VariantBadge, JokerStatusChip } from '../components/game/VariantBadge';
import { BACK_DESIGNS, FACE_STYLES, SUIT_SCHEMES, backVars, faceStyle, suitVars } from '../utils/cosmetics';
import { DEFAULT_THEME_KEY, FALLBACK_THEMES, findTheme, themeVars } from '../utils/themes';

/** Demo-only table with sample data. No backend or login needed. Open /preview/table. */
const PLAYERS = [
  { seat: 0, team: 'A', userId: 'me', username: 'You', avatar: 'avatar-1', level: 7, isRobot: false, connected: true, cardCount: 6 },
  { seat: 1, team: 'B', userId: 'r1', username: 'Bot Meera', avatar: 'robot-2', cardBack: 'mandala', isRobot: true, connected: true, cardCount: 6 },
  { seat: 2, team: 'A', userId: 'u2', username: 'Alice', avatar: 'avatar-3', cardBack: 'neon-grid', level: 12, isRobot: false, connected: true, cardCount: 6 },
  { seat: 3, team: 'B', userId: 'r2', username: 'Bot Ravi', avatar: 'robot-3', isRobot: true, connected: false, cardCount: 5 },
];
const HAND = ['JH', '9H', 'AS', '10S', 'KD', 'QC'];

export default function PreviewTable() {
  const [score, setScore] = useState({ A: 3, B: -2 });
  const [revealed, setRevealed] = useState(false);
  const [mult, setMult] = useState(2);
  const [selected, setSelected] = useState(null);
  const [themeKey, setThemeKey] = useState(DEFAULT_THEME_KEY);
  const [cos, setCos] = useState({ back: 'ocean-blue', face: 'classic', suits: 'classic-2' });
  const [variant, setVariant] = useState('STANDARD'); // STANDARD | SEVENTH_CARD | JOKER
  const [popup, setPopup] = useState(null); // null | 'trump' | 'joker'
  const [pick, setPick] = useState({ canPick: true, status: 'OPEN', pickedSlot: null, hit: null, joker: null, swappedCard: null });
  const [flip, setFlip] = useState(false);
  const [seventhPick, setSeventhPick] = useState({ enabled: true, phase: 'PICK', slots: 4, canPick: true, pickedSlot: null, selected: false });
  const [asOther, setAsOther] = useState(false);
  const [jokerInHand, setJokerInHand] = useState(false);
  const [jokerInTrick, setJokerInTrick] = useState(false);
  const [pairShown, setPairShown] = useState(false);
  const theme = findTheme(themeKey);
  const deadline = useMemo(() => new Date(Date.now() + 25000).toISOString(), []);

  const game = {
    gameId: 'preview', phase: 'GAME_PLAYING', mySeat: 0, myTeam: 'A', players: PLAYERS,
    dealerSeat: 3, currentTurnSeat: 0, turnDeadline: deadline, trickNumber: 3,
    bidding: { highestBidderSeat: 2, currentBid: 19 },
    currentTrick: { leadSeat: 1, plays: [{ seat: 1, card: '7H' }, { seat: 2, card: 'AH' }, { seat: 3, card: '8H' }] },
    lastTrick: { winnerSeat: 2, plays: [{ seat: 0, card: '7S' }, { seat: 1, card: 'KS' }, { seat: 2, card: 'JS' }, { seat: 3, card: '8S' }] },
  };
  const trump = { selected: true, suit: revealed ? 'D' : null, revealed };
  const rules = { variant, seventhCardMode: variant === 'SEVENTH_CARD', jokerMode: variant === 'JOKER', jokerCount: 1, jokerPoints: 0, hiddenTrump: true };
  const seventh = { enabled: variant === 'SEVENTH_CARD', selected: variant === 'SEVENTH_CARD', status: revealed ? 'REVEALED' : 'HIDDEN', revealed, card: '10D', suit: 'D' };
  const jokerStatus = { enabled: variant === 'JOKER', played: jokerInTrick ? [{ seat: 3, card: 'JK1', trickNumber: 3 }] : [], inMyHand: jokerInHand ? 1 : 0 };
  const hand = jokerInHand ? ['JK1', ...HAND.slice(0, 5)] : HAND;
  if (jokerInTrick) game.currentTrick = { leadSeat: 1, plays: [...game.currentTrick.plays.slice(0, 2), { seat: 3, card: 'JK1' }] };

  return (
    <div className="game" data-testid="preview-table" data-table-theme={theme.key} data-card-face={faceStyle(cos.face)} style={{ ...themeVars(theme), ...backVars(cos.back), ...suitVars(cos.suits) }}>
      <div className="game__top">
        <div className="game__title"><b>Round 3/6</b><span className="game__phase">{phaseLabel(game.phase)}</span><VariantBadge rules={rules} /></div>
        <div className="game__tools" style={{ gap: 6, flexWrap: 'wrap' }}>
          <button type="button" className="btn btn--sm" onClick={() => setScore((s) => ({ A: s.A + 1, B: s.B - 1 }))}>A +1</button>
          <button type="button" className="btn btn--sm" onClick={() => setScore((s) => ({ A: s.A - 1, B: s.B + 1 }))}>B +1</button>
          <button type="button" className="btn btn--sm" onClick={() => setRevealed((r) => !r)}>{revealed ? 'Hide trump' : 'Reveal trump'}</button>
          <button type="button" className="btn btn--sm" onClick={() => setMult((m) => (m === 4 ? 1 : m * 2))}>x{mult}</button>
          <button type="button" className="btn btn--sm" data-testid="toggle-variant" onClick={() => setVariant((v) => (v === 'STANDARD' ? 'SEVENTH_CARD' : v === 'SEVENTH_CARD' ? 'JOKER' : 'STANDARD'))}>Variant: {variant}</button>
          <button type="button" className="btn btn--sm" data-testid="toggle-trump-popup" onClick={() => setPopup('trump')}>Trump popup</button>
          <button type="button" className="btn btn--sm" data-testid="toggle-seventh-popup" onClick={() => { setSeventhPick({ enabled: true, phase: 'PICK', slots: 4, canPick: !asOther, pickedSlot: null, selected: false }); setPopup('seventh'); }}>7th card pick</button>
          <button type="button" className="btn btn--sm" data-testid="toggle-seventh-other" onClick={() => setAsOther((o) => !o)}>{asOther ? 'View: other player' : 'View: declarer'}</button>
          <button type="button" className="btn btn--sm" data-testid="toggle-joker-popup" onClick={() => { setPick({ canPick: true, status: 'OPEN', pickedSlot: null, hit: null, joker: null, swappedCard: null }); setPopup('joker'); }}>Joker pick</button>
          <button type="button" className="btn btn--sm" data-testid="toggle-joker-hand" onClick={() => setJokerInHand((j) => !j)}>Joker in hand</button>
          <button type="button" className="btn btn--sm" data-testid="toggle-joker-trick" onClick={() => setJokerInTrick((j) => !j)}>Joker in trick</button>
          <button type="button" className="btn btn--sm" data-testid="toggle-pair" onClick={() => setPairShown((p) => !p)}>{pairShown ? 'Hide pair badge' : 'Show pair badge'}</button>
          <button type="button" className="btn btn--sm" data-testid="toggle-flip" onClick={() => { setRevealed(true); setFlip(true); }}>Flip 7th card</button>
        </div>
      </div>
      <div className="theme-switcher" role="radiogroup" aria-label="Table theme" data-testid="theme-switcher">
        {FALLBACK_THEMES.map((t) => (
          <button key={t.key} type="button" role="radio" aria-checked={t.key === themeKey} data-testid={`switch-${t.key}`} onClick={() => setThemeKey(t.key)}>
            <span className="theme-switcher__dot" style={{ background: t.felt.base, borderColor: t.rim.highlight }} />
            {t.name}
          </button>
        ))}
      </div>
      <div className="theme-switcher cosmetic-switcher" data-testid="cosmetic-switcher">
        {[['back', 'Card back', Object.keys(BACK_DESIGNS)], ['face', 'Card face', Object.keys(FACE_STYLES)], ['suits', 'Suit colours', Object.keys(SUIT_SCHEMES)]].map(([k, label, keys]) => (
          <label key={k} className="cosmetic-switcher__field">{label}
            <select value={cos[k]} onChange={(e) => setCos((c) => ({ ...c, [k]: e.target.value }))}>{keys.map((x) => <option key={x} value={x}>{x}</option>)}</select>
          </label>
        ))}
      </div>
      <div className="game__scorebar">
        <TeamScoreboard scores={{ A: { points: 9, tricks: 2 }, B: { points: 4, tricks: 0 } }} matchScore={score} myTeam="A" round={3} totalRounds={6} multiplier={mult} showRound={false} />
        <TrumpIndicator trump={trump} contract={{ amount: 19, teamId: 'A' }} multiplier={mult} />
        <SeventhCardIndicator seventh={seventh} flipping={flip} onFlipEnd={() => setFlip(false)} />
        <JokerStatusChip jokerStatus={jokerStatus} rules={rules} />
      </div>
      {pairShown && <PairBadge myTeam="A" pair={{ hasTrumpPair: true, pairOwnerTeam: 'A', trumpSuit: 'D', originalBid: 20, pairAdjustment: -4, adjustedBid: 16 }} />}
      <div className="game__body">
        <GameTable game={game} deadline={deadline} />
      </div>
      <div className="game__bottom">
        <div className="row" style={{ justifyContent: 'center', gap: 8 }}>
          <PlayerAvatar player={PLAYERS[0]} size={28} />
          <GameStatus phase={game.phase} turnPlayer={PLAYERS[0]} isMyTurn trickNumber={3} />
        </div>
        <PlayerHand cards={hand} legalCards={jokerInHand ? ['JK1', 'JH', '9H'] : ['JH', '9H']} myTurn canPlay selected={selected} onSelect={setSelected} onPlay={() => setSelected(null)} />
      </div>
      {popup === 'trump' && (
        <TrumpSelectPopup hand={HAND.slice(0, 4)} seventhEnabled={variant === 'SEVENTH_CARD'} onSelect={() => setPopup(null)} onSeventh={() => setPopup(null)} />
      )}
      {popup === 'seventh' && (
        <SeventhCardPickPopup
          seventh={seventhPick}
          phase="SEVENTH_CARD_PICK"
          onPick={(slot) => {
            setSeventhPick({ enabled: true, phase: 'DONE', slots: 0, canPick: false, pickedSlot: slot, selected: true, status: 'HIDDEN', card: '10D', suit: 'D' });
            setTimeout(() => setPopup(null), 2200);
          }}
        />
      )}
      {popup === 'joker' && (
        <JokerPickPopup
          jokerPick={pick}
          onPick={(slot) => { setPick({ canPick: false, status: 'DONE', pickedSlot: slot, hit: slot % 2 === 0, joker: 'JK1', swappedCard: '7D' }); setTimeout(() => setPopup(null), 1600); }}
        />
      )}
    </div>
  );
}
