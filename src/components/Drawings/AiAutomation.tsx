import { Fragment } from 'react';

import getTiming from '@/tools/getTiming';

import { CORAL, GREEN, LILAC, LILAC_DARK, MANGO, MAUVE, UBE, UBE_DARK, VIOLET, WHITE } from './colors';
import { DrawingPropsType, Line, Scene } from './parts';

/** The message appears, the robot reacts, and three tasks get checked off. */
const AiAutomation = ({ label = 'A chat message turning into a finished checklist' }: DrawingPropsType) => (
  <Scene background={VIOLET} label={label}>
    <circle cx='180' cy='250' fill={UBE} opacity='0.55' r='150' />
    <circle cx='40' cy='200' fill={MANGO} r='3' />
    <circle cx='318' cy='30' fill={MANGO} r='4' />
    <circle cx='24' cy='120' fill={LILAC} r='2.5' />
    <g transform='translate(114 74)'>
      <ellipse cx='60' cy='150' fill={UBE_DARK} opacity='0.25' rx='50' ry='6' />
      <Line d='M60 14 V0' strokeWidth='4' />
      <circle cx='60' cy='-2' fill={CORAL} r='6' />
      <rect fill={WHITE} height='54' rx='18' width='92' x='14' y='96' />
      <path d='M88 96 Q106 96 106 114 V132 Q106 150 88 150 H78 V96 Z' fill={LILAC_DARK} />
      <rect fill={UBE} height='24' rx='6' width='44' x='38' y='108' />
      <Line d='M44 120 h7 l4 -7 l6 13 l4 -6 h11' stroke={MANGO} strokeWidth='2.5' />
      <rect fill={MAUVE} height='28' rx='6' width='14' x='-2' y='40' />
      <rect fill={MAUVE} height='28' rx='6' width='14' x='108' y='40' />
      <rect fill={WHITE} height='78' rx='26' width='108' x='6' y='14' />
      <path d='M88 14 Q114 14 114 40 V66 Q114 92 88 92 H78 Q104 88 102 60 V40 Q102 20 80 14 Z' fill={LILAC_DARK} />
      <rect fill={UBE_DARK} height='52' rx='18' width='84' x='17' y='26' />
      <g className='nudge' style={getTiming({ delay: 0.5, scale: 1.25 })}>
        <ellipse cx='42' cy='48' fill={MANGO} rx='7' ry='9' />
        <ellipse cx='76' cy='48' fill={MANGO} rx='7' ry='9' />
        <circle cx='44.5' cy='45' fill={WHITE} r='2.5' />
        <circle cx='78.5' cy='45' fill={WHITE} r='2.5' />
      </g>
      <Line d='M50 64 Q59 71 68 64' stroke={MANGO} strokeWidth='3' />
    </g>
    <Line d='M130 184 Q104 192 100 166' stroke={WHITE} strokeWidth='11' />
    <circle cx='100' cy='164' fill={WHITE} r='8' />
    <Line d='M218 184 Q240 190 246 168' stroke={WHITE} strokeWidth='11' />
    <circle cx='247' cy='166' fill={WHITE} r='8' />
    <g className='pop' style={getTiming({ delay: 0 })}>
      <path d='M28 64 L22 82 L48 64 Z' fill={WHITE} />
      <rect fill={WHITE} height='46' rx='12' width='112' x='12' y='20' />
      <rect fill={UBE} height='7' rx='3.5' width='82' x='26' y='34' />
      <rect fill={LILAC_DARK} height='7' rx='3.5' width='52' x='26' y='48' />
    </g>
    <g transform='translate(250 58)'>
      <rect fill={UBE_DARK} height='122' opacity='0.3' rx='8' width='98' x='5' y='7' />
      <rect fill={WHITE} height='122' rx='8' width='98' x='0' y='0' />
      <rect fill={MANGO} height='14' rx='5' width='34' x='32' y='-7' />
      {[18, 50, 82].map((y, index) => (
        <Fragment key={y}>
          <g className='pop' style={getTiming({ delay: 0.9 + 0.3 * index })}>
            <rect fill={GREEN} height='20' rx='6' width='20' x='10' y={y} />
          </g>
          <Line
            className='draw'
            d={`M14.5 ${y + 10} l4.1 4.1 l6.9 -8.2`}
            stroke={WHITE}
            strokeWidth='3'
            style={getTiming({ delay: 1.1 + 0.3 * index, duration: 0.25, length: 30 })}
          />
          <rect fill={UBE} height='6' rx='3' width='46' x='38' y={y + 2} />
          <rect fill={LILAC_DARK} height='6' rx='3' width='30' x='38' y={y + 12} />
        </Fragment>
      ))}
    </g>
  </Scene>
);

export default AiAutomation;
