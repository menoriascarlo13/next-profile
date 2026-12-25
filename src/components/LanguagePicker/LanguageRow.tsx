import { LANGUAGES } from '@/configs/languages';
import useTexts from '@/hooks/useTexts';

import LanguageLink from './LanguageLink';

/** All languages next to each other, for the phone drawer. */
const LanguageRow = ({ slug }: { slug: string }) => {
  const { menu } = useTexts();

  return (
    <nav aria-label={menu.language}>
      <ul className='flex gap-1 rounded-[10px] border-2 border-lilac p-1'>
        {LANGUAGES.map(({ code, name }) => (
          <li key={code} className='flex-1'>
            <LanguageLink
              className='flex min-h-[44px] items-center justify-center rounded-button text-base font-bold hover:bg-ube aria-[current]:bg-lilac aria-[current]:text-ube-dark'
              code={code}
              slug={slug}
            >
              {name}
            </LanguageLink>
          </li>
        ))}
      </ul>
    </nav>
  );
};

export default LanguageRow;
