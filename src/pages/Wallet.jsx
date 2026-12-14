import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { PageHeader, StateBox } from '../components/common/Common';
import { CoinIcon, CoinStack } from '../components/art/Art';
import CoinChip from '../components/rewards/CoinChip';
import { fetchTransactions, fetchWallet, selectHasMoreTransactions, selectWallet } from '../features/wallet/walletSlice';

const TYPE_LABEL = {
  DAILY_CLAIM: 'Daily reward', ACHIEVEMENT: 'Achievement', GAME_WIN: 'Match rewards', GAME_ENTRY: 'Table entry', THEME_PURCHASE: 'Theme purchase',
  ADMIN_ADJUST: 'Adjustment', SIGNUP_BONUS: 'Welcome bonus', LEVEL_UP: 'Level up',
};

export default function Wallet() {
  const dispatch = useDispatch();
  const { balance, totalEarned, totalSpent, transactions, page, txLoading, error } = useSelector(selectWallet);
  const more = useSelector(selectHasMoreTransactions);
  useEffect(() => { dispatch(fetchWallet()); dispatch(fetchTransactions(1)); }, [dispatch]);
  return (
    <div>
      <PageHeader title="Wallet" />
      <div className="card-panel wallet-hero">
        <CoinStack size={72} count={5} />
        <div>
          <div className="muted">Your balance</div>
          <CoinChip to={null} />
          <div className="muted" style={{ marginTop: 4 }}>Earned {totalEarned} / Spent {totalSpent}</div>
        </div>
      </div>
      <h3 style={{ margin: '14px 2px 8px' }}>History</h3>
      <StateBox loading={txLoading && !transactions.length} error={error && !transactions.length ? error : null} empty={!transactions.length && !txLoading} emptyText="No transactions yet" onRetry={() => dispatch(fetchTransactions(1))}>
        <ul className="list card-panel tx-list" aria-label="Transactions">
          {transactions.map((t) => (
            <li key={t.id} className="list__item" data-testid="tx-row">
              <CoinIcon size={26} />
              <div className="list__main">
                <b>{TYPE_LABEL[t.type] || t.type}</b>
                <div className="muted">{new Date(t.createdAt).toLocaleString()}{t.note ? ` - ${t.note}` : ''}</div>
              </div>
              <div className="tx__amt">
                <span className={t.amount >= 0 ? 'tx--plus' : 'tx--minus'}>{t.amount >= 0 ? '+' : ''}{t.amount}</span>
                <small className="muted">{t.balanceAfter}</small>
              </div>
            </li>
          ))}
        </ul>
      </StateBox>
      {more && <button type="button" className="btn btn--ghost btn--block" disabled={txLoading} onClick={() => dispatch(fetchTransactions(page + 1))}>Load more</button>}
    </div>
  );
}
