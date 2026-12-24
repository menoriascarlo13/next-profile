import { BRAND_NAME, HOME_PAGE, SITE_TITLE } from '@/configs/const';
import Consoler from '@/services/consoler';
import { PagePropType } from '@/types/PagePropType';

const getHeadTitleResolver = ({ pageProps }: { pageProps: Pick<PagePropType, 'story'> }): string => {
  try {
    const { story } = pageProps;

    return story.full_slug === HOME_PAGE ? SITE_TITLE : `${story.name} | ${BRAND_NAME}`;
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
