import { Fragment } from 'react';

import getTiming from '@/tools/getTiming';

import { LILAC, MANGO, UBE, WHITE } from './colors';
import { DrawingPropsType, Line, Scene } from './parts';

const MARKETS = Array.from({ length: 11 }, (_, index) => ({
  color: index % 2 === 0 ? UBE : MANGO,
  delay: index * 0.07,
  y: 30 + index * 18
}));

/** Eleven lines draw one after another into the new store, which gives a small pulse. */
const Redirects = ({ label = 'Eleven old addresses all leading to one new store' }: DrawingPropsType) => (
  <Scene background={LILAC} label={label}>
    {MARKETS.map(({ color, delay, y }) => (
      <Fragment key={y}>
        <Line
          className='draw'
          d={`M44 ${y} C130 ${y} 150 120 232 120`}
          stroke={color}
          strokeWidth='3.5'
          style={getTiming({ delay, duration: 0.7, length: 240 })}
        />
        <circle cx='40' cy={y} fill={color} r='7' />
      </Fragment>
    ))}
    <g className='nudge' style={getTiming({ delay: 1.4 })}>
      <circle cx='270' cy='120' fill={UBE} r='56' />
      <path d='M243 103 H297 L300 147 H240 Z' fill={MANGO} />
      <Line d='M258 112 V100 A12 12 0 0 1 282 100 V112' stroke={WHITE} strokeWidth='3.78' />
    </g>
  </Scene>
);

export default Redirects;
