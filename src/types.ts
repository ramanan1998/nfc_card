/** What GET /api/public/cards/:id returns, wrapped as { card } (the portal's `Card` in shared/types.d.ts). */
export interface Card {
  name: string;
  title: string;
  category: string;
  company: string;
  about: string;
  email: string;
  phone: string;
  website: string;
  linkedin: string;
  address: string;
  /** Full URLs; empty when the member has no picture. */
  avatarUrl: string;
  logoUrl: string;
  instagram: string;
  whatsapp: string;
  youtube: string;
  facebook: string;
  bni: {
    /** false when the member has no BNI details: the BNI box is hidden */
    enabled: boolean;
    chapter: string;
    category: string;
    profileUrl: string;
  };
}
