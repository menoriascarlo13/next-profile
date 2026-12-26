import { BLOG_PAGE, HOME_PAGE } from '@/configs/const';
import { DEFAULT_LANGUAGE, getPath, LanguageType } from '@/configs/languages';
import type { MenuItemType, PageSectionType } from '@/configs/menu';
import type { HomeType, MenuLinkType, SettingsType } from '@/types/PagePropType';

type GetMenuLinksType = {
  /** Of the automatic menu. */
  blogLabel: string;
  hasBlog: boolean;
  home: HomeType | null;
  language: LanguageType;
  /** Of the page itself. */
  sections: PageSectionType[];
  settings: SettingsType | null;
  slug: string;
};

const BLOG_PATH = getPath(BLOG_PAGE);

/** The links of the menu: those in the site settings, or without any one for each section and the blog. */
const getMenuLinks = ({
  blogLabel,
  hasBlog,
  home,
  language,
  sections,
  settings,
  slug
}: GetMenuLinksType): MenuItemType[] => {
  const getSectionLink = ({ anchor }: PageSectionType, label: string, isHere: boolean): MenuItemType =>
    isHere ? { anchor, href: `#${anchor}`, label } : { href: `${getPath(HOME_PAGE, language)}#${anchor}`, label };

  if (!settings?.menu.length) {
    const getLinks = (list: PageSectionType[], isHere: boolean) =>
      list.flatMap((section) => (section.label ? getSectionLink(section, section.label, isHere) : []));
    const ownLinks = getLinks(sections, true);
    const links = ownLinks.length > 0 ? ownLinks : getLinks(home?.sections ?? [], false);
    // Articles exist in English only
    const hrefLang = language === DEFAULT_LANGUAGE ? undefined : DEFAULT_LANGUAGE;

    return hasBlog ? [...links, { href: BLOG_PATH, hrefLang, label: blogLabel }] : links;
  }

  const isHome = slug === HOME_PAGE;
  const homeSections = isHome ? sections : home?.sections ?? [];

  const getLink = ({ href, hrefLang, label, section: name }: MenuLinkType): MenuItemType | undefined => {
    if (!label) return undefined;

    if (name) {
      const section = homeSections.find((item) => item.name === name);
      // Without articles the section is empty, which its block doesn't show
      if (!section || (section.name === 'article_list' && !hasBlog)) return undefined;

      return getSectionLink(section, label, isHome);
    }
    if (!href || (!hasBlog && href.split('#')[0] === BLOG_PATH)) return undefined;

    return { href, hrefLang: hrefLang ?? undefined, label };
  };

  const links = settings.menu.flatMap((item) => getLink(item) ?? []);

  return links.filter(({ href }, index) => links.findIndex((link) => link.href === href) === index);
};

export default getMenuLinks;
