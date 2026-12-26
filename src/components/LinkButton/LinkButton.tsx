import clsx from 'clsx';

import CmsLink from '@/components/CmsLink/CmsLink';

type LinkButtonPropsType = {
  href: string;
  label: string;
  variant?: 'primary' | 'secondary';
};

// Both variants have a border, so they are the same height next to each other
const VARIANTS = {
  primary: 'border-mango bg-mango text-ube-dark',
  secondary: 'border-current'
};

const LinkButton = ({ href, label, variant = 'primary' }: LinkButtonPropsType) => (
  <CmsLink className={clsx('button border-2 border-solid !py-3.5', VARIANTS[variant])} href={href}>
    {label}
  </CmsLink>
);

export default LinkButton;
