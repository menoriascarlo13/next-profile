import { Fragment } from 'react';

import { LILAC, MANGO, UBE, WHITE } from './colors';
import { DrawingPropsType, Label, Line, Scene } from './parts';

const COLUMNS = [
  { title: 'In progress', x: 24 },
  { title: 'In review', x: 132 },
  { title: 'Testing', x: 240 }
];

/** The ticket moves to In review, pauses, then moves to Testing. */
const JiraBoard = ({ label = 'A ticket moving across a board from in progress to testing' }: DrawingPropsType) => (
  <Scene background={LILAC} label={label}>
    {COLUMNS.map(({ title, x }) => (
      <Fragment key={title}>
        <rect fill={WHITE} height='192' rx='4' width='96' x={x} y='24' />
        <Label fontSize='13' x={x + 48} y='48'>
          {title}
        </Label>
      </Fragment>
    ))}
    <rect fill={LILAC} height='44' rx='3' width='76' x='34' y='64' />
    <rect
      fill='none'
      height='44'
      rx='3'
      stroke={UBE}
      strokeDasharray='6 5'
      strokeWidth='2.5'
      width='76'
      x='34'
      y='118'
    />
    <rect fill={LILAC} height='44' rx='3' width='76' x='142' y='64' />
    <Line d='M114 140 H232 M222 129 L234 140 L222 151' strokeWidth='5' />
    <g className='ticket'>
      <rect fill={MANGO} height='56' rx='3' width='84' x='246' y='112' />
      <rect fill={UBE} height='8' width='46' x='258' y='126' />
      <rect fill={UBE} height='8' width='30' x='258' y='142' />
    </g>
  </Scene>
);

export default JiraBoard;
