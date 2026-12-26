import { HOME_PAGE } from '@/configs/const';
import type { LanguageType } from '@/configs/languages';
import { CONTACT_BLOCK } from '@/configs/sections';
import { TEXTS } from '@/configs/texts';
import getSections, { getBody } from '@/tools/getSections';
import isMissingStory from '@/tools/isMissingStory';
import type { HomeType } from '@/types/PagePropType';
import type { SourceType } from '@/types/Storyblok';
import type { ContactBlok } from '@/types/storyblok/components';

import loadStory from './loadStory';

type LoadHomeType = {
  hasAssistant: boolean;
  language: LanguageType;
  source: SourceType;
};

/**
 * What other pages show of the homepage: its sections, for the menu, and its contact block. Null when there is no homepage. Throws when
 * Storyblok can't be reached.
 */
const loadHome = async ({ hasAssistant, language, source }: LoadHomeType): Promise<HomeType | null> => {
  try {
    const { content } = await loadStory({ language, slug: HOME_PAGE, source });
    if (content.component !== 'page') return null;

    const body = getBody(content, hasAssistant);
    const sections = getSections(body, TEXTS[language].menu.links).flatMap(({ linked }) => linked ?? []);

    return { contact: body.find((blok): blok is ContactBlok => blok.component === CONTACT_BLOCK) ?? null, sections };
  } catch (error) {
    if (isMissingStory(error)) return null;
    throw error;
  }
};

export default loadHome;
