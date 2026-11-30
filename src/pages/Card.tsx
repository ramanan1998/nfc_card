import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { FaBuilding } from 'react-icons/fa6';
import { FiBriefcase, FiDownload, FiGlobe, FiMapPin, FiMoreHorizontal, FiShare2 } from 'react-icons/fi';
import { MdCall, MdMail, MdNfc } from 'react-icons/md';
import BniCard from '../components/BniCard';
import InfoRow from '../components/InfoRow';
import MenuItem from '../components/MenuItem';
import NfcSheet from '../components/NfcSheet';
import Sheet from '../components/Sheet';
import SocialBar from '../components/SocialBar';
import TagSheet from '../components/TagSheet';
import { useToast } from '../components/Toast';
import { Message, Splash } from '../components/ui';
import { useCard } from '../hooks/useCard';
import { useNfc } from '../hooks/useNfc';
import { cardPath } from '../lib/cardId';
import { displayUrl, initials, mapsHref, telHref } from '../lib/links';
import { cardIdFromScan, type ScannedTag } from '../lib/nfc';
import { saveContact } from '../lib/vcard';
import type { Card } from '../types';

/** /c/:id — the page an NFC tag opens: fetches the member's card from the portal and shows it. */
export default function CardPage() {
  const { id = '' } = useParams();
  const { state, retry } = useCard(id);
  const name = state.status === 'ready' ? state.card.name : '';
  const company = state.status === 'ready' ? state.card.company : '';

  useEffect(() => {
    document.title = name ? `${name}${company ? ` · ${company}` : ''}` : 'Digital card';
  }, [name, company]);

  switch (state.status) {
    case 'loading':
      return <Splash />;
    case 'unknown':
      return (
        <Message title="Card not found" text="This tag isn't linked to a card. Please contact the card owner.">
          <Link className="btn btn-soft" to="/">
            Scan another tag
          </Link>
        </Message>
      );
    case 'error':
      return (
        <Message title="Something went wrong" text={state.message}>
          <button className="btn btn-primary" onClick={retry}>
            Try again
          </button>
        </Message>
      );
    case 'ready':
      return (
        <div className="app">
          <main className="page">
            <CardView card={state.card} id={id} />
          </main>
        </div>
      );
  }
}

function CardView({ card, id }: { card: Card; id: string }) {
  const navigate = useNavigate();
  const toast = useToast();
  const nfc = useNfc();
  const [tag, setTag] = useState<ScannedTag | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);

  const scan = () =>
    void nfc.startScan((found) => {
      const next = cardIdFromScan(found);
      if (next) {
        navigate(cardPath(next));
        toast('Card opened from tag');
      } else {
        setTag(found);
      }
    });

  const share = async () => {
    const url = `${window.location.origin}${cardPath(id)}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: card.name, text: [card.name, card.title].filter(Boolean).join(' – '), url });
      } catch {
        /* user dismissed the share sheet */
      }
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      toast('Link copied');
    } catch {
      toast(url);
    }
  };

  const closeMenuThen = (fn: () => void) => () => {
    setMenuOpen(false);
    fn();
  };

  return (
    <>
      <header className="card-top">
        <div className="logo-slot">
          {card.logoUrl && <img className="card-logo" src={card.logoUrl} alt={card.company || 'Logo'} />}
        </div>
        <button className="menu-btn" onClick={() => setMenuOpen(true)} aria-label="Menu" aria-haspopup="dialog">
          <FiMoreHorizontal size={22} aria-hidden="true" />
        </button>

        <div className="avatar">
          {card.avatarUrl ? <img src={card.avatarUrl} alt={card.name} /> : <span>{initials(card.name)}</span>}
        </div>
        <h1 className="name">{card.name}</h1>
        {card.title && <p className="role">{card.title}</p>}
      </header>

      <SocialBar card={card} />

      {card.company && (
        <div className="org-pill">
          <FaBuilding size={14} aria-hidden="true" />
          {card.company}
        </div>
      )}

      <hr className="divider" />

      <section className="section">
        {card.about && (
          <>
            <h2 className="eyebrow">WHAT I DO</h2>
            <p className="about">{card.about}</p>
          </>
        )}

        <div className="info-list">
          {card.category && <InfoRow icon={FiBriefcase} value={card.category} />}
          {card.website && <InfoRow icon={FiGlobe} value={displayUrl(card.website)} href={card.website} />}
          {card.address && <InfoRow icon={FiMapPin} value={card.address} href={mapsHref(card.address)} />}
        </div>

        <BniCard bni={card.bni} />
      </section>

      <div className="action-bar">
        {card.email ? (
          <a className="btn btn-soft" href={`mailto:${card.email}`}>
            <MdMail size={20} aria-hidden="true" />
            E-Mail
          </a>
        ) : (
          <span className="btn btn-soft disabled" aria-disabled="true">
            <MdMail size={20} aria-hidden="true" />
            E-Mail
          </span>
        )}
        {card.phone ? (
          <a className="btn btn-primary" href={telHref(card.phone)}>
            <MdCall size={20} aria-hidden="true" />
            Call
          </a>
        ) : (
          <span className="btn btn-primary disabled" aria-disabled="true">
            <MdCall size={20} aria-hidden="true" />
            Call
          </span>
        )}
      </div>

      {menuOpen && (
        <Sheet title="Menu" onClose={() => setMenuOpen(false)}>
          <div className="menu">
            <MenuItem icon={MdNfc} title="Scan an NFC tag" subtitle="Open another card from its tag" onClick={closeMenuThen(scan)} />
            <MenuItem
              icon={FiDownload}
              title="Save contact"
              subtitle="Add to your phone's contacts"
              onClick={closeMenuThen(() => saveContact(card))}
            />
            <MenuItem icon={FiShare2} title="Share card" subtitle="Send the link" onClick={closeMenuThen(() => void share())} />
          </div>
        </Sheet>
      )}

      <NfcSheet status={nfc.status} error={nfc.error} onCancel={nfc.cancel} onRetry={scan} />
      <TagSheet tag={tag} onClose={() => setTag(null)} />
    </>
  );
}
