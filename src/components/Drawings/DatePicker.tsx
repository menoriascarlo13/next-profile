import { Fragment } from 'react';

import { CORAL, CORAL_LIGHT, LILAC, LILAC_DARK, MANGO, MANGO_DARK, MAUVE, UBE, UBE_DARK, WHITE } from './colors';
import { Plant } from './objects';
import { DrawingPropsType, Line, Scene } from './parts';

const DAYS = Array.from({ length: 28 }, (_, index) => index + 1);
const MARKED = [2, 5, 13, 25, 22];
const SELECTED = 18;

// Where the number of a day is, in weeks of seven days
const getX = (day: number) => 77 + 34 * ((day - 1) % 7);
const getY = (day: number) => 100 + 32 * Math.floor((day - 1) / 7);

/** The circle visits two days before it stops on the 18th. */
const DatePicker = ({ label = 'A calendar with one day selected' }: DrawingPropsType) => (
  <Scene background={CORAL} label={label}>
    <circle cx='60' cy='30' fill={CORAL_LIGHT} opacity='0.7' r='90' />
    <rect fill={UBE_DARK} height='200' opacity='0.28' rx='10' width='264' x='53' y='28' />
    <rect fill={LILAC_DARK} height='196' rx='10' width='256' x='52' y='28' />
    <rect fill={WHITE} height='198' rx='10' width='264' x='48' y='20' />
    <path d='M48 66 V30 a10 10 0 0 1 10 -10 H302 a10 10 0 0 1 10 10 V66 Z' fill={UBE} />
    {[92, 136, 224, 268].map((x) => (
      <Fragment key={x}>
        <circle cx={x} cy='28' fill={UBE_DARK} r='5' />
        <Line d={`M${x} 28 V10`} stroke={LILAC_DARK} strokeWidth='5' />
        <Line d={`M${x - 1.2} 27 V10`} stroke={WHITE} strokeWidth='1.5' />
      </Fragment>
    ))}
    <Line d='M74 40 L66 48 L74 56' stroke={MANGO} strokeWidth='3.5' />
    <Line d='M286 40 L294 48 L286 56' stroke={MANGO} strokeWidth='3.5' />
    <text fill={WHITE} fontSize='16' fontWeight='700' textAnchor='middle' x='180' y='54'>
      Pick a day
    </text>
    {MARKED.map((day) => (
      <rect key={day} fill={LILAC} height='26' opacity='0.75' rx='6' width='26' x={getX(day) - 13} y={getY(day) - 18} />
    ))}
    <g className='day'>
      <circle cx='181' cy='162' fill={UBE_DARK} opacity='0.2' r='16' />
      <circle cx='179' cy='159' fill={MANGO} r='16' />
      <circle cx='179' cy='159' fill='none' r='16' stroke={MANGO_DARK} strokeWidth='2' />
    </g>
    {DAYS.map((day) => (
      <text
        key={day}
        fill={day % 7 === 6 || day % 7 === 0 ? MAUVE : UBE_DARK}
        fontSize='14'
        fontWeight={day === SELECTED ? 800 : 600}
        textAnchor='middle'
        x={getX(day)}
        y={getY(day)}
      >
        {day}
      </text>
    ))}
    <g transform='translate(297 176) scale(0.9)'>
      <ellipse cx='32' cy='56' fill={UBE_DARK} opacity='0.28' rx='36' ry='5' />
      <path d='M0 14 L32 4 L64 14 V46 L32 58 L0 46 Z' fill='#D9A066' />
      <path d='M32 25 L64 14 V46 L32 58 Z' fill='#B97F48' />
      <path d='M0 14 L32 25 L64 14 L32 4 Z' fill='#EBC08E' />
      <path d='M14 9.5 L46 20 V31 L52 29 V18 L20 7.6 Z' fill={MANGO} />
      <rect fill={WHITE} height='9' rx='1.5' transform='skewY(18) translate(0 -5)' width='13' x='8' y='33' />
    </g>
    <Plant transform='translate(2 150) scale(1.02)' />
  </Scene>
);

export default DatePicker;
