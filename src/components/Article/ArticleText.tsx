import RichText from '@/components/RichText/RichText';
import getEditable from '@/tools/getEditable';
import type { ArticleBlockPropsType } from '@/types/Blok';
import type { ArticleTextBlok } from '@/types/storyblok/components';

const ArticleText = ({ blok }: ArticleBlockPropsType<ArticleTextBlok>) => (
  <div {...getEditable(blok)} className='max-w-[680px] empty:hidden'>
    <RichText value={blok.text} />
  </div>
);

export default ArticleText;
