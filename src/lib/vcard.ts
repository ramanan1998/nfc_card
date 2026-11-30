import type { Card } from '../types';

const esc = (v = ''): string =>
  String(v)
    .replace(/\\/g, '\\\\')
    .replace(/\r?\n/g, '\\n')
    .replace(/;/g, '\;')
    .replace(/,/g, '\\,');

/** RFC 6350 line folding: max 75 octets per line, continuation lines start with a space. */
function fold(line: string): string {
  const bytes = (s: string) => new TextEncoder().encode(s).length;
  if (bytes(line) <= 75) return line;
  const out: string[] = [];
  let cur = '';
  for (const ch of line) {
    const limit = out.length === 0 ? 75 : 74;
    if (bytes(cur + ch) > limit) {
      out.push(cur);
      cur = ch;
    } else {
      cur += ch;
    }
  }
  out.push(cur);
  return out.join('\r\n ');
}

/** The "Save contact" file: a vCard 3.0 that every phone's contacts app understands. */
export function buildVCard(card: Card): string {
  const parts = card.name.trim().split(/\s+/);
  const last = parts.length > 1 ? (parts.pop() ?? '') : '';
  const first = parts.join(' ');

  const lines: string[] = ['BEGIN:VCARD', 'VERSION:3.0', `N:${esc(last)};${esc(first)};;;`, `FN:${esc(card.name)}`];
  if (card.company) lines.push(`ORG:${esc(card.company)}`);
  if (card.title) lines.push(`TITLE:${esc(card.title)}`);
  if (card.phone) lines.push(`TEL;TYPE=CELL:${card.phone.replace(/[^\d+]/g, '')}`);
  if (card.email) lines.push(`EMAIL;TYPE=WORK:${esc(card.email)}`);
  if (card.website) lines.push(`URL:${card.website}`);
  if (card.linkedin) lines.push(`URL:${card.linkedin}`);
  if (card.address) lines.push(`ADR;TYPE=WORK:;;${esc(card.address)};;;;`);
  if (card.about) lines.push(`NOTE:${esc(card.about)}`);
  lines.push(`REV:${new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '')}`);
  lines.push('END:VCARD');

  return lines.map(fold).join('\r\n') + '\r\n';
}

/** Hands the contact to the phone: a .vcf download (opens "Add contact" on most phones). */
export function saveContact(card: Card): void {
  const file = card.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'contact';
  const url = URL.createObjectURL(new Blob([buildVCard(card)], { type: 'text/vcard;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = `${file}.vcf`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
