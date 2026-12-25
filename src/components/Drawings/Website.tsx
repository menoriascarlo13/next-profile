import { Fragment } from 'react';

import getTiming from '@/tools/getTiming';

import {
  CORAL,
  GREEN,
  GREEN_LIGHT,
  LILAC,
  LILAC_DARK,
  MANGO,
  MANGO_DARK,
  MANGO_LIGHT,
  UBE,
  UBE_DARK,
  VIOLET,
  WHITE
} from './colors';
import { Armchair, Shirt, Vase } from './objects';
import { DrawingPropsType, Line, Scene } from './parts';

const BLOCKS = [
  { color: UBE, edge: CORAL, name: 'Intro', text: WHITE, y: 42 },
  { color: WHITE, edge: MANGO_DARK, name: 'Skills', text: UBE, y: 94 },
  { color: GREEN, edge: CORAL, name: 'Projects', text: WHITE, y: 142 },
  { color: VIOLET, edge: MANGO_DARK, name: 'Contact', text: WHITE, y: 192 }
];

/** Each block draws a line to its section, which then appears. */
const Website = ({ label = 'Storyblok blocks matched to the sections of this website' }: DrawingPropsType) => (
  <Scene background={MANGO} label={label}>
    <circle cx='20' cy='240' fill={MANGO_LIGHT} opacity='0.65' r='120' />
    {BLOCKS.map(({ y }, index) => (
      <Line
        key={y}
        className='draw'
        d={`M112 ${y} H146`}
        stroke={UBE_DARK}
        strokeWidth='4'
        style={getTiming({ delay: 0.1 + 0.35 * index, duration: 0.25, length: 46 })}
      />
    ))}
    {BLOCKS.map(({ color, edge, name, text, y }) => (
      <Fragment key={name}>
        <rect fill={UBE_DARK} height='40' opacity='0.2' rx='7' width='98' x='17' y={y - 15} />
        <rect fill={color} height='40' rx='7' width='98' x='14' y={y - 20} />
        <path d={`M14 ${y - 13} a7 7 0 0 1 7 -7 H28 V${y + 20} H21 a7 7 0 0 1 -7 -7 Z`} fill={edge} />
        {[-8, 0, 8].map((offset) => (
          <circle key={offset} cx='21' cy={y + offset} fill={WHITE} r='1.6' />
        ))}
        <text fill={text} fontSize='14' fontWeight='700' x='36' y={y + 5}>
          {name}
        </text>
        <circle cx='112' cy={y} fill={UBE_DARK} r='5' />
      </Fragment>
    ))}
    <rect fill={UBE_DARK} height='220' opacity='0.24' rx='9' width='202' x='151' y='17' />
    <rect fill='#EFE6F7' height='220' rx='9' width='202' x='146' y='10' />
    <path d='M146 28 V19 a9 9 0 0 1 9 -9 H339 a9 9 0 0 1 9 9 V28 Z' fill={UBE_DARK} />
    <circle cx='157' cy='19' fill={CORAL} r='3' />
    <circle cx='167' cy='19' fill={MANGO} r='3' />
    <circle cx='177' cy='19' fill={GREEN_LIGHT} r='3' />
    <g className='grow' style={getTiming({ delay: 0.3 })}>
      <rect fill={UBE} height='56' width='202' x='146' y='28' />
      <rect fill={WHITE} height='8' rx='4' width='64' x='158' y='38' />
      <rect fill={WHITE} height='8' rx='4' width='80' x='158' y='51' />
      <rect fill={MANGO} height='12' rx='3' width='34' x='158' y='65' />
      <rect fill={UBE} height='12' rx='3' stroke={LILAC} strokeWidth='1.5' width='34' x='197' y='65' />
      <rect fill={MANGO_LIGHT} height='46' rx='6' width='40' x='296' y='33' />
      <path d='M300 79 a16 15 0 0 1 32 0 Z' fill={UBE_DARK} />
      <path d='M313 64 h6 l-3 7 Z' fill={WHITE} />
      <circle cx='316' cy='53' fill='#D9A066' r='9' />
      <path d='M306 52 a10 10 0 0 1 20 0 Q318 47 306 52 Z' fill={UBE_DARK} />
    </g>
    <g className='grow' style={getTiming({ delay: 0.65 })}>
      <rect fill={WHITE} height='40' width='202' x='146' y='84' />
      <rect fill={CORAL} height='20' rx='5' width='20' x='158' y='94' />
      <rect fill={UBE} height='20' rx='5' width='20' x='189' y='94' />
      <rect fill={MANGO} height='20' rx='5' width='20' x='220' y='94' />
      <rect fill={GREEN} height='20' rx='5' width='20' x='251' y='94' />
      <rect fill={VIOLET} height='20' rx='5' width='20' x='282' y='94' />
      <rect fill={UBE_DARK} height='20' rx='5' width='20' x='313' y='94' />
      <text fill={WHITE} fontSize='12' fontWeight='700' x='163' y='108.5'>
        S
      </text>
      <Line d='M196 100 L192 104 L196 108 M200 100 L204 104 L200 108' stroke={MANGO} strokeWidth='2' />
      <circle cx='230' cy='104' fill={WHITE} r='5' />
      <Line d='M256 104 L260 108 L266 99' stroke={WHITE} strokeWidth='2.4' />
      <circle cx='292' cy='104' fill={MANGO} r='3' />
      <ellipse cx='292' cy='104' fill='none' rx='7.5' ry='3.2' stroke={WHITE} strokeWidth='1.5' />
      <rect fill={MANGO} height='3' rx='1.5' width='10' x='318' y='99' />
      <rect fill={WHITE} height='3' rx='1.5' width='10' x='318' y='105' />
    </g>
    <g className='grow' style={getTiming({ delay: 1 })}>
      <rect fill={LILAC} height='52' width='202' x='146' y='124' />
      <rect fill={MANGO} height='36' rx='4' width='54' x='158' y='132' />
      <Armchair color={UBE} seat={VIOLET} shade={UBE_DARK} transform='translate(170 133) scale(0.33)' />
      <rect fill={GREEN} height='36' rx='4' width='54' x='220' y='132' />
      <Shirt color={WHITE} shade={LILAC_DARK} transform='translate(236 135) scale(0.34)' />
      <rect fill={UBE} height='36' rx='4' width='54' x='282' y='132' />
      <Vase color={MANGO} transform='translate(302 133) scale(0.54)' />
    </g>
    <g className='grow' style={getTiming({ delay: 1.35 })}>
      <path d='M146 176 H348 V221 a9 9 0 0 1 -9 9 H155 a9 9 0 0 1 -9 -9 Z' fill={VIOLET} />
      <rect fill={WHITE} height='9' rx='4.5' width='92' x='158' y='188' />
      <rect fill={MANGO} height='14' rx='4' width='54' x='158' y='205' />
      <rect fill={UBE_DARK} height='3.5' rx='1.75' width='38' x='166' y='210.5' />
      <circle cx='322' cy='204' fill={WHITE} r='13' />
      <rect fill={UBE} height='13' rx='2' width='18' x='313' y='197.5' />
      <Line d='M314 199 L322 205 L330 199' stroke={WHITE} strokeWidth='1.8' />
    </g>
  </Scene>
);

export default Website;
