import { FiExternalLink } from 'react-icons/fi';
import type { Card } from '../types';

export default function BniCard({ bni }: { bni: Card['bni'] }) {
  if (!bni.enabled) return null;

  return (
    <section className="bni" aria-label="BNI membership">
      <div className="bni-head">
        <img src="/bni-logo.png" alt="BNI" />
        <span className="bni-sep" aria-hidden="true" />
        <h2>PROUD BNI MEMBER</h2>
      </div>

      <div className="bni-body">
        <div className="bni-info">
          {bni.chapter && <strong>BNI {bni.chapter}</strong>}
          {bni.category && <span>Category: {bni.category}</span>}
        </div>
        {bni.profileUrl && (
          <a className="bni-btn" href={bni.profileUrl} target="_blank" rel="noopener noreferrer">
            View Profile
            <FiExternalLink size={15} aria-hidden="true" />
          </a>
        )}
      </div>
    </section>
  );
}
