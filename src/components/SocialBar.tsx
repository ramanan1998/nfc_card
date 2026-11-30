import type { ReactNode } from 'react';
import { FaLinkedin, FaSquareFacebook, FaSquareInstagram, FaWhatsapp, FaYoutube } from 'react-icons/fa6';
import type { Card } from '../types';
import { waHref } from '../lib/links';

/** Shared gradient so the Instagram glyph gets its brand colours */
function IgGradient() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="ig-grad" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor="#feda75" />
          <stop offset=".3" stopColor="#fa7e1e" />
          <stop offset=".55" stopColor="#d62976" />
          <stop offset=".8" stopColor="#962fbf" />
          <stop offset="1" stopColor="#4f5bd5" />
        </linearGradient>
      </defs>
    </svg>
  );
}

interface SocialLink {
  key: 'linkedin' | 'instagram' | 'whatsapp' | 'youtube' | 'facebook';
  label: string;
  href: string;
  icon: ReactNode;
}

interface SocialBarProps {
  card: Card;
}

/** Brand icons in a centred row. Anything left blank on the card is simply not shown. */
export default function SocialBar({ card }: SocialBarProps) {
  const links: SocialLink[] = [];

  if (card.linkedin) {
    links.push({ key: 'linkedin', label: 'LinkedIn', href: card.linkedin, icon: <FaLinkedin size={28} color="#0a66c2" /> });
  }
  if (card.instagram) {
    links.push({
      key: 'instagram',
      label: 'Instagram',
      href: card.instagram,
      icon: <FaSquareInstagram size={25} style={{ fill: 'url(#ig-grad)' }} />,
    });
  }
  if (card.whatsapp) {
    links.push({
      key: 'whatsapp',
      label: 'WhatsApp',
      href: waHref(card.whatsapp),
      icon: (
        <span className="wa-badge">
          <FaWhatsapp size={16} />
        </span>
      ),
    });
  }
  if (card.youtube) {
    links.push({ key: 'youtube', label: 'YouTube', href: card.youtube, icon: <FaYoutube size={25} color="#ff0000" /> });
  }
  if (card.facebook) {
    links.push({
      key: 'facebook',
      label: 'Facebook',
      href: card.facebook,
      icon: <FaSquareFacebook size={28} color="#1877f2" />,
    });
  }

  if (links.length === 0) return null;

  return (
    <div className="social-bar">
      <IgGradient />
      {links.map(({ key, label, href, icon }) => (
        <a
          key={key}
          className="icon-btn"
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={label}
        >
          {icon}
        </a>
      ))}
    </div>
  );
}
