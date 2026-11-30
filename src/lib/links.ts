export const digits = (s = ''): string => s.replace(/\D/g, '');

export const telHref = (phone = ''): string => `tel:${phone.replace(/[^\d+]/g, '')}`;

export const waHref = (number = ''): string => `https://wa.me/${digits(number)}`;

export const mapsHref = (address = ''): string =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;

/** https://www.example.com/path/  ->  www.example.com/path */
export const displayUrl = (url = ''): string => url.replace(/^https?:\/\//i, '').replace(/\/+$/, '');

export const initials = (name = ''): string =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w.charAt(0).toUpperCase())
    .join('');

/** True for localhost / private-network URLs that other people's phones can't open */
export function isLocalUrl(url: string): boolean {
  try {
    const host = new URL(url).hostname;
    return (
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host.endsWith('.local') ||
      /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(host)
    );
  } catch {
    return false;
  }
}
