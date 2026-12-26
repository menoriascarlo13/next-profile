import clsx from 'clsx';
import { useState } from 'react';

import { THEMES, ThemeType } from '@/configs/theme';
import useTexts from '@/hooks/useTexts';
import useTheme from '@/hooks/useTheme';
import { setTheme } from '@/tools/theme';

import ThemeIcon, { DeviceIconType } from './ThemeIcon';

type ThemeTogglePropsType = {
  device: DeviceIconType;
  /** As wide as its parent, for the phone drawer. */
  isWide?: boolean;
};

/**
 * Light, Device or Dark. Its look comes from `data-theme` on <html>, never from React: the page is on screen before React
 * knows the choice, and the toggle would jump.
 */
const ThemeToggle = ({ device, isWide = false }: ThemeTogglePropsType) => {
  const { theme: texts } = useTexts();
  const current = useTheme();
  // Only while the thumb stretches. Otherwise it would do so again each time the drawer opens.
  const [isMoving, setIsMoving] = useState(false);

  const choose = (theme: ThemeType) => {
    if (theme === current) return;
    setIsMoving(true);
    setTheme(theme);
  };

  return (
    <div
      aria-label={texts.group}
      className={clsx('theme-toggle', isWide && 'theme-toggle-wide')}
      data-moving={isMoving ? '' : undefined}
      role='group'
    >
      <span aria-hidden='true' className='theme-thumb'>
        <span className='theme-thumb-shape' onAnimationEnd={() => setIsMoving(false)} />
      </span>
      {THEMES.map((theme) => (
        <button
          key={theme}
          aria-label={texts[theme]}
          aria-pressed={theme === current}
          data-choice={theme}
          onClick={() => choose(theme)}
          title={texts[theme]}
          type='button'
        >
          <ThemeIcon device={device} theme={theme} />
        </button>
      ))}
    </div>
  );
};

export default ThemeToggle;
