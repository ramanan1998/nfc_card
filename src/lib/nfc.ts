/**
 * Web NFC helpers: feature detection, parsing scanned tags and turning DOMExceptions into readable messages.
 * Web NFC works in Chrome on Android only, over HTTPS (or http://localhost).
 * Types for NDEFReader & co. come from @types/w3c-web-nfc.
 */

import { UUID_RE } from './cardId';

export interface NfcSupport {
  /** Safe to call scan */
  ok: boolean;
  /** Why not, in plain words (empty when ok) */
  reason: string;
}

export function getNfcSupport(): NfcSupport {
  const secure = window.isSecureContext;
  const hasApi = 'NDEFReader' in window;
  let reason = '';
  if (!secure) {
    reason = 'NFC needs a secure connection. Open this app over https:// (or http://localhost).';
  } else if (!hasApi) {
    reason =
      "This browser can't read NFC tags. Use Chrome on an Android phone. " +
      '(On iPhone, just tap the tag against the top of the phone and the card opens by itself.)';
  }
  return { ok: secure && hasApi, reason };
}

export function nfcErrorMessage(err: unknown): string {
  const e = err as { name?: string; message?: string } | null;
  switch (e?.name) {
    case 'NotAllowedError':
      return 'NFC permission was denied. Allow NFC for this site in Chrome (site settings).';
    case 'NotSupportedError':
      return 'NFC is not available on this device, or it is switched off. Turn on NFC in your phone settings.';
    case 'NotReadableError':
      return 'NFC could not start. Make sure NFC is on, and hold the tag flat against the back of your phone.';
    case 'NetworkError':
      return 'Lost contact with the tag. Keep it against the phone until it finishes, then try again.';
    case 'InvalidStateError':
      return 'NFC is busy. Close other NFC apps and try again.';
    default:
      return e?.message || 'NFC operation failed.';
  }
}

export interface ScannedRecord {
  recordType: string;
  mediaType: string;
  lang: string;
  value: string;
}

export interface ScannedTag {
  serialNumber: string;
  records: ScannedRecord[];
}

const TEXTUAL = new Set(['url', 'absolute-url', 'text']);

export function parseTag(event: NDEFReadingEvent): ScannedTag {
  const records = Array.from(event.message.records).map((r): ScannedRecord => {
    let value = '';
    try {
      if (r.data && (TEXTUAL.has(r.recordType) || r.mediaType?.startsWith('text/'))) {
        value = new TextDecoder(r.encoding || 'utf-8').decode(r.data);
      } else if (r.recordType === 'smart-poster') {
        value = 'Smart poster';
      } else if (r.data) {
        value = `${r.data.byteLength} bytes${r.mediaType ? ` (${r.mediaType})` : ''}`;
      }
    } catch {
      value = '(unreadable)';
    }
    return { recordType: r.recordType, mediaType: r.mediaType || '', lang: r.lang || '', value };
  });
  return { serialNumber: event.serialNumber || '', records };
}

/** If a scanned tag holds one of OUR card links (<this site>/c/<id>), return the card id */
export function cardIdFromScan(tag: ScannedTag): string | null {
  for (const r of tag.records) {
    if (r.recordType !== 'url' && r.recordType !== 'absolute-url') continue;
    try {
      const u = new URL(r.value);
      const m = u.pathname.match(/^\/c\/([0-9a-f-]{36})\/?$/i);
      if (u.origin === window.location.origin && m?.[1] && UUID_RE.test(m[1])) return m[1].toLowerCase();
    } catch {
      /* not a URL */
    }
  }
  return null;
}
