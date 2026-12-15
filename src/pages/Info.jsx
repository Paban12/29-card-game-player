import { useDispatch, useSelector } from 'react-redux';
import { faBookOpen, faHeadset, faGear } from '@fortawesome/free-solid-svg-icons';
import { PageHeader } from '../components/common/Common';
import { selectSettings, updateSettings } from '../features/settings/settingsSlice';

export const SETTING_TOGGLES = [['sound', 'Sound effects'], ['animations', 'Animations'], ['showHints', 'Show legal-move hints']];
export const SUPPORT_EMAIL = 'support@example.com';

const RULES = [
  ['Players and teams', 'Four players sit in two teams. Partners sit opposite each other. Cards run J, 9, A, 10, K, Q, 8, 7 in strength order.'],
  ['Points', 'Jacks are worth 3 points, Nines 2, Aces and Tens 1. The other cards are worth nothing. There are 28 card points plus 1 for the last trick, so 29 in all.'],
  ['Dealing and bidding', 'Each player gets 4 cards first. Starting left of the dealer, each player bids at least 16 or passes. A bid is the number of points the team promises to win.'],
  ['Choosing trump', 'The highest bidder secretly picks a trump suit, then the rest of the cards are dealt. The trump is revealed when a player cannot follow suit and asks to see it.'],
  ['Playing tricks', 'You must follow the led suit if you can. The highest trump wins the trick, otherwise the highest card of the led suit. The winner leads next.'],
  ['Double and redouble', 'After the bid, the opposing team may double the stakes. The bidding team may then redouble. Each step doubles the game points won or lost.'],
  ['Marriage', 'Holding both King and Queen of trump lets you declare a marriage and changes the bid target by 4 for your team.'],
  ['Rounds and winning', 'There is no fixed number of rounds. Each team keeps a score on a card: red when it is 0 or above, black when it is below 0. The team that makes its contract wins game points (x2 doubled, x4 redoubled); a team that fails loses them. The first team to reach +6 wins the match, and so does a team whose opponents drop to -6. The match stops at once, with no extra round.'],
  ['7th card variant', 'In the 7th card variant the 7th card played stays hidden until the trump is revealed, which adds bluffing and risk to the contract.'],
  ['Joker variant', 'In the joker variant a chosen card is promoted as a joker, taking a high rank so it can win tricks. The table shows a badge when a variant is in play.'],
];

const FAQ = [
  ['How do I start a game?', 'Tap Play Now or Quick Play on Home. You can also create a private room and share the room code with friends.'],
  ['What happens if I lose connection?', 'You can rejoin a running game from the Continue your game card on Home. Robots may fill in for a short time.'],
  ['How do coins and XP work?', 'Winning matches, finishing daily missions and spinning the lucky wheel earn coins and XP. Level up to unlock new ranks.'],
  ['How do I change the table theme?', 'Open Themes from the menu and pick a theme. Cosmetics can be bought in the Store.'],
];

export function Rules() {
  return (
    <div className="nx-info" data-testid="rules-page">
      <PageHeader title="Game Rules" icon={faBookOpen} />
      {RULES.map(([h, p]) => (
        <section key={h} className="nx-panel nx-info__card"><h3>{h}</h3><p>{p}</p></section>
      ))}
    </div>
  );
}

export function Help() {
  return (
    <div className="nx-info" data-testid="help-page">
      <PageHeader title="Help & Support" icon={faHeadset} />
      {FAQ.map(([q, a]) => (
        <details key={q} className="nx-panel nx-info__card nx-faq"><summary>{q}</summary><p>{a}</p></details>
      ))}
      <section className="nx-panel nx-info__card">
        <h3>Contact us</h3>
        <p>Still stuck? Email <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a> and include your username.</p>
      </section>
    </div>
  );
}

export function Settings() {
  const dispatch = useDispatch();
  const settings = useSelector(selectSettings);
  return (
    <div className="nx-info" data-testid="settings-page">
      <PageHeader title="Settings" icon={faGear} />
      <section className="nx-panel nx-info__card">
        {SETTING_TOGGLES.map(([k, label]) => (
          <label key={k} className="row row--between" style={{ padding: '8px 0' }}>
            {label}
            <input type="checkbox" checked={!!settings[k]} onChange={(e) => dispatch(updateSettings({ [k]: e.target.checked }))} />
          </label>
        ))}
      </section>
    </div>
  );
}
