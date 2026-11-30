import { FiAlertTriangle } from 'react-icons/fi';
import { MdNfc } from 'react-icons/md';
import type { NfcStatus } from '../hooks/useNfc';
import Sheet from './Sheet';

interface NfcSheetProps {
  status: NfcStatus;
  error: string;
  onCancel: () => void;
  onRetry: () => void;
}

/** The "hold your phone near the tag" sheet. Shows itself whenever status !== 'idle'. */
export default function NfcSheet({ status, error, onCancel, onRetry }: NfcSheetProps) {
  if (status === 'idle') return null;
  const scanning = status === 'scanning';

  return (
    <Sheet title="Scan an NFC tag" onClose={onCancel}>
      <div className={`nfc-visual ${status}`} aria-hidden="true">
        {scanning && (
          <>
            <i />
            <i />
            <i />
          </>
        )}
        <div className="nfc-core">{scanning ? <MdNfc size={40} /> : <FiAlertTriangle size={32} />}</div>
      </div>

      {scanning && (
        <p className="sheet-text" role="status">
          Hold the back of your phone against the tag.
        </p>
      )}
      {error && (
        <p className={`sheet-text err${scanning ? ' small' : ''}`} role="alert">
          {error}
        </p>
      )}

      <div className="sheet-actions">
        <button className="btn btn-outline" onClick={onCancel}>
          {scanning ? 'Cancel' : 'Close'}
        </button>
        {!scanning && (
          <button className="btn btn-primary" onClick={onRetry}>
            Try again
          </button>
        )}
      </div>
    </Sheet>
  );
}
