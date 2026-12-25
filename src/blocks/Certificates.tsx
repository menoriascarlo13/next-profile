import clsx from 'clsx';
import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';

import Button from '@/components/Button/Button';
import Card from '@/components/Card/Card';
import CertificateControls from '@/components/CertificateControls/CertificateControls';
import {
  ALL_FILTER,
  CERTIFICATE_FILTERS,
  PHONE_VIEW,
  ROWS_PER_STEP,
  TABLET_VIEW,
  ViewType
} from '@/configs/certificates';
import useMediaQuery from '@/hooks/useMediaQuery';
import useStoredView from '@/hooks/useStoredView';
import useTexts from '@/hooks/useTexts';
import getEditable from '@/tools/getEditable';
import getLinkUrl from '@/tools/getLinkUrl';
import startTransition from '@/tools/startTransition';
import { BlockPropsType } from '@/types/Blok';
import { CardBlok, CertificatesBlok } from '@/types/storyblok/components';

// Written out in full, so Tailwind finds them
const GRID: Record<ViewType, string> = {
  2: 'xl:grid-cols-2',
  3: 'xl:grid-cols-3',
  4: 'xl:grid-cols-4'
};

// The width of one card, so phones and high-density screens get a sharp image and nothing larger
const SIZES: Record<ViewType, string> = {
  2: '(min-width: 1280px) 580px, (min-width: 768px) 30vw, 45vw',
  3: '(min-width: 1280px) 379px, (min-width: 768px) 30vw, 45vw',
  4: '(min-width: 1280px) 278px, (min-width: 768px) 30vw, 45vw'
};

const getMatches = (certificates: CardBlok[], filter: string) => {
  const keywords = CERTIFICATE_FILTERS.find(({ label }) => label === filter)?.keywords;
  if (!keywords) return certificates;

  return certificates.filter(({ description, title }) => {
    const text = `${title ?? ''} ${description ?? ''}`.toLowerCase();

    return keywords.some((keyword) => text.includes(keyword));
  });
};

const getTransitionName = (uid: string) => `certificate-${uid.replace(/[^\w-]/g, '')}`;

const Certificates = ({ block: blok, headingClassName }: BlockPropsType<CertificatesBlok>) => {
  const certificates = blok.certificate ?? [];
  const { certificates: texts } = useTexts();
  const isDesktop = useMediaQuery('(min-width: 1280px)');
  const isTablet = useMediaQuery('(min-width: 768px)');
  const [view, setView, storeView] = useStoredView();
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
  const smallScreenView = isTablet ? TABLET_VIEW : PHONE_VIEW;
  const perRow = isDesktop ? view : smallScreenView;
  const step = ROWS_PER_STEP * perRow;
  const limit = rows * perRow;
  const shown = matches.slice(0, limit);

  // The last "Show more" removes the button, which would drop keyboard users back to the top of the page
  useEffect(() => {
    if (focusIndex.current === null) return;
    (listRef.current?.children[focusIndex.current] as HTMLElement | undefined)?.focus();
    focusIndex.current = null;
  }, [rows]);

  if (certificates.length === 0) return null;

  // The cards slide to their new places. Two quick changes both count, so an update can't rely on this render.
  const slide = (update: () => void) => {
    // Cards that are entering, or still waiting to, would move twice
    Array.from(listRef.current?.children ?? []).forEach((card) => {
      card.classList.remove('hold');
      card.getAnimations?.().forEach((animation) => animation.finish());
    });
    startTransition(() =>
      flushSync(() => {
        update();
        setHasChanged(true);
      })
    );
  };

  const change = (update: () => void) =>
    slide(() => {
      update();
      setRows(ROWS_PER_STEP);
    });

  const showMore = () =>
    slide(() => {
      const count = listRef.current?.children.length ?? 0;
      if (count + step >= matches.length) focusIndex.current = count;
      setRows((current) => current + ROWS_PER_STEP);
    });

  return (
    <section {...getEditable(blok)}>
      {blok.title && (
        <h2 className={headingClassName} data-enter='title'>
          {blok.title}
        </h2>
      )}
      <CertificateControls
        filter={filter}
        filters={filters}
        onFilter={(next) => change(() => setSelected(next))}
        onView={(next) => {
          // At once, since the change itself waits for the transition and the visitor may leave before that
          storeView(next);
          change(() => setView(next));
        }}
        total={certificates.length}
        view={view}
      />
      <p aria-live='polite' className='sr-only'>
        {hasChanged && texts.shown(filter === ALL_FILTER ? texts.all : filter, shown.length, matches.length)}
      </p>
      <ul
        ref={listRef}
        className={clsx('grid grid-cols-2 gap-x-3.5 gap-y-6 md:grid-cols-3 md:gap-x-6 md:gap-y-8', GRID[view])}
      >
        {shown.map(({ _uid, image, short_title: shortTitle, title, url }) => (
          <li
            key={_uid}
            // Cards added later fade in with the view transition instead
            data-enter={hasChanged ? undefined : ''}
            style={{ viewTransitionName: getTransitionName(_uid) }}
            tabIndex={-1}
          >
            <Card
              image={image}
              shortTitle={shortTitle?.trim()}
              sizes={SIZES[view]}
              title={title?.trim()}
              url={getLinkUrl(url)}
            />
          </li>
        ))}
      </ul>
      {shown.length < matches.length && (
        <div className='mt-10 flex justify-center'>
          <Button
            className='w-full md:w-auto'
            label={texts.showMore(shown.length, matches.length)}
            onClick={showMore}
            variant='secondary'
          />
        </div>
      )}
    </section>
  );
};

export default Certificates;
