import { storyblokEditable } from '@storyblok/react';
import clsx from 'clsx';
import { useEffect, useRef, useState } from 'react';

import Button from '@/components/Button/Button';
import Card from '@/components/Card/Card';
import CertificateControls from '@/components/CertificateControls/CertificateControls';
import { ALL_FILTER, CERTIFICATE_FILTERS, ROWS_PER_STEP, SMALL_SCREEN_VIEW, ViewType } from '@/configs/certificates';
import useMediaQuery from '@/hooks/useMediaQuery';
import useStoredView from '@/hooks/useStoredView';
import getLinkUrl from '@/tools/getLinkUrl';

// Written out in full, so Tailwind finds them
const GRID: Record<ViewType, string> = {
  2: 'lg:grid-cols-2',
  3: 'lg:grid-cols-3',
  4: 'lg:grid-cols-4'
};

// The width of one card, so phones and high-density screens get a sharp image and nothing larger
const SIZES: Record<ViewType, string> = {
  2: '(min-width: 1280px) 580px, 45vw',
  3: '(min-width: 1280px) 379px, (min-width: 1024px) 30vw, 45vw',
  4: '(min-width: 1280px) 278px, (min-width: 1024px) 22vw, 45vw'
};

const getMatches = (certificates: any[], filter: string) => {
  const keywords = CERTIFICATE_FILTERS.find(({ label }) => label === filter)?.keywords;
  if (!keywords) return certificates;

  return certificates.filter(({ description, title }) => {
    const text = `${title ?? ''} ${description ?? ''}`.toLowerCase();

    return keywords.some((keyword) => text.includes(keyword));
  });
};

const Certificates = ({ blok, id }: any) => {
  const certificates = blok.certificate ?? [];
  const isDesktop = useMediaQuery('(min-width: 1024px)');
  const [view, setView] = useStoredView();
  const [selected, setSelected] = useState(ALL_FILTER);
  const [rows, setRows] = useState(ROWS_PER_STEP);
  // Empty until the visitor changes something, so nothing is announced while the page loads
  const [hasChanged, setHasChanged] = useState(false);
  const focusIndex = useRef<number | null>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const filters = [
    ALL_FILTER,
    ...CERTIFICATE_FILTERS.map(({ label }) => label).filter((label) => getMatches(certificates, label).length > 0)
  ];
  // A filter can disappear while the content is being edited in Storyblok
  const filter = filters.includes(selected) ? selected : ALL_FILTER;
  const matches = getMatches(certificates, filter);
  const step = ROWS_PER_STEP * (isDesktop ? view : SMALL_SCREEN_VIEW);
  const limit = rows * (isDesktop ? view : SMALL_SCREEN_VIEW);
  const shown = matches.slice(0, limit);

  // The last "Show more" removes the button, which would drop keyboard users back to the top of the page
  useEffect(() => {
    if (focusIndex.current === null) return;
    (listRef.current?.children[focusIndex.current] as HTMLElement | undefined)?.focus();
    focusIndex.current = null;
  }, [rows]);

  if (certificates.length === 0) return null;

  const change = (update: () => void) => {
    update();
    setRows(ROWS_PER_STEP);
    setHasChanged(true);
  };

  const showMore = () => {
    if (limit + step >= matches.length) focusIndex.current = shown.length;
    setRows(rows + ROWS_PER_STEP);
    setHasChanged(true);
  };

  return (
    <section {...storyblokEditable(blok)} id={id}>
      <CertificateControls
        filter={filter}
        filters={filters}
        onFilter={(next) => change(() => setSelected(next))}
        onView={(next) => change(() => setView(next))}
        total={certificates.length}
        view={view}
      />
      <p aria-live='polite' className='sr-only'>
        {hasChanged && `${filter}: ${shown.length} of ${matches.length} certificates shown`}
      </p>
      <ul ref={listRef} className={clsx('grid grid-cols-2 gap-x-3.5 gap-y-6 md:gap-x-6 md:gap-y-8', GRID[view])}>
        {shown.map(({ _uid, image, title, url }: any) => (
          <li key={_uid} tabIndex={-1}>
            <Card image={image} sizes={SIZES[view]} title={title?.trim()} url={getLinkUrl(url)} />
          </li>
        ))}
      </ul>
      {shown.length < matches.length && (
        <div className='mt-10 flex justify-center'>
          <Button
            className='w-full md:w-auto'
            label={`Show more (${shown.length} of ${matches.length})`}
            onClick={showMore}
            variant='secondary'
          />
        </div>
      )}
    </section>
  );
};

export default Certificates;
