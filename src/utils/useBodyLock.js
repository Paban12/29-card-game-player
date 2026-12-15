import { useEffect } from 'react';

let locks = 0;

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
