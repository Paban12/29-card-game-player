import { playSound, setSoundEnabled } from '../utils/sound';

const myTeamOf = (g) => g?.myTeam ?? (Number.isInteger(g?.mySeat) ? (g.mySeat % 2 === 0 ? 'A' : 'B') : null);
const teamOfSeat = (s) => (s % 2 === 0 ? 'A' : 'B');

/** Picks a sound for a game socket event. Exported for tests. */
export function soundForGameEvent(evt, game) {
  const { type, data = {} } = evt || {};
  const mySeat = game?.mySeat;
  switch (type) {
    case 'cardPlayed': return 'card';
    case 'trickCompleted': return Number.isInteger(data.winnerSeat) && myTeamOf(game) === teamOfSeat(data.winnerSeat) ? 'trickWin' : 'trickLose';
    case 'bidUpdated': return data.action === 'PASS' || data.action === 'pass' ? 'pass' : 'bid';
    case 'trumpSelected':
    case 'trumpRevealed': return 'trump';
    case 'doubleUpdated': return 'double';
    case 'roundStarted': return 'deal';
    case 'roundCompleted': {
      const delta = data.gamePointsDelta ?? null;
      const declarer = data.declarerTeam;
      const mine = myTeamOf(game);
      if (data.success === undefined || !declarer || !mine) return 'coin';
      const weWon = declarer === mine ? !!data.success : !data.success;
      return weWon || (delta && delta[mine] > 0) ? 'win' : 'lose';
    }
    case 'turnChanged': {
      const seat = data.seat ?? data.currentTurnSeat;
      return seat !== undefined && seat === mySeat ? 'myTurn' : null;
    }
    default: return null;
  }
}

/** Plays sound effects for game events, rewards and errors, honouring the Sound effects setting. */
export const soundMiddleware = (store) => (next) => (action) => {
  const before = store.getState();
  const result = next(action);
  const state = store.getState();
  setSoundEnabled(state.settings?.sound !== false);
  if (state.settings?.sound === false) return result;
  const t = action && action.type;
  if (typeof t !== 'string') return result;
  if (t === 'game/gameEventReceived') {
    const s = soundForGameEvent(action.payload, state.game?.data || before.game?.data);
    if (s) playSound(s);
  } else if (/^(achievements\/claim|missions\/claim|missions\/spin|rewards\/claimDaily|store\/buy|themes\/buy)\/fulfilled$/.test(t)) {
    playSound('coin');
  } else if (/^(cards\/playCard|bidding\/placeBid|bidding\/passBid|trump\/select)\/rejected$/.test(t)) {
    playSound('error');
  }
  return result;
};
