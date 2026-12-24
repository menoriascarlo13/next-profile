import type { ReactNode, SVGProps } from 'react';

import { UBE } from './colors';

export type DrawingPropsType = {
  /** Read out by screen readers. Each drawing has its own default. */
  label?: string;
};

type ScenePropsType = {
  background: string;
  children: ReactNode;
  label: string;
};

/** The frame of a drawing. Arial matches the still image files in public/illustrations. */
export const Scene = ({ background, children, label }: ScenePropsType) => (
  <svg
    aria-label={label}
    className='block h-full w-full'
    fontFamily='Arial, sans-serif'
    role='img'
    viewBox='0 0 360 240'
  >
    <rect fill={background} height='240' width='360' />
    {children}
  </svg>
);

/** A line with round ends. */
export const Line = (props: SVGProps<SVGPathElement>) => (
  <path fill='none' stroke={UBE} strokeLinecap='round' strokeLinejoin='round' {...props} />
);

/** Bold text, centred on `x`. */
export const Label = (props: SVGProps<SVGTextElement>) => (
  <text fill={UBE} fontSize='15' fontWeight='700' textAnchor='middle' {...props} />
);
