import { Fragment } from 'react';

import getTiming from '@/tools/getTiming';

import { CORAL, GREEN, LILAC_DARK, MANGO, MAUVE, UBE, UBE_DARK, VIOLET, WHITE } from './colors';
import { Cursor } from './objects';
import { DrawingPropsType, Line, Scene } from './parts';

const COLUMNS = [
  { color: MANGO, title: 'In progress', x: 18 },
  { color: VIOLET, title: 'In review', x: 126 },
  { color: GREEN, title: 'Testing', x: 234 }
];

const PEOPLE = {
  first: { hair: '#7A3B1E', skin: '#F0C29B' },
  second: { hair: UBE_DARK, skin: '#C98B5E' },
  third: { hair: '#1B0A3A', skin: '#8A5A3C' }
};

const TICKETS = [
  { color: CORAL, lines: [48, 34], person: PEOPLE.first, x: 36, y: 46 },
  { color: GREEN, lines: [40, 26], person: PEOPLE.second, x: 36, y: 172 },
  { color: MANGO, lines: [46, 28], person: PEOPLE.third, x: 144, y: 46 },
  { color: VIOLET, lines: [36, 46], x: 144, y: 172 },
  { color: GREEN, lines: [50, 30], person: PEOPLE.second, x: 252, y: 46 },
  { color: CORAL, lines: [42, 20], person: PEOPLE.first, x: 252, y: 176 }
];

type PersonPropsType = { hair: string; skin: string; transform: string };

/** The photo of whoever has the ticket, 20 wide and centred on 0,0. */
const Person = ({ hair, skin, transform }: PersonPropsType) => (
  <g transform={transform}>
    <circle cx='0' cy='0' fill={LILAC_DARK} r='10' />
    <path d='M-6.2 7.8 a6.2 5 0 0 1 12.4 0 Z' fill={VIOLET} />
    <circle cx='0' cy='-1.2' fill={skin} r='4.2' />
    <path d='M-4.6 -1.2 a4.6 4.6 0 0 1 9.2 0 Q0 -4.2 -4.6 -1.2 Z' fill={hair} />
  </g>
);

/** The ticket moves to In review, pauses, then moves to Testing and gets checked off. */
const JiraBoard = ({ label = 'A ticket moving across a board from in progress to testing' }: DrawingPropsType) => (
  <Scene background={LILAC_DARK} label={label}>
    {COLUMNS.map(({ color, title, x }) => (
      <Fragment key={title}>
        <rect fill='#FBF0FD' height='212' rx='8' width='102' x={x} y='14' />
        <text fill={UBE} fontSize='12.5' fontWeight='700' x={x + 10} y='34'>
          {title}
        </text>
        <circle cx={x + 90} cy='30' fill={color} r='3' />
      </Fragment>
    ))}
    <rect
      fill='none'
      height='56'
      rx='6'
      stroke={MAUVE}
      strokeDasharray='5 5'
      strokeWidth='2'
      width='76'
      x='31'
      y='102'
    />
    {TICKETS.map(({ color, lines, person, x, y }) => (
      <Fragment key={`${x} ${y}`}>
        <rect fill={UBE_DARK} height='40' opacity='0.12' rx='5' width='66' x={x + 2} y={y + 3} />
        <rect fill={WHITE} height='40' rx='5' width='66' x={x} y={y} />
        <rect fill={color} height='5' rx='2.5' width='20' x={x + 7} y={y + 7} />
        <rect fill={LILAC_DARK} height='5' rx='2.5' width={lines[0]} x={x + 7} y={y + 17} />
        <rect fill={LILAC_DARK} height='5' rx='2.5' width={lines[1]} x={x + 7} y={y + 26} />
        {person && <Person {...person} transform={`translate(${x + 55} ${y + 29}) scale(0.7)`} />}
      </Fragment>
    ))}
    <Line d='M112 130 H136' stroke={VIOLET} strokeDasharray='2 7' strokeWidth='3' />
    <Line d='M220 130 H242' stroke={VIOLET} strokeDasharray='2 7' strokeWidth='3' />
    <g className='ticket'>
      <g transform='rotate(-3 286 128)'>
        <rect fill={UBE_DARK} height='66' opacity='0.25' rx='7' width='90' x='247' y='102' />
        <rect fill={MANGO} height='66' rx='7' width='90' x='241' y='95' />
        <rect fill={UBE} height='15' rx='7.5' width='42' x='249' y='103' />
        <text fill={WHITE} fontSize='9.5' fontWeight='700' x='256' y='114'>
          PR 42
        </text>
        <rect fill={UBE_DARK} height='6' rx='3' width='60' x='249' y='126' />
        <rect fill={UBE_DARK} height='6' rx='3' width='42' x='249' y='138' />
        <Person {...PEOPLE.second} transform='translate(316 146) scale(0.9)' />
        <g className='pop' style={getTiming({ delay: 1.9 })}>
          <circle cx='327' cy='97' fill={GREEN} r='11' />
          <Line d='M322 97 L325.8 100.8 L332 93.2' stroke={WHITE} strokeWidth='3' />
        </g>
      </g>
      <Cursor transform='translate(300 152) scale(1.15)' />
    </g>
  </Scene>
);

export default JiraBoard;
