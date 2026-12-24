import clsx from 'clsx';

// Storyblok's own keys, which are not fields an editor fills in
const isField = (key: string) => key !== 'component' && !key.startsWith('_');

const CmsBar = ({ blok, className }: { blok: any; className: string }) => {
  const fields = Object.keys(blok).filter(isField);

  return (
    <p className={clsx('section-frame break-words py-2.5', className)}>
      Storyblok block: <strong>{blok.component}</strong>
      {fields.length > 0 && `. Fields: ${fields.join(', ')}`}
    </p>
  );
};

export default CmsBar;
