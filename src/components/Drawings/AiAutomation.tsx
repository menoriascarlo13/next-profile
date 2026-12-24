import { Fragment } from 'react';

import getTiming from '@/tools/getTiming';

import { LILAC, MANGO, UBE, WHITE } from './colors';
import { DrawingPropsType, Line, Scene } from './parts';

const ITEMS = [
  { delay: 0.9, y: 78 },
  { delay: 1.2, y: 123 },
  { delay: 1.5, y: 168 }
];

/** The message appears, the arrow draws, then three items get checked one by one. */
const AiAutomation = ({ label = 'A chat message turning into a finished checklist' }: DrawingPropsType) => (
  <Scene background={WHITE} label={label}>
    <path className='pop' d='M36 52 H170 V130 H86 L60 154 V130 H36 Z' fill={UBE} />
    <rect className='grow' fill={LILAC} height='9' style={getTiming({ delay: 0.3 })} width='94' x='56' y='74' />
    <rect className='grow' fill={LILAC} height='9' style={getTiming({ delay: 0.4 })} width='62' x='56' y='96' />
    <Line
      className='draw'
      d='M184 91 H212 M202 80 L213 91 L202 102'
      stroke={MANGO}
      strokeWidth='6'
      style={getTiming({ delay: 0.6, duration: 0.3, length: 40 })}
    />
    <rect fill={LILAC} height='150' rx='4' width='102' x='228' y='48' />
    {ITEMS.map(({ delay, y }) => (
      <Fragment key={y}>
        <circle className='pop' cx='252' cy={y} fill={MANGO} r='13' style={getTiming({ delay })} />
        <Line
          className='draw'
          d={`M244 ${y} l7 7 l13 -14`}
          strokeWidth='4'
          style={getTiming({ delay: delay + 0.2, duration: 0.25, length: 30 })}
        />
        <rect fill={UBE} height='8' width='40' x='274' y={y - 4} />
      </Fragment>
    ))}
  </Scene>
);

export default AiAutomation;
