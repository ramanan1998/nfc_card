import type { IconType } from 'react-icons';
import { FiChevronRight } from 'react-icons/fi';

interface MenuItemProps {
  icon: IconType;
  title: string;
  subtitle?: string;
  onClick?: () => void;
  /** Renders a link instead of a button (used for the vCard download) */
  href?: string;
  download?: string;
  disabled?: boolean;
  danger?: boolean;
}

/** One row of a menu list: icon tile, title + subtitle, chevron */
export default function MenuItem({ icon: Icon, title, subtitle, onClick, href, download, disabled, danger }: MenuItemProps) {
  const className = `menu-item${danger ? ' danger' : ''}`;
  const body = (
    <>
      <span className="menu-icon">
        <Icon size={20} aria-hidden="true" />
      </span>
      <span className="menu-text">
        <strong>{title}</strong>
        {subtitle && <small>{subtitle}</small>}
      </span>
      <FiChevronRight size={20} aria-hidden="true" />
    </>
  );

  if (href) {
    return (
      <a className={className} href={href} download={download} onClick={onClick}>
        {body}
      </a>
    );
  }
  return (
    <button className={className} onClick={onClick} disabled={disabled}>
      {body}
    </button>
  );
}
