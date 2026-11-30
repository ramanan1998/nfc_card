const UUID = '[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}';

export const UUID_RE = new RegExp(`^${UUID}$`, 'i');

/** Finds a card id in whatever was pasted: a full card link, or just the id. */
export function extractCardId(text: string): string | null {
  const m = text.match(new RegExp(UUID, 'i'));
  return m ? m[0].toLowerCase() : null;
}

/** The path a card lives at. This is also what is written onto the NFC tag (after the domain). */
export const cardPath = (id: string): string => `/c/${id}`;
