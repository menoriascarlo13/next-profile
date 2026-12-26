import { Fragment } from 'react';

import useTexts from '@/hooks/useTexts';
import getEditable from '@/tools/getEditable';
import type { ArticleBlockPropsType } from '@/types/Blok';
import type { ArticleCodeBlok } from '@/types/storyblok/components';

const ArticleCode = ({ blok, highlight }: ArticleBlockPropsType<ArticleCodeBlok>) => {
  const { blog } = useTexts();
  const { code, file_name: fileName } = blok;
  const name = fileName?.trim();

  if (!code?.trim()) return null;

  // Code that is being changed in the editor has no colours until it is saved
  const lines = highlight?.code === code ? highlight.lines : null;

  return (
    <figure {...getEditable(blok)} className='overflow-hidden rounded-button code-block bg-ube-dark'>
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
        <code>
          {lines
            ? lines.map((line, lineIndex) => (
                // eslint-disable-next-line react/no-array-index-key -- lines never move
                <Fragment key={lineIndex}>
                  {lineIndex > 0 && '\n'}
                  {line.map(({ color, text }, index) =>
                    color ? (
                      // eslint-disable-next-line react/no-array-index-key
                      <span key={index} style={{ color }}>
                        {text}
                      </span>
                    ) : (
                      text
                    )
                  )}
                </Fragment>
              ))
            : code}
        </code>
      </pre>
    </figure>
  );
};

export default ArticleCode;
