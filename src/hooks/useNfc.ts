import { useCallback, useEffect, useRef, useState } from 'react';
import { getNfcSupport, nfcErrorMessage, parseTag, type ScannedTag } from '../lib/nfc';

export type NfcStatus = 'idle' | 'scanning' | 'error';

export interface UseNfc {
  status: NfcStatus;
  error: string;
  /** Listen for one tag, then stop. Must be called from a tap (Chrome requires a user gesture). */
  startScan: (onTag: (tag: ScannedTag) => void) => Promise<void>;
  cancel: () => void;
}

export function useNfc(): UseNfc {
  const [status, setStatus] = useState<NfcStatus>('idle');
  const [error, setError] = useState('');
  const abortRef = useRef<AbortController | null>(null);

  const cancel = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    setStatus('idle');
    setError('');
  }, []);

  // stop any pending scan when the page goes away
  useEffect(() => () => abortRef.current?.abort(), []);

  const startScan = useCallback(async (onTag: (tag: ScannedTag) => void) => {
    const { ok, reason } = getNfcSupport();
    if (!ok) {
      setError(reason);
      setStatus('error');
      return;
    }
    abortRef.current?.abort();
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    setError('');
    setStatus('scanning');
    try {
      const reader = new NDEFReader();
      reader.onreading = (event) => {
        if (ctrl.signal.aborted) return;
        ctrl.abort(); // one tag per scan
        setStatus('idle');
        onTag(parseTag(event));
      };
      reader.onreadingerror = () => setError('A tag was detected but its contents could not be read. Try again.');
      await reader.scan({ signal: ctrl.signal });
    } catch (err) {
      if ((err as { name?: string } | null)?.name === 'AbortError') return;
      setError(nfcErrorMessage(err));
      setStatus('error');
    }
  }, []);

  return { status, error, startScan, cancel };
}
