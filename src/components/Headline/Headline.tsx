import clsx from 'clsx';

import TextAlignPositionOptions from '@/configs/textAlignPosition';
import { BlockPropsType } from '@/types/Blok';
import { HeadlineBlok } from '@/types/storyblok/components';

import styles from './Headline.module.css';

const Headline = ({ block: blok }: BlockPropsType<HeadlineBlok>) => (
  <section className={clsx(styles.Headline, TextAlignPositionOptions[blok.textPosition || 'left'])}>
    <div className='container container-auto'>
      {blok.title && <h1 className='title'>{blok.title}</h1>}

      {blok.subtitle && <h4>{blok.subtitle}</h4>}

      {blok.paragraph && <p>{blok.paragraph}</p>}
    </div>
  </section>
);

export default Headline;
