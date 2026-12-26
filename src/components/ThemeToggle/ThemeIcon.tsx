import type { ReactNode } from 'react';

import type { ThemeType } from '@/configs/theme';

export type DeviceIconType = 'computer' | 'phone';

const SUN = (
  <>
    <path
      className='theme-rays'
      d='M12 1.8 V4.4 M12 19.6 V22.2 M1.8 12 H4.4 M19.6 12 H22.2 M4.8 4.8 L6.6 6.6 M17.4 17.4 L19.2 19.2 M19.2 4.8 L17.4 6.6 M6.6 17.4 L4.8 19.2'
    />
    <circle cx='12' cy='12' fill='currentColor' r='4.5' stroke='none' />
  </>
);

const MOON = (
  <>
    <path
      className='theme-moon'
      d='M19.6 15 A8.2 8.2 0 1 1 9.4 4.2 A6.8 6.8 0 0 0 19.6 15 Z'
      fill='currentColor'
      strokeWidth='1.4'
    />
    <path
      className='theme-star'
      d='M16 2.6 L16.9 4.9 L19.2 5.8 L16.9 6.7 L16 9 L15.1 6.7 L12.8 5.8 L15.1 4.9 Z'
      fill='currentColor'
      stroke='none'
    />
    <path
      className='theme-star'
      d='M20.6 8.2 L21.2 9.7 L22.7 10.3 L21.2 10.9 L20.6 12.4 L20 10.9 L18.5 10.3 L20 9.7 Z'
      fill='currentColor'
      stroke='none'
    />
  </>
);

// Each has the right half of its screen as a shape of its own, which fills when Device is chosen
const DEVICES: Record<DeviceIconType, ReactNode> = {
  computer: (
    <>
      <path
        className='theme-half'
        d='M12 4 H19 A2 2 0 0 1 21 6 V14 A2 2 0 0 1 19 16 H12 Z'
        fill='currentColor'
        stroke='none'
      />
      <rect height='12' rx='2' width='18' x='3' y='4' />
      <path d='M8 20.4 H16 M12 16.4 V20' />
    </>
  ),
  phone: (
    <>
      <path
        className='theme-half'
        d='M12 2.5 H15 A2.4 2.4 0 0 1 17.4 4.9 V19.1 A2.4 2.4 0 0 1 15 21.5 H12 Z'
        fill='currentColor'
        stroke='none'
      />
      <rect height='19' rx='2.4' width='10.8' x='6.6' y='2.5' />
    </>
  )
};

const ThemeIcon = ({ device, theme }: { device: DeviceIconType; theme: ThemeType }) => (
  <svg
    aria-hidden='true'
    fill='none'
    stroke='currentColor'
    strokeLinecap='round'
    strokeLinejoin='round'
    strokeWidth='2'
    viewBox='0 0 24 24'
  >
    {{ dark: MOON, device: DEVICES[device], light: SUN }[theme]}
  </svg>
);

export default ThemeIcon;
