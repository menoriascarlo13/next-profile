import clsx from 'clsx';
import Link from 'next/link';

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

const LinkButton = ({ href, label, variant = 'primary' }: LinkButtonPropsType) => {
  const className = clsx('button border-2 border-solid !py-3.5', VARIANTS[variant]);

  if (href.startsWith('/')) {
    return (
      <Link className={className} href={href}>
        {label}
      </Link>
    );
  }

  const newTab = /^https?:/i.test(href) ? { rel: 'noopener noreferrer', target: '_blank' } : {};

  return (
    <a className={className} href={href} {...newTab}>
      {label}
    </a>
  );
};

export default LinkButton;
