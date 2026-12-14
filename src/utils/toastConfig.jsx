import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faCircleCheck, faCircleInfo, faTriangleExclamation, faCircleXmark, faCoins, faTrophy, faRobot, faClone, faDoorOpen, faStar, faBell,
} from '@fortawesome/free-solid-svg-icons';

/** Single source of truth for the app's react-toastify look (styled in styles/design.scss under .game-toast). */
export const TOAST_ICONS = { success: '\u2714', info: '\u2660', warning: '\u2666', error: '\u2663', default: '\u2660' };

/** Game-specific toast kinds: icon, title and a CSS accent. Picked from options.kind or by message keywords. */
export const TOAST_KINDS = {
  coin: { icon: faCoins, title: 'Wallet', accent: '#fbbf24' },
  trophy: { icon: faTrophy, title: 'Achievement', accent: '#f5c542' },
  robot: { icon: faRobot, title: 'Robot', accent: '#7dd3fc' },
  cards: { icon: faClone, title: 'Table', accent: '#a78bfa' },
  exit: { icon: faDoorOpen, title: 'Table', accent: '#fb923c' },
  level: { icon: faStar, title: 'Level up', accent: '#f472b6' },
  bell: { icon: faBell, title: 'Notification', accent: '#7dd3fc' },
};
const TYPE_ICON = { success: faCircleCheck, info: faCircleInfo, warning: faTriangleExclamation, error: faCircleXmark, default: faCircleInfo };
const TYPE_TITLE = { success: 'Done', info: 'Heads up', warning: 'Careful', error: 'Something went wrong', default: 'Notice' };

const KEYWORDS = [
  ['trophy', /achievement|unlock|trophy|badge earned/i],
  ['level', /level[ -]?up|reached level|\bxp\b/i],
  ['coin', /wallet|coin|reward|bonus|refund|purchase|credited|balance|daily/i],
  ['robot', /robot|\bbot\b/i],
  ['exit', /left the table|you left|disconnect|reconnect|timed out|closed/i],
  ['cards', /trick|round|trump|bid|double|game (started|completed)|card/i],
];

/** Map a toast message (and type) to a kind key, or null when only the plain type look applies. */
export function toastKindFor(message, type) {
  if (typeof message !== 'string') return null;
  const hit = KEYWORDS.find(([, re]) => re.test(message));
  return hit ? hit[0] : null;
}

export function ToastIcon({ type, kind }) {
  const k = kind && TOAST_KINDS[kind];
  const t = type || 'default';
  return (
    <span className={`game-toast__icon game-toast__icon--${t} ${k ? `game-toast__icon--kind game-toast__icon--${kind}` : ''}`} aria-hidden="true" data-testid="toast-icon">
      {k || TYPE_ICON[t] ? <FontAwesomeIcon icon={k ? k.icon : TYPE_ICON[t]} /> : TOAST_ICONS[t] || TOAST_ICONS.default}
    </span>
  );
}

/** Title + message body. `title` defaults to the kind's / type's title. */
export function ToastBody({ title, message, kind, type }) {
  const k = kind && TOAST_KINDS[kind];
  return (
    <span className="game-toast__text">
      <b className="game-toast__title">{title || (k && k.title) || TYPE_TITLE[type] || TYPE_TITLE.default}</b>
      <span className="game-toast__msg">{message}</span>
    </span>
  );
}

const TYPES = { success: 'success', info: 'info', warn: 'warning', warning: 'warning', error: 'error' };

/**
 * Wrap toast.success/info/warn/error once so existing call sites (plain strings) get the rich layout:
 * a title + message body and a game-specific icon picked from `options.kind` or the message keywords.
 */
export function installToastEnhancer(toast) {
  if (!toast || toast.__gameEnhanced) return toast;
  Object.entries(TYPES).forEach(([method, type]) => {
    const original = toast[method];
    if (typeof original !== 'function') return;
    toast[method] = (content, options = {}) => {
      if (typeof content !== 'string') return original(content, options);
      const { kind: explicit, title, ...rest } = options || {};
      const kind = explicit || toastKindFor(content, type);
      return original(<ToastBody title={title} message={content} kind={kind} type={type} />, {
        icon: <ToastIcon type={type} kind={kind} />,
        className: `game-toast game-toast--${type}${kind ? ` game-toast--k-${kind}` : ''}`,
        ...rest,
      });
    };
  });
  Object.defineProperty(toast, '__gameEnhanced', { value: true });
  return toast;
}

export const toastContainerProps = {
  position: 'top-center',
  theme: 'dark',
  autoClose: 3000,
  limit: 3,
  newestOnTop: true,
  closeOnClick: true,
  pauseOnFocusLoss: false,
  className: 'game-toast-container',
  // Keep react-toastify's own classes (base, theme, close-on-click), then add ours.
  toastClassName: (ctx) => `${ctx?.defaultClassName || ''} game-toast game-toast--${ctx?.type || 'default'}`.trim(),
  progressClassName: 'game-toast__progress',
  icon: ToastIcon,
};
