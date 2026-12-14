/** Adapters from the real backend payloads to the shapes the UI components use. */

/** Backend user: {id, username, email, profile:{displayName, avatar, level, xp}}. UI reads displayName/avatar flat. */
export function flattenUser(u) {
  if (!u || typeof u !== 'object') return u;
  const { profile, ...rest } = u;
  if (!profile) return u;
  return { ...profile, ...rest, profile };
}

/** Backend notification: {id,title,body,readAt,createdAt,data}. UI reads message/read. */
export function normalizeNotification(n) {
  if (!n || typeof n !== 'object') return n;
  return { ...n, message: n.message ?? n.body ?? '', read: n.read ?? Boolean(n.readAt) };
}

/** Leaderboard row: {rank,userId,username,displayName,avatar,gamesWon,...} -> adds id and wins. */
export function normalizeLeaderRow(p) {
  if (!p || typeof p !== 'object') return p;
  return { ...p, id: p.id ?? p.userId, wins: p.wins ?? p.gamesWon ?? 0 };
}

/** History row: {gameId,seat,team,status,startedAt,endedAt,result:{winnerTeam,scoreA,scoreB,won}}. */
export function normalizeHistoryRow(h) {
  if (!h || typeof h !== 'object') return h;
  const won = h.won ?? h.result?.won;
  return { ...h, id: h.id ?? h.gameId, won, finishedAt: h.finishedAt ?? h.endedAt };
}

/** Stats: {gamesPlayed,gamesWon,gamesLost,winRate,totalPoints,...}. */
export function normalizeStats(s) {
  if (!s || typeof s !== 'object') return s;
  return {
    ...s,
    matches: s.matches ?? s.gamesPlayed ?? 0,
    won: s.won ?? s.gamesWon ?? 0,
    lost: s.lost ?? s.gamesLost ?? 0,
  };
}

/**
 * Game result from REST (/games/:id/result: {winnerTeam,draw,scoreA,scoreB,matchScore,rounds:[roundResult],roundResults,roundsPlayed,details,players})
 * or from the socket gameCompleted event ({winnerTeam,draw,matchScore,rounds,result}). Idempotent.
 * `rounds` is an array of per-round results; `roundsPlayed` is the count (a legacy numeric `rounds` is tolerated).
 */
export function normalizeResult(r, meId) {
  if (!r || typeof r !== 'object') return r;
  if (r.scores && r.matchScore && Array.isArray(r.rounds)) return r;
  const detail = r.rounds_detail || r.details?.rounds_detail || [];
  const roundList = Array.isArray(r.rounds) ? r.rounds : Array.isArray(r.roundResults) ? r.roundResults : [];
  const rounds = roundList.length ? roundList : detail;
  const last = rounds[rounds.length - 1] || detail[detail.length - 1];
  const tp = last?.teamPoints;
  const me = meId && Array.isArray(r.players) ? r.players.find((p) => p.userId === meId) : null;
  const matchScore = r.matchScore || (r.scoreA !== undefined ? { A: r.scoreA, B: r.scoreB } : last?.matchScore);
  const roundsPlayed = r.roundsPlayed ?? (typeof r.rounds === 'number' ? r.rounds : rounds.length);
  return {
    ...r,
    rounds,
    roundsPlayed,
    scores: r.scores || (tp ? { A: { points: tp.A }, B: { points: tp.B } } : undefined),
    matchScore,
    draw: r.draw ?? (r.winnerTeam == null && !!matchScore && matchScore.A === matchScore.B && rounds.length > 0),
    contract: r.contract || (last ? { amount: last.contractAmount ?? last.bid } : undefined),
    contractMade: r.contractMade ?? last?.made ?? last?.success,
    myTeam: r.myTeam || me?.team,
  };
}