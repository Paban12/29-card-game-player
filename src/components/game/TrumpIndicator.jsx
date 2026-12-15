import TrumpTwoCard from './TrumpTwoCard';

const normMult = (m) => ([1, 2, 4].includes(Number(m)) ? Number(m) : 1);

/** Centre of the score strip: VS, the contract (bid, declarer team) and a glowing x2 / x4 multiplier badge. */
export function ContractCenter({ contract = null, multiplier = 1 }) {
  const mult = normMult(multiplier);
  return (
    <div className={`vs-box vs-box--x${mult}`} data-testid="contract-center">
      <span className="vs-box__vs" aria-hidden="true">VS</span>
      {contract ? (
        <span className="trump-ind__contract vs-box__contract" data-testid="trump-contract">
          Bid <b>{contract.amount}</b>
          {contract.adjustedBid !== undefined && contract.adjustedBid !== contract.amount && <b data-testid="contract-adjusted"> {'->'} {contract.adjustedBid}</b>}
          <span>Team {contract.teamId}</span>
        </span>
      ) : (
        <span className="vs-box__none">No bid</span>
      )}
      <span className={`badge badge--mult mult-${mult} vs-box__mult`} data-testid="trump-multiplier" aria-label={`Stakes multiplier x${mult}`}>x{mult}</span>
    </div>
  );
}

/** Trump TWO card; with `showMeta` (default) also the multiplier badge and contract beside it. */
export default function TrumpIndicator({ trump, contract = null, multiplier = 1, showMeta = true }) {
  const t = trump || {};
  const suit = t.selected && t.suit ? t.suit : null;
  const mult = normMult(multiplier);
  return (
    <div className="trump-ind" data-testid={suit ? 'trump-suit' : 'trump-hidden'}>
      <TrumpTwoCard suit={suit} revealed={!!t.revealed} unset={!t.selected} />
      {showMeta && (
        <div className="trump-ind__meta">
          <span className={`badge badge--mult mult-${mult}`} data-testid="trump-multiplier" aria-label={`Stakes multiplier x${mult}`}>x{mult}</span>
          {contract && (
            <span className="trump-ind__contract" data-testid="trump-contract">
              Bid <b>{contract.amount}</b>
              <span>Team {contract.teamId}</span>
            </span>
          )}
        </div>
      )}
    </div>
  );
}
