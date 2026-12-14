import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { PageHeader } from '../components/common/Common';
import ThemePicker from '../components/rewards/ThemePicker';
import CoinChip from '../components/rewards/CoinChip';
import { fetchThemes, selectThemes } from '../features/themes/themesSlice';
import { fetchWallet } from '../features/wallet/walletSlice';

export default function Themes() {
  const dispatch = useDispatch();
  const { error, loading } = useSelector(selectThemes);
  useEffect(() => { dispatch(fetchThemes()); dispatch(fetchWallet()); }, [dispatch]);
  return (
    <div>
      <PageHeader title="Table themes" />
      <div className="row row--between" style={{ marginBottom: 10 }}>
        <span className="muted">Pick the felt, rim and card backs for your table.</span>
        <CoinChip />
      </div>
      {error && <div className="error-text" role="alert">{error}</div>}
      {loading && <div className="muted">Loading...</div>}
      <ThemePicker />
    </div>
  );
}
