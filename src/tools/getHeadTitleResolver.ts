import { BRAND_NAME, HOME_PAGE } from '@/configs/const';
import Consoler from '@/services/consoler';
import { PagePropType } from '@/types/PagePropType';

type HeadTitleType = Pick<PagePropType, 'story'> & {
  homeTitle: string;
  slug: string;
};

const getHeadTitleResolver = ({ homeTitle, slug, story }: HeadTitleType): string => {
  try {
    if (slug === HOME_PAGE) return homeTitle;
    const { content, name } = story;
    const articleTitle = content.component === 'article' ? content.title?.trim() : '';

    return `${articleTitle || name} | ${BRAND_NAME}`;
  } catch (error) {
    Consoler({
      message: `Unable to process handling head title resolver throwing default head title instead => ${BRAND_NAME}: ${JSON.stringify(
        error
      )}`,
      type: 'info'
    });

    return BRAND_NAME;
  }
};

export default getHeadTitleResolver;
