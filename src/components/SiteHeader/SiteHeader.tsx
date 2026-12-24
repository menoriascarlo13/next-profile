import { MenuItemType, SITE_NAME, TOP_ANCHOR } from '@/configs/menu';

const LINK = 'inline-block py-2.5 hover:underline';

const SiteHeader = ({ items }: { items: MenuItemType[] }) => (
  <header
    className='section-frame flex flex-col items-start bg-ube pt-3 font-semibold text-lilac md:flex-row md:flex-wrap md:justify-between md:gap-x-8 md:pt-5'
    id={TOP_ANCHOR}
  >
    <a className={`${LINK} text-xl font-bold md:text-lg`} href={`#${TOP_ANCHOR}`}>
      {SITE_NAME}
    </a>
    {items.length > 0 && (
      <nav aria-label='Main'>
        <ul className='flex flex-wrap gap-x-6 md:gap-x-7'>
          {items.map(({ anchor, label }) => (
            <li key={anchor}>
              <a className={LINK} href={`#${anchor}`}>
                {label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    )}
  </header>
);

export default SiteHeader;
