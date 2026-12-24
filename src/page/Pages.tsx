/* eslint-disable react-hooks/rules-of-hooks */
import { StoryblokComponent, useStoryblokState } from '@storyblok/react';

import Seo from '@/components/Seo/Seo';
import Consoler from '@/services/consoler';
import getHeadTitleResolver from '@/tools/getHeadTitleResolver';
import { PagePropType } from '@/types/PagePropType';

const Pages = (props: PagePropType) => {
  try {
    const { story, storyKey, year } = props;

    const storyBlok = useStoryblokState(story);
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
        {haveStoryblokComponents && <StoryblokComponent blok={storyBlok?.content} />}
        <footer className='section-frame pb-8 pt-14 text-base md:pb-10 md:pt-[88px]'>Copyright @{year}</footer>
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
