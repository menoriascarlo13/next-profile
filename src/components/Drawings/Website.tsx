import { Fragment } from 'react';

import getTiming from '@/tools/getTiming';

import { LILAC, MANGO, UBE, UBE_DARK, WHITE } from './colors';
import { DrawingPropsType, Label, Line, Scene } from './parts';

const BLOCKS = [
  { color: UBE, delay: 0.1, name: 'hero', part: { height: 38, y: 30 }, y: 30 },
  { color: LILAC, delay: 0.45, name: 'services', part: { height: 40, y: 76 }, y: 78 },
  { color: UBE_DARK, delay: 0.8, name: 'projects', part: { height: 42, y: 124 }, y: 126 },
  { color: UBE, delay: 1.15, name: 'contact', part: { height: 36, y: 174 }, y: 174 }
];

/** Storyblok blocks connect to the page one by one and fill it in. */
const Website = ({ label = 'Storyblok blocks matched to the sections of this website' }: DrawingPropsType) => (
  <Scene background={MANGO} label={label}>
    <rect fill={WHITE} height='196' rx='4' width='140' x='196' y='22' />
    {BLOCKS.map(({ color, delay, name, part, y }) => (
      <Fragment key={name}>
        <rect fill={WHITE} height='38' rx='3' width='112' x='24' y={y} />
        <rect fill={color} height='38' width='10' x='24' y={y} />
        <Label fontSize='14' textAnchor='start' x='44' y={y + 24}>
          {name}
        </Label>
        <Line
          className='draw'
          d={`M142 ${y + 19} H188`}
          strokeWidth='3.5'
          style={getTiming({ delay, duration: 0.25, length: 46 })}
        />
        <rect
          className='grow'
          fill={color}
          height={part.height}
          style={getTiming({ delay: delay + 0.2 })}
          width='124'
          x='204'
          y={part.y}
        />
      </Fragment>
    ))}
  </Scene>
);

export default Website;
