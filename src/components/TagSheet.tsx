import type { ScannedTag } from '../lib/nfc';
import Sheet from './Sheet';

const OPENABLE = /^(https?:|tel:|mailto:)/i;

interface TagSheetProps {
  tag: ScannedTag | null;
  onClose: () => void;
}

/** Shows what was found on a scanned tag */
export default function TagSheet({ tag, onClose }: TagSheetProps) {
  if (!tag) return null;

  return (
    <Sheet title="Tag contents" onClose={onClose}>
      {tag.serialNumber && <p className="muted small">Serial number: {tag.serialNumber}</p>}

      {tag.records.length === 0 ? (
        <p className="sheet-text">This tag is empty.</p>
      ) : (
        <ul className="records">
          {tag.records.map((r, i) => (
            <li key={i}>
              <span className="rec-type">{r.recordType}</span>
              <span className="rec-value">{r.value || '—'}</span>
              {OPENABLE.test(r.value) && (
                <a className="btn btn-primary btn-sm" href={r.value} target="_blank" rel="noopener noreferrer">
                  Open
                </a>
              )}
            </li>
          ))}
        </ul>
      )}

      <div className="sheet-actions">
        <button className="btn btn-outline" onClick={onClose}>
          Close
        </button>
      </div>
    </Sheet>
  );
}
