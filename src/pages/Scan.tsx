import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { MdNfc } from 'react-icons/md';
import TagSheet from '../components/TagSheet';
import { useNfc } from '../hooks/useNfc';
import { cardPath, extractCardId } from '../lib/cardId';
import { cardIdFromScan, getNfcSupport, type ScannedTag } from '../lib/nfc';

/** "/" — the first screen. Scan an NFC tag (Chrome on Android), or paste a card link on any phone. */
export default function ScanPage() {
  const navigate = useNavigate();
  const nfc = useNfc();
  const support = getNfcSupport();
  const [tag, setTag] = useState<ScannedTag | null>(null);
  const [link, setLink] = useState('');
  const [linkError, setLinkError] = useState('');
  const scanning = nfc.status === 'scanning';

  useEffect(() => {
    document.title = 'Scan a card';
  }, []);

  const scan = () =>
    void nfc.startScan((found) => {
      const id = cardIdFromScan(found);
      if (id) navigate(cardPath(id)); // our card: go and fetch it
      else setTag(found); // some other tag: show what is on it
    });

  const openLink = (e: FormEvent) => {
    e.preventDefault();
    const id = extractCardId(link);
    if (id) navigate(cardPath(id));
    else setLinkError("That doesn't look like a card link.");
  };

  return (
    <div className="app">
      <main className="scan">
        <img className="scan-brand" src="/blackwins-logo.png" alt="Blackwins" />

        <div className="scan-main">
          <div className={`nfc-visual big ${scanning ? 'scanning' : 'idle'}`} aria-hidden="true">
            {scanning && (
              <>
                <i />
                <i />
                <i />
              </>
            )}
            <div className="nfc-core">
              <MdNfc size={56} />
            </div>
          </div>

          <h1>{scanning ? 'Ready to scan' : 'Scan a card'}</h1>
          <p className="scan-sub" role="status">
            {scanning
              ? 'Hold the back of your phone against the NFC tag.'
              : 'Tap an NFC tag with your phone to open the digital business card.'}
          </p>

          {support.ok &&
            (scanning ? (
              <button className="btn btn-outline scan-btn" onClick={nfc.cancel}>
                Cancel
              </button>
            ) : (
              <button className="btn btn-primary scan-btn" onClick={scan}>
                <MdNfc size={22} aria-hidden="true" />
                {nfc.status === 'error' ? 'Try again' : 'Scan NFC tag'}
              </button>
            ))}

          {nfc.error && (
            <p className="scan-error" role="alert">
              {nfc.error}
            </p>
          )}
          {!support.ok && <p className="scan-note">{support.reason}</p>}

          <div className="scan-or">or</div>
          <form className="scan-form" onSubmit={openLink}>
            <input
              value={link}
              onChange={(e) => {
                setLink(e.target.value);
                setLinkError('');
              }}
              placeholder="Paste a card link"
              inputMode="url"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              aria-label="Card link"
              aria-invalid={linkError ? true : undefined}
            />
            <button className="btn btn-soft" type="submit" disabled={!link.trim()}>
              Open
            </button>
          </form>
          {linkError && (
            <p className="scan-error" role="alert">
              {linkError}
            </p>
          )}
        </div>

        <p className="scan-foot">Powered by Blackwins</p>
      </main>

      <TagSheet tag={tag} onClose={() => setTag(null)} />
    </div>
  );
}
