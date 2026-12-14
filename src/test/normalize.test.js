import { describe, it, expect } from 'vitest';
import {
  flattenUser, normalizeHistoryRow, normalizeLeaderRow, normalizeNotification, normalizeResult, normalizeStats,
} from '../utils/normalize';

// Fixtures are copied from real backend responses (see scripts/probe-*.js).
describe('backend payload adapters', () => {
  it('flattens user.profile', () => {
    const u = flattenUser({ id: 'u1', username: 'alice', profile: { displayName: 'Alice', avatar: 'avatar-1', level: 1 } });
    expect(u).toMatchObject({ id: 'u1', displayName: 'Alice', avatar: 'avatar-1', level: 1 });
    expect(flattenUser({ id: 'x' })).toEqual({ id: 'x' });
  });

  it('maps notification body/readAt', () => {
    const n = normalizeNotification({ id: 'n1', title: 'Match finished', body: 'Final score A 0 - B 1', readAt: null });
    expect(n.message).toBe('Final score A 0 - B 1');
    expect(n.read).toBe(false);
    expect(normalizeNotification({ id: 'n2', readAt: '2026-01-01' }).read).toBe(true);
  });

  it('maps leaderboard rows, history rows and stats', () => {
    expect(normalizeLeaderRow({ rank: 1, userId: 'u1', gamesWon: 3 })).toMatchObject({ id: 'u1', wins: 3 });
    const h = normalizeHistoryRow({ gameId: 'g1', endedAt: '2026-12-12T14:34:33Z', result: { won: true } });
    expect(h).toMatchObject({ id: 'g1', won: true, finishedAt: '2026-12-12T14:34:33Z' });
    expect(normalizeStats({ gamesPlayed: 4, gamesWon: 3, gamesLost: 1 })).toMatchObject({ matches: 4, won: 3, lost: 1 });
  });

  it('normalizes REST and socket results', () => {
    const detail = [{ round: 1, winnerTeam: 'B', made: false, contractAmount: 19, teamPoints: { A: 16, B: 13 } }];
    const rest = normalizeResult({
      winnerTeam: 'B', scoreA: -1, scoreB: 0, rounds: 1, details: { rounds_detail: detail },
      players: [{ seat: 0, team: 'A', userId: 'me' }],
    }, 'me');
    expect(rest.scores.A.points).toBe(16);
    expect(rest.matchScore).toEqual({ A: -1, B: 0 });
    expect(rest.contract.amount).toBe(19);
    expect(rest.contractMade).toBe(false);
    expect(rest.myTeam).toBe('A');
    const sock = normalizeResult({ winnerTeam: 'B', scoreA: 0, scoreB: 1, rounds_detail: detail });
    expect(sock.matchScore).toEqual({ A: 0, B: 1 });
    expect(normalizeResult(sock)).toBe(sock); // idempotent
  });
});
