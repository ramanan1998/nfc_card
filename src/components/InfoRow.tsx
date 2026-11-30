import type { IconType } from 'react-icons';
import { FiArrowUpRight } from 'react-icons/fi';

interface InfoRowProps {
  icon: IconType;
  value: string;
  /** With an href the whole row is a link and gets the ↗ arrow */
  href?: string;
  onClick?: () => void;
}

export default function InfoRow({ icon: Icon, value, href, onClick }: InfoRowProps) {
  const body = (
    <>
      <span className="info-icon">
        <Icon size={18} aria-hidden="true" />
      </span>
      <span className="info-value">{value}</span>
      {href && <FiArrowUpRight className="info-arrow" size={20} strokeWidth={1.5} aria-hidden="true" />}
    </>
  );

  if (!href) return <div className="info-row">{body}</div>;
  return (
    <a className="info-row" href={href} target="_blank" rel="noopener noreferrer" onClick={onClick}>
      {body}
    </a>
  );
}
