import clsx from 'clsx';

import { SectionBlokType } from '@/types/Blok';

// Storyblok's own keys, which are not fields an editor fills in
const isField = (key: string) => key !== 'component' && !key.startsWith('_');

const CmsBar = ({ blok, className }: { blok: SectionBlokType; className: string }) => {
  const fields = Object.keys(blok).filter(isField);

  return (
    <div className={clsx('open grid grid-rows-[1fr]', className)}>
      <div className='min-h-0 overflow-hidden'>
        <p className='section-frame break-words py-2.5'>
          Storyblok block: <strong>{blok.component}</strong>
          {fields.length > 0 && `. Fields: ${fields.join(', ')}`}
        </p>
      </div>
    </div>
  );
};

export default CmsBar;
