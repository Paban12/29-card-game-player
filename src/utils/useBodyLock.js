import { useEffect } from 'react';

let locks = 0;

const modalOpen = () => typeof document !== 'undefined' && !!document.querySelector('[aria-modal="true"]');

/** Locks page scroll (body.modal-open) while a modal is open. Counted, so stacked modals unlock together. */
export function useBodyLock(active = true) {
  useEffect(() => {
    if (!active) return undefined;
    locks += 1;
    document.body.classList.add('modal-open');
    return () => {
      locks = Math.max(0, locks - 1);
      if (locks === 0) document.body.classList.remove('modal-open');
    };
  }, [active]);
}

/**
 * Safety net: drops a lock that outlived its modal (route change, leaving a game, a modal unmounted mid-animation).
 * Does nothing while a real modal dialog is still on screen.
 */
export function releaseStaleBodyLock() {
  if (typeof document === 'undefined' || modalOpen()) return false;
  locks = 0;
  const had = document.body.classList.contains('modal-open');
  document.body.classList.remove('modal-open');
  return had;
}
