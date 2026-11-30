import { useCallback, useEffect, useState } from 'react';
import { ApiError, fetchCard } from '../api';
import { UUID_RE } from '../lib/cardId';
import type { Card } from '../types';

export type CardState =
  | { status: 'loading' }
  | { status: 'ready'; card: Card }
  | { status: 'unknown' } // no such card
  | { status: 'error'; message: string };

/** Loads the card with this id from the portal */
export function useCard(id: string): { state: CardState; retry: () => void } {
  const [state, setState] = useState<CardState>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!UUID_RE.test(id)) {
      setState({ status: 'unknown' }); // not even shaped like an id: no request needed
      return;
    }
    const ctrl = new AbortController();
    setState({ status: 'loading' });
    fetchCard(id, ctrl.signal)
      .then((card) => setState({ status: 'ready', card }))
      .catch((err: unknown) => {
        if (ctrl.signal.aborted) return;
        if (err instanceof ApiError && err.status === 404) setState({ status: 'unknown' });
        else setState({ status: 'error', message: err instanceof Error ? err.message : 'Something went wrong.' });
      });
    return () => ctrl.abort();
  }, [id, attempt]);

  const retry = useCallback(() => setAttempt((n) => n + 1), []);
  return { state, retry };
}
