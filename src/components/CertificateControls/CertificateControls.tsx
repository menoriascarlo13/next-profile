import clsx from 'clsx';
import { useId } from 'react';

import { ALL_FILTER, VIEWS, ViewType } from '@/configs/certificates';
import useTexts from '@/hooks/useTexts';

type CertificateControlsPropsType = {
  filter: string;
  filters: string[];
  onFilter: (filter: string) => void;
  onView: (view: ViewType) => void;
  total: number;
  view: ViewType;
};

const ICON_WIDTH = 24;
const ICON_GAP = 3;

const ViewIcon = ({ columns }: { columns: ViewType }) => {
  const width = (ICON_WIDTH - (columns - 1) * ICON_GAP) / columns;

  return (
    <svg aria-hidden='true' fill='currentColor' height='18' viewBox={`0 0 ${ICON_WIDTH} 18`} width={ICON_WIDTH}>
      {Array.from({ length: columns }, (_, index) => index * (width + ICON_GAP)).map((x) => (
        <rect key={x} height='18' rx='1' width={width} x={x} y='0' />
      ))}
    </svg>
  );
};

const getButtonColor = (isActive: boolean) => (isActive ? 'bg-ink text-on-ink' : 'text-ink');

const CertificateControls = ({ filter, filters, onFilter, onView, total, view }: CertificateControlsPropsType) => {
  const { certificates: texts } = useTexts();
  const selectId = useId();
  const getLabel = (name: string) => (name === ALL_FILTER ? `${texts.all} ${total}` : name);

  return (
    <div className='mb-6 flex flex-wrap items-center justify-between gap-x-8 gap-y-4 md:mb-8' data-enter=''>
      <div className='w-full md:hidden'>
        {/* Kept apart from the select, whose options would otherwise become part of the label */}
        {/* eslint-disable-next-line jsx-a11y/label-has-associated-control */}
        <label className='mb-2 block font-semibold' htmlFor={selectId}>
          {texts.filter}
        </label>
        <div className='relative'>
          <select
            className='min-h-[50px] w-full cursor-pointer appearance-none rounded-button border-2 border-ink bg-field pl-4 pr-[52px] font-semibold text-ink'
            id={selectId}
            onChange={({ target }) => onFilter(target.value)}
            value={filter}
          >
            {filters.map((name) => (
              <option key={name} value={name}>
                {getLabel(name)}
              </option>
            ))}
          </select>
          <svg
            aria-hidden='true'
            className='pointer-events-none absolute right-[18px] top-1/2 -translate-y-1/2'
            fill='none'
            height='18'
            stroke='currentColor'
            strokeLinecap='round'
            strokeLinejoin='round'
            strokeWidth='3'
            viewBox='0 0 18 18'
            width='18'
          >
            <path d='M3 6 L9 12 L15 6' />
          </svg>
        </div>
      </div>

      <div aria-label={texts.filterGroup} className='hidden flex-wrap gap-2 md:flex' role='group'>
        {filters.map((name) => (
          <button
            key={name}
            aria-pressed={name === filter}
            className={clsx(
              'min-h-[46px] rounded-button border-2 border-ink px-[15px] text-[17px] font-semibold',
              getButtonColor(name === filter)
            )}
            onClick={() => onFilter(name)}
            type='button'
          >
            {getLabel(name)}
          </button>
        ))}
      </div>

      <div aria-label={texts.perRowGroup} className='hidden rounded-button border-2 border-ink xl:flex' role='group'>
        {VIEWS.map((columns) => (
          <button
            key={columns}
            aria-label={texts.perRow(columns)}
            aria-pressed={columns === view}
            className={clsx(
              'flex h-11 w-[52px] items-center justify-center first:rounded-l-[3px] last:rounded-r-[3px] focus-visible:z-10',
              getButtonColor(columns === view)
            )}
            onClick={() => onView(columns)}
            title={texts.perRow(columns)}
            type='button'
          >
            <ViewIcon columns={columns} />
          </button>
        ))}
      </div>
    </div>
  );
};

export default CertificateControls;
