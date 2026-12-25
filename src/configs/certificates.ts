export type CertificateFilterType = {
  /** A certificate matches when its title or description contains one of these. Write them in lower case. */
  keywords: string[];
  label: string;
};

/** Only a value. What visitors see is in src/configs/texts. */
export const ALL_FILTER = 'All';

export const CERTIFICATE_FILTERS: CertificateFilterType[] = [
  { keywords: ['shopify', 'liquid'], label: 'Shopify' },
  { keywords: ['react'], label: 'React' },
  { keywords: ['next.js', 'nextjs', 'next js'], label: 'Next.js' },
  { keywords: ['typescript'], label: 'TypeScript' },
  { keywords: ['javascript'], label: 'JavaScript' },
  { keywords: ['node'], label: 'Node.js' },
  { keywords: ['tailwind'], label: 'Tailwind CSS' }
];

export const VIEWS = [2, 3, 4] as const;

export type ViewType = (typeof VIEWS)[number];

export const DEFAULT_VIEW: ViewType = 2;

export const VIEW_STORAGE_KEY = 'certificates-per-row';

/** Cards per row where the view switch is hidden: on phones, and between a phone and a desktop. */
export const PHONE_VIEW: ViewType = 2;

export const TABLET_VIEW: ViewType = 3;

/** Rows shown at first, and added by each "Show more". */
export const ROWS_PER_STEP = 2;
