import getTiming from '@/tools/getTiming';

import { LILAC, MANGO, UBE, WHITE } from './colors';
import { DrawingPropsType, Line, Scene } from './parts';

const BLOCKS = [
  { color: MANGO, delay: 0.1, y: 40 },
  { color: UBE, delay: 0.5, y: 98 },
  { color: LILAC, delay: 0.9, y: 156 }
];

const PAGE_PARTS = [
  { color: MANGO, delay: 0.3, width: 120, x: 192, y: 44 },
  { color: UBE, delay: 0.7, width: 56, x: 192, y: 98 },
  { color: UBE, delay: 0.8, width: 56, x: 256, y: 98 },
  { color: LILAC, delay: 1.1, width: 120, x: 192, y: 152 }
];

/** Each content block connects to the page and fills its part. */
const ReactSites = ({ label = 'Content blocks on the left filling a web page on the right' }: DrawingPropsType) => (
  <Scene background={WHITE} label={label}>
    {BLOCKS.map(({ color, y }) => (
      <rect key={y} fill={color} height='42' rx='4' width='84' x='34' y={y} />
    ))}
    {BLOCKS.map(({ color, delay, y }) => (
      <Line
        key={y}
        className='draw'
        d={`M128 ${y + 21} H168`}
        stroke={color}
        strokeWidth='5'
        style={getTiming({ delay, duration: 0.25, length: 40 })}
      />
    ))}
    <rect fill={WHITE} height='184' rx='4' stroke={UBE} strokeWidth='5' width='148' x='178' y='28' />
    {PAGE_PARTS.map(({ color, delay, width, x, y }) => (
      <rect
        key={delay}
        className='grow'
        fill={color}
        height='46'
        style={getTiming({ delay })}
        width={width}
        x={x}
        y={y}
      />
    ))}
  </Scene>
);

export default ReactSites;
