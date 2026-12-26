import useTexts from '@/hooks/useTexts';
import getEditable from '@/tools/getEditable';
import type { ArticleBlockPropsType } from '@/types/Blok';
import type { ArticleCodeBlok } from '@/types/storyblok/components';

const ArticleCode = ({ blok }: ArticleBlockPropsType<ArticleCodeBlok>) => {
  const { blog } = useTexts();
  const { code, file_name: fileName } = blok;
  const name = fileName?.trim();

  if (!code?.trim()) return null;

  return (
    <figure {...getEditable(blok)} className='overflow-hidden rounded-button bg-ube-dark text-lilac'>
      {name && (
        <figcaption className='break-words border-b border-lilac/30 px-5 py-2.5 text-base font-bold'>{name}</figcaption>
      )}
      {/* Long lines scroll inside the block, so the keyboard has to reach it */}
      <pre
        aria-label={name ? `${blog.code}: ${name}` : blog.code}
        className='overflow-x-auto p-5 text-base outline-offset-[-3px] [--focus-color:theme(colors.mango)]'
        role='region'
        // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
        tabIndex={0}
      >
        <code>{code}</code>
      </pre>
    </figure>
  );
};

export default ArticleCode;
