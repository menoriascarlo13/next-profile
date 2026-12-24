import type { CSSProperties } from 'react';

type TimingType = {
  /** Seconds before it starts. */
  delay?: number;
  /** Seconds it takes, when it differs from the default in animations.css. */
  duration?: number;
  /** At least the length of the line that is drawn. */
  length?: number;
  /** How far a nudge grows or shrinks. */
  scale?: number;
  /** Where a move starts, in pixels from where it ends. */
  x?: number;
  y?: number;
};

const withUnit = (value: number | undefined, unit: string) => (value === undefined ? undefined : `${value}${unit}`);

/** The variables that the classes in `src/styles/animations.css` read. */
const getTiming = ({ delay, duration, length, scale, x, y }: TimingType) =>
  ({
    '--d': withUnit(delay, 's'),
    '--len': length,
    '--s': scale,
    '--t': withUnit(duration, 's'),
    '--x': withUnit(x, 'px'),
    '--y': withUnit(y, 'px')
  } as CSSProperties);

export default getTiming;
