import type { ComponentType } from 'react';

import ArticleList from '@/blocks/ArticleList';
import Assistant from '@/blocks/Assistant';
import Certificates from '@/blocks/Certificates';
import Contact from '@/blocks/Contact';
import Experience from '@/blocks/Experience';
import Projects from '@/blocks/Projects';
import Services from '@/blocks/Services';
import Showcase from '@/blocks/Showcase';
import Spacer from '@/blocks/Spacer';
import Article from '@/components/Article/Article';
import Headline from '@/components/Headline/Headline';
import Hero from '@/components/Hero/Hero';
import Page from '@/components/Page/Page';
import type { BlockPropsType, SectionByNameType, SectionNameType } from '@/types/Blok';

// Each name has to be a block in Storyblok, with a component that takes that block
type ComponentsType = {
  [Name in SectionNameType]?: ComponentType<BlockPropsType<SectionByNameType<Name>>>;
} & { article: typeof Article; page: typeof Page };

const components = {
  article: Article,
  article_list: ArticleList,
  assistant: Assistant,
  certificates: Certificates,
  contact: Contact,
  experience: Experience,
  headline: Headline,
  hero: Hero,
  page: Page,
  projects: Projects,
  services: Services,
  showcase: Showcase,
  spacer: Spacer
} satisfies ComponentsType;

export default components;
