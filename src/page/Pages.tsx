/* eslint-disable react-hooks/rules-of-hooks */
import { StoryblokComponent } from '@storyblok/react';

import Seo from '@/components/Seo/Seo';
import { BRAND_NAME, HOME_PAGE } from '@/configs/const';
import useAccessibilityChecker from '@/hooks/useAccessibilityChecker';
import useLiveStory from '@/hooks/useLiveStory';
import useTexts from '@/hooks/useTexts';
import Consoler from '@/services/consoler';
import getHeadTitleResolver from '@/tools/getHeadTitleResolver';
import parseSlug from '@/tools/parseSlug';
import { PagePropType } from '@/types/PagePropType';

const Pages = (props: PagePropType) => {
  try {
    const {
      articleDate,
      articles,
      hasAssistant,
      hasBlog,
      highlights,
      home,
      isPreview,
      params,
      settings,
      story,
      storyKey,
      year
    } = props;

    // Not from the story, whose address starts with the language in Swedish
    const slug = parseSlug(params?.slug, { defaultSlug: HOME_PAGE });
    const { seo } = useTexts();
    const storyBlok = useLiveStory(story, settings?.id);
    useAccessibilityChecker();
    const haveStoryblokComponents = storyBlok && storyKey !== 404;
    const headTitle = getHeadTitleResolver({ homeTitle: seo.title, slug, story });

    if (!haveStoryblokComponents) {
      Consoler({
        message: `No Storyblok Data fetched: Information ${storyBlok}, ${storyKey}`,
        type: 'warn'
      });
    }

    // const HeaderMemo = useMemo(() => <Header {...props} header={header} />, [header, props]);

    return (
      <>
        <Seo articleDate={articleDate} isPreview={isPreview} slug={slug} story={storyBlok} title={headTitle} />
        {/* {HeaderMemo} */}
        {haveStoryblokComponents && (
          <StoryblokComponent
            articleDate={articleDate}
            articles={articles}
            blok={storyBlok?.content}
            hasAssistant={hasAssistant}
            hasBlog={hasBlog}
            highlights={highlights}
            home={home}
            name={storyBlok?.name}
            settings={settings}
            slug={slug}
          />
        )}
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
