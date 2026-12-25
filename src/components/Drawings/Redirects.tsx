import { Fragment } from 'react';

import getTiming from '@/tools/getTiming';

import { CORAL, GREEN, LILAC, LILAC_DARK, MANGO, MANGO_DARK, UBE, UBE_DARK, VIOLET, WHITE } from './colors';
import { Shop } from './objects';
import { DrawingPropsType, Line, Scene } from './parts';

// One for each old address, from top to bottom
const COLORS = [CORAL, VIOLET, GREEN, MANGO, UBE, CORAL, VIOLET, GREEN, MANGO, UBE, CORAL];

/** The lines are drawn from the old addresses, then the shop reacts. */
const Redirects = ({ label = 'Eleven old addresses all leading to one new store' }: DrawingPropsType) => (
  <Scene background={LILAC} label={label}>
    <circle cx='286' cy='128' fill={WHITE} opacity='0.7' r='96' />
    {COLORS.map((color, index) => {
      const y = 20 + 20 * index;
      const end = 92 + 7 * index;

      return (
        <Line
          key={y}
          className='draw'
          d={`M62 ${y} C140 ${y} 150 ${end} 218 ${end}`}
          stroke={color === MANGO ? MANGO_DARK : color}
          strokeWidth='3.4'
          style={getTiming({ delay: 0.07 * index, duration: 0.7, length: 240 })}
        />
      );
    })}
    {COLORS.map((color, index) => {
      const y = 11.5 + 20 * index;

      return (
        <Fragment key={y}>
          <rect fill={UBE_DARK} height='16' opacity='0.12' rx='4' width='46' x='16' y={y + 1} />
          <rect fill={WHITE} height='16' rx='4' width='46' x='14' y={y} />
          <path d={`M14 ${y + 4} a4 4 0 0 1 4 -4 H28 V${y + 16} H18 a4 4 0 0 1 -4 -4 Z`} fill={color} />
          <rect fill={LILAC_DARK} height='3' rx='1.5' width='20' x='33' y={y + 5} />
          <rect fill={LILAC_DARK} height='3' rx='1.5' width='13' x='33' y={y + 10} />
        </Fragment>
      );
    })}
    <g className='nudge' style={getTiming({ delay: 1.4 })}>
      <Shop transform='translate(214 52) scale(1.12)' />
    </g>
  </Scene>
);

export default Redirects;
