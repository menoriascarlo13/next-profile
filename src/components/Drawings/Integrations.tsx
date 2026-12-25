import { Fragment } from 'react';

import getTiming from '@/tools/getTiming';

import { CORAL, GREEN, LILAC, LILAC_DARK, MANGO, MAUVE, UBE, UBE_DARK, VIOLET, WHITE } from './colors';
import { Shop } from './objects';
import { DrawingPropsType, Line, Scene } from './parts';

const CABLES = [
  'M124 90 C96 90 92 54 72 54',
  'M236 90 C264 90 268 54 288 54',
  'M124 164 C96 164 92 188 72 188',
  'M236 164 C264 164 268 188 288 188'
];

/** Cables run from the shop, and a service appears at the end of each. */
const Integrations = ({ label = 'A store connected to email, delivery, payments and reports' }: DrawingPropsType) => (
  <Scene background={WHITE} label={label}>
    <circle cx='180' cy='122' fill={LILAC} r='104' />
    {CABLES.map((d, index) => (
      <Fragment key={d}>
        <Line
          className='draw'
          d={d}
          strokeWidth='5'
          style={getTiming({ delay: 0.1 + 0.2 * index, duration: 0.4, length: 130 })}
        />
        <Line
          className='show'
          d={d}
          stroke={MANGO}
          strokeDasharray='1 7'
          strokeWidth='1.6'
          style={getTiming({ delay: 0.45 + 0.2 * index })}
        />
      </Fragment>
    ))}
    <Shop transform='translate(109 48) scale(1.14)' />
    <g className='pop' style={getTiming({ delay: 0.3 })}>
      <circle cx='51' cy='59' fill={UBE_DARK} opacity='0.18' r='31' />
      <circle cx='48' cy='54' fill={UBE} r='31' />
      <rect fill={WHITE} height='25' rx='3' width='36' x='30' y='42' />
      <path d='M30 44 L48 59 L66 44 V45 a3 3 0 0 0 -3 -3 H33 a3 3 0 0 0 -3 3 Z' fill={LILAC_DARK} />
      <Line d='M31 44 L48 58 L65 44' strokeWidth='2.2' />
      <circle cx='65' cy='42' fill={CORAL} r='6' />
    </g>
    <g className='pop' style={getTiming({ delay: 0.5 })}>
      <circle cx='315' cy='59' fill={UBE_DARK} opacity='0.18' r='31' />
      <circle cx='312' cy='54' fill={VIOLET} r='31' />
      <rect fill={WHITE} height='21' rx='2' width='25' x='291' y='41' />
      <path d='M316 48 H326 L333 55 V62 H316 Z' fill={MANGO} />
      <path d='M320 51 H325 L329 55 H320 Z' fill={UBE_DARK} />
      <rect fill={CORAL} height='4' rx='1' width='12' x='295' y='46' />
      <circle cx='301' cy='63' fill={UBE_DARK} r='5.5' />
      <circle cx='301' cy='63' fill={WHITE} r='2' />
      <circle cx='323' cy='63' fill={UBE_DARK} r='5.5' />
      <circle cx='323' cy='63' fill={WHITE} r='2' />
    </g>
    <g className='pop' style={getTiming({ delay: 0.7 })}>
      <circle cx='51' cy='193' fill={UBE_DARK} opacity='0.18' r='31' />
      <circle cx='48' cy='188' fill={MANGO} r='31' />
      <g transform='rotate(-10 48 188)'>
        <rect fill={CORAL} height='27' rx='4' width='40' x='28' y='175' />
        <rect fill={UBE_DARK} height='6' width='40' x='28' y='181' />
        <rect fill={MANGO} height='6' rx='1.5' width='9' x='33' y='191' />
        <rect fill={WHITE} height='3' rx='1.5' width='12' x='50' y='193' />
      </g>
    </g>
    <g className='pop' style={getTiming({ delay: 0.9 })}>
      <circle cx='315' cy='193' fill={UBE_DARK} opacity='0.18' r='31' />
      <circle cx='312' cy='188' fill={GREEN} r='31' />
      <rect fill={WHITE} height='32' rx='3' width='38' x='293' y='172' />
      <rect fill={MAUVE} height='9' rx='1' width='6' x='299' y='190' />
      <rect fill={MANGO} height='15' rx='1' width='6' x='308' y='184' />
      <rect fill={UBE} height='21' rx='1' width='6' x='317' y='178' />
      <Line d='M299 185 L311 179 L322 174' stroke={CORAL} strokeWidth='2' />
    </g>
  </Scene>
);

export default Integrations;
