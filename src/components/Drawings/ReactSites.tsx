import { Fragment } from 'react';

import getTiming from '@/tools/getTiming';

import {
  CORAL,
  CREAM,
  GREEN_LIGHT,
  GREEN_PALE,
  LILAC,
  MANGO,
  MANGO_LIGHT,
  MAUVE,
  UBE,
  UBE_DARK,
  VIOLET,
  WHITE
} from './colors';
import { Armchair, Cushion, Plant, Vase } from './objects';
import { DrawingPropsType, Scene } from './parts';

const CODE = [
  { color: VIOLET, line: 1, width: 28, x: 44 },
  { color: MANGO, line: 2, width: 40, x: 52 },
  { color: GREEN_LIGHT, line: 3, width: 58, x: 52 },
  { color: CORAL, line: 4, width: 34, x: 60 },
  { color: LILAC, line: 5, width: 50, x: 60 },
  { color: MANGO, line: 6, width: 30, x: 52 },
  { color: VIOLET, line: 7, width: 22, x: 44 }
];

/** Lines of code appear, then the page they make fills the laptop. */
const ReactSites = ({ label = 'Code becoming a web page on a laptop and a phone' }: DrawingPropsType) => (
  <Scene background={MANGO} label={label}>
    <circle cx='300' cy='40' fill={MANGO_LIGHT} opacity='0.6' r='90' />
    <rect fill={UBE_DARK} height='136' opacity='0.2' rx='9' width='146' x='19' y='23' />
    <rect fill={UBE_DARK} height='136' rx='9' width='146' x='14' y='16' />
    <circle cx='26' cy='27' fill={CORAL} r='3.2' />
    <circle cx='37' cy='27' fill={MANGO} r='3.2' />
    <circle cx='48' cy='27' fill={GREEN_LIGHT} r='3.2' />
    <rect fill={VIOLET} height='1.5' width='146' x='14' y='37' />
    {CODE.map(({ color, line, width, x }, index) => (
      <Fragment key={line}>
        <text fill={MAUVE} fontSize='8' x='24' y={55 + 13 * index}>
          {line}
        </text>
        <rect
          className='grow'
          fill={color}
          height='6'
          rx='3'
          style={getTiming({ delay: 0.1 + 0.09 * index })}
          width={width}
          x={x}
          y={49 + 13 * index}
        />
      </Fragment>
    ))}
    <ellipse cx='214' cy='216' fill={UBE_DARK} opacity='0.22' rx='136' ry='7' />
    <rect fill={UBE_DARK} height='126' rx='9' width='196' x='116' y='78' />
    <rect fill={WHITE} height='112' rx='3' width='182' x='123' y='85' />
    <rect className='show' fill={UBE} height='58' style={getTiming({ delay: 0.7 })} width='182' x='123' y='85' />
    <g className='show' style={getTiming({ delay: 0.85 })}>
      <rect fill={MANGO} height='5' rx='2.5' width='20' x='132' y='94' />
      <rect fill={MAUVE} height='5' rx='2.5' width='14' x='262' y='94' />
      <rect fill={MAUVE} height='5' rx='2.5' width='14' x='281' y='94' />
      <rect fill={WHITE} height='8' rx='4' width='66' x='132' y='110' />
      <rect fill={WHITE} height='8' rx='4' width='46' x='132' y='122' />
    </g>
    <g className='pop' style={getTiming({ delay: 1 })}>
      <Armchair transform='translate(232 98) scale(0.46)' />
    </g>
    <g className='pop' style={getTiming({ delay: 1.15 })}>
      <rect fill={CREAM} height='38' rx='4' width='50' x='132' y='151' />
      <Vase transform='translate(149 154) scale(0.5)' />
    </g>
    <g className='pop' style={getTiming({ delay: 1.27 })}>
      <rect fill={LILAC} height='38' rx='4' width='50' x='188' y='151' />
      <Cushion transform='translate(202 154) scale(0.47)' />
    </g>
    <g className='pop' style={getTiming({ delay: 1.39 })}>
      <rect fill={GREEN_PALE} height='38' rx='4' width='50' x='244' y='151' />
      <Plant transform='translate(262 154) scale(0.4)' />
    </g>
    <path d='M98 204 H330 L322 214 H106 Z' fill={UBE} />
    <rect fill={MAUVE} height='4' rx='2' width='36' x='196' y='204' />
    <rect fill={UBE_DARK} height='102' opacity='0.25' rx='10' width='54' x='289' y='117' />
    <rect fill={UBE_DARK} height='102' rx='10' width='54' x='286' y='112' />
    <rect fill={WHITE} height='92' rx='6' width='46' x='290' y='117' />
    <path d='M290 153 V123 a6 6 0 0 1 6 -6 H330 a6 6 0 0 1 6 6 V153 Z' fill={UBE} />
    <rect fill={UBE} height='3' rx='1.5' width='18' x='304' y='114' />
    <rect fill={WHITE} height='5' rx='2.5' width='26' x='295' y='126' />
    <rect fill={MANGO} height='5' rx='2.5' width='18' x='295' y='135' />
    <rect fill={CREAM} height='20' rx='3' width='36' x='295' y='159' />
    <Armchair transform='translate(306 160) scale(0.18)' />
    <rect fill={LILAC} height='20' rx='3' width='36' x='295' y='183' />
    <Cushion transform='translate(307 185) scale(0.24)' />
  </Scene>
);

export default ReactSites;
