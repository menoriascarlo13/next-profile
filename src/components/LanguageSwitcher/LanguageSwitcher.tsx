import { HOME_PAGE } from '@/configs/const';
import { DEFAULT_LANGUAGE, getPath, isTranslated, LANGUAGES } from '@/configs/languages';
import useLanguage from '@/hooks/useLanguage';
import useTexts from '@/hooks/useTexts';

type LanguageSwitcherPropsType = {
  className?: string;
  /** Shows the codes instead of the names. */
  isShort?: boolean;
  slug: string;
};

/** Plain links, so the page loads again: its animations, chat and filters then start fresh in the new language. */
const LanguageSwitcher = ({ className, isShort = false, slug }: LanguageSwitcherPropsType) => {
  const language = useLanguage();
  const { menu } = useTexts();

  return (
    <nav aria-label={menu.language} className={className}>
      <ul className={isShort ? 'flex' : 'flex flex-wrap gap-x-4'}>
        {LANGUAGES.map(({ code, name }) => {
          const shortName = code.toUpperCase();

          return (
            <li key={code}>
              <a
                aria-current={code === language ? 'true' : undefined}
                aria-label={isShort ? `${shortName}, ${name}` : undefined}
                className='relative flex min-h-[44px] min-w-[44px] items-center justify-center'
                href={getPath(code === DEFAULT_LANGUAGE || isTranslated(slug) ? slug : HOME_PAGE, code)}
                hrefLang={code}
                lang={code}
              >
                {isShort ? shortName : name}
                <span
                  aria-hidden='true'
                  className={`menu-line absolute bottom-1 h-[3px] bg-mango ${isShort ? 'inset-x-2.5' : 'inset-x-0'}`}
                />
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
};

export default LanguageSwitcher;
