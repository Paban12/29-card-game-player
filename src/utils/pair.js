/** Trump pair helpers: the bidding team's target is the adjusted bid once a pair was declared. */
export const targetBid = (contract) => Number(contract?.adjustedBid ?? contract?.amount) || null;
export const originalBidOf = (contract) => Number(contract?.originalBid ?? contract?.amount) || null;
export const signedAdj = (n) => (n > 0 ? `+${n}` : `${n ?? 0}`);
