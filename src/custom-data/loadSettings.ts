import { SETTINGS_STORY } from '@/configs/const';
import { DEFAULT_LANGUAGE, isTranslated, LanguageType } from '@/configs/languages';
import getLinkUrl, { getLinkedSlug } from '@/tools/getLinkUrl';
import isMissingStory from '@/tools/isMissingStory';
import type { MenuLinkType, SettingsType } from '@/types/PagePropType';
import type { SourceType } from '@/types/Storyblok';
import type { MenuItemBlok, SiteSettingsBlok } from '@/types/storyblok/components';

import loadStory from './loadStory';

type LoadSettingsType = {
  language: LanguageType;
  source: SourceType;
};

const getMenuLink = ({ label, link, section }: MenuItemBlok, language: LanguageType): MenuLinkType => {
  const slug = getLinkedSlug(link);
  const isEnglishOnly = slug !== undefined && language !== DEFAULT_LANGUAGE && !isTranslated(slug);

  return {
    href: getLinkUrl(link, language) ?? null,
    hrefLang: isEnglishOnly ? DEFAULT_LANGUAGE : null,
    label: label?.trim() ?? '',
    section: section || null
  };
};

/**
 * The settings of the whole site, with only what it uses. Null when there is no settings story. Throws when Storyblok
 * can't be reached.
 */
const loadSettings = async ({ language, source }: LoadSettingsType): Promise<SettingsType | null> => {
  try {
    const { content, id } = await loadStory<SiteSettingsBlok>({ language, slug: SETTINGS_STORY, source });

    return { id, menu: (content.menu ?? []).map((item) => getMenuLink(item, language)) };
  } catch (error) {
    if (isMissingStory(error)) return null;
    throw error;
  }
};

export default loadSettings;
