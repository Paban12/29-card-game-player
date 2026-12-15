import { createSlice } from '@reduxjs/toolkit';
import { gameStateReceived, gameEventReceived, pairFields } from '../game/gameSlice';

const emptyScores = () => ({ A: { points: 0, tricks: 0 }, B: { points: 0, tricks: 0 } });

const initialState = {
  scores: emptyScores(),
  contract: null,
  // cumulative game points over the whole match (can be negative)
  matchScore: { A: 0, B: 0, target: 6 },
  // red = game points won, black = game points lost, per team; the match ends at net +winTarget (or the other team at -winTarget)
  redBlack: { A: { red: 0, black: 0 }, B: { red: 0, black: 0 } },
  winTarget: 6,
  round: 1,
  totalRounds: null,
  multiplier: 1,
  roundResults: [],
  trickNumber: 0,
  myTeam: null,
};

const scoreSlice = createSlice({
  name: 'score',
  initialState,
  reducers: {
    resetScore: () => initialState,
  },
  extraReducers: (b) => {
    b.addCase(gameStateReceived, (s, { payload }) => {
      if (!payload?.phase) return;
      if (payload.scores) s.scores = payload.scores;
      s.contract = payload.contract || null;
      if (payload.matchScore) s.matchScore = payload.matchScore;
      if (payload.round) s.round = payload.round;
      s.totalRounds = payload.totalRounds ?? null;
      if (payload.winTarget) s.winTarget = payload.winTarget;
      if (payload.redBlack) s.redBlack = payload.redBlack;
      s.multiplier = payload.multiplier ?? payload.doubling?.multiplier ?? 1;
      if (Array.isArray(payload.roundResults)) s.roundResults = payload.roundResults;
      s.trickNumber = payload.trickNumber ?? s.trickNumber;
      s.myTeam = payload.myTeam ?? s.myTeam;
    });
    b.addCase(gameEventReceived, (s, { payload }) => {
      const { type, data = {} } = payload || {};
      if (type === 'scoreUpdated') {
        if (data.scores) s.scores = data.scores;
        if (data.matchScore) s.matchScore = { ...s.matchScore, ...data.matchScore };
        if (data.redBlack) s.redBlack = data.redBlack;
      } else if (type === 'doubleUpdated') {
        if (data.multiplier) s.multiplier = data.multiplier;
      } else if (type === 'pairDeclared') {
        if (s.contract) s.contract = { ...s.contract, originalBid: data.originalBid, pairAdjustment: data.pairAdjustment, adjustedBid: data.adjustedBid };
      } else if (type === 'roundStarted') {
        s.round = data.round ?? data.roundNumber ?? s.round;
        s.totalRounds = data.totalRounds ?? null;
        s.multiplier = 1;
        s.contract = null;
        s.scores = emptyScores();
        s.trickNumber = 0;
      } else if (type === 'roundCompleted') {
        if (data.matchScore) s.matchScore = { ...s.matchScore, ...data.matchScore };
        if (data.redBlack) s.redBlack = data.redBlack;
        if (data.winTarget) s.winTarget = data.winTarget;
        if (data.teamPoints) {
          s.scores = { A: { ...s.scores.A, points: data.teamPoints.A }, B: { ...s.scores.B, points: data.teamPoints.B } };
        }
        const entry = {
          round: data.round,
          declarerTeam: data.declarerTeam,
          bid: data.bid,
          teamPoints: data.teamPoints,
          success: data.success,
          multiplier: data.multiplier ?? 1,
          gamePointsDelta: data.gamePointsDelta,
          matchScore: data.matchScore,
          ...pairFields(data),
        };
        s.roundResults = [...s.roundResults.filter((r) => r.round !== entry.round), entry];
      }
    });
  },
});

export const { resetScore } = scoreSlice.actions;
export const selectScore = (s) => s.score;
/** Team score: selectTeamScore(state, 'A') or the player's own team when omitted. */
export const selectTeamScore = (s, team) => s.score.scores[team || s.score.myTeam || 'A'];

export default scoreSlice.reducer;
