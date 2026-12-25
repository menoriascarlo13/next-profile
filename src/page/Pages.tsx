/* eslint-disable react-hooks/rules-of-hooks */
import { StoryblokComponent } from '@storyblok/react';

import Seo from '@/components/Seo/Seo';
import { BRAND_NAME } from '@/configs/const';
import useLiveStory from '@/hooks/useLiveStory';
import Consoler from '@/services/consoler';
import getHeadTitleResolver from '@/tools/getHeadTitleResolver';
import { PagePropType } from '@/types/PagePropType';

const Pages = (props: PagePropType) => {
  try {
    const { hasAssistant, story, storyKey, year } = props;

    const storyBlok = useLiveStory(story);
    const haveStoryblokComponents = storyBlok && storyKey !== 404;
    const headTitle = getHeadTitleResolver({ pageProps: props });

    if (!haveStoryblokComponents) {
      Consoler({
        message: `No Storyblok Data fetched: Information ${storyBlok}, ${storyKey}`,
        type: 'warn'
      });
    }

    // const HeaderMemo = useMemo(() => <Header {...props} header={header} />, [header, props]);

    return (
      <>
        <Seo story={storyBlok} title={headTitle} />
        {/* {HeaderMemo} */}
        {haveStoryblokComponents && <StoryblokComponent blok={storyBlok?.content} hasAssistant={hasAssistant} />}
        <footer className='section-frame pb-8 pt-12 text-base md:pb-10 md:pt-[72px]'>
          © {year} {BRAND_NAME}
        </footer>
      </>
    );
  } catch (err) {
    Consoler({
      err,
      message: 'Unable to show Components from Page.tsx due to error: ',
      type: 'error'
    });

    return err;
  }
};

export default Pages;
